// Run with a local static server on port 8031 and playwright-core installed.
// Only the capture picker is replaced. Chrome negotiates actual WebRTC audio.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const url = 'http://127.0.0.1:8031/phone-speaker/';

async function test(browser) {
  const desktop = await browser.newPage();
  const mobile = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true };
  const one = await browser.newPage(mobile);
  const two = await browser.newPage(mobile);
  const errors = [];
  for (const page of [desktop, one, two]) {
    page.on('pageerror', error => errors.push(error.name));
    page.on('websocket', socket => {
      // Log message formats only, never addresses or pairing data.
      socket.on('framereceived', ({payload}) => {
        try {
          const msg = JSON.parse(payload);
          if (msg.type !== 'HEARTBEAT') console.log('Signalling', msg.type, Object.keys(msg.payload || {}).join(','));
        } catch {}
      });
    });
    await page.addInitScript(() => {
      window.links = [];
      window.RTCPeerConnection = class extends RTCPeerConnection {
        constructor(options) { super(options); window.links.push(this); }
      };
      window.reportAudio = async () => {
        const counts = [];
        for (const pc of window.links) {
          if (pc.signalingState === 'closed') continue;
          const stats = await pc.getStats();
          for (const item of stats.values()) {
            if (item.type === 'inbound-rtp') counts.push({ received: item.packetsReceived });
            if (item.type === 'outbound-rtp') counts.push({ sent: item.packetsSent });
          }
        }
        return counts;
      };
    });
    page.setDefaultTimeout(22000);
  }
  await desktop.addInitScript(() => {
    navigator.mediaDevices.getDisplayMedia = async () => {
      const context = new AudioContext();
      await context.resume();
      const silent = context.createMediaStreamDestination();
      const silence = context.createBufferSource();
      silence.buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      silence.loop = true;
      silence.connect(silent);
      silence.start();
      const blank = document.createElement('canvas').captureStream(1);
      window.source = new MediaStream([...silent.stream.getTracks(), ...blank.getTracks()]);
      window.keepAlive = [context, silent, blank];
      return window.source;
    };
  });
  await Promise.all([desktop, one, two].map(page => page.goto(url)));
  await desktop.click('#openHelp');
  await desktop.click('#test');
  await desktop.waitForFunction(() => !document.querySelector('#test').disabled);
  const result = await desktop.innerText('#testStatus');
  console.log(result);
  await desktop.click('#closeHelp');
  await desktop.click('#share');
  await desktop.waitForSelector('#host');
  assert.equal(await desktop.evaluate(() => source.getVideoTracks()[0].enabled), false);

  // The approval control must precede any playable media, including on rejoin.
  async function approve(page) {
    await page.waitForSelector('#pinBox');
    assert.equal(await page.evaluate(() => document.querySelector('#audio').srcObject === null), true);
    const pin = await page.innerText('#pin');
    assert.match(pin, /^\d{4}$/);
    const row = desktop.locator('#devices li').filter({ hasText: 'Phone ' + pin });
    await row.getByRole('button', { name: 'Allow' }).click();
    await page.waitForSelector('#playback');
    await page.waitForFunction(() => document.querySelector('#audio').srcObject);
    if (await page.evaluate(() => document.querySelector('#audio').paused)) await page.click('#playAudio');
    await page.waitForFunction(() => document.querySelector('#audio').currentTime > 0);
    try {
      await page.waitForFunction(async () => (await reportAudio()).some(item => item.received > 0), null, { timeout: 5000 });
    } finally {
      console.log('Audio traffic', await desktop.evaluate(() => reportAudio()), await page.evaluate(() => reportAudio()));
    }
    assert.deepEqual(await page.evaluate(() => document.querySelector('#audio').srcObject.getTracks().map(t => t.kind)), ['audio']);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    return row;
  }

  async function manual(page) {
    await page.click('#manualJoin');
    await page.waitForSelector('#manualPhone');
    if (!await desktop.locator('#manualPC').evaluate(d => d.open)) await desktop.click('#manualPC summary');
    await desktop.fill('#request', await page.inputValue('#offer'));
    await desktop.click('#respond');
    await desktop.waitForSelector('#replyBox');
    await page.fill('#answer', await desktop.inputValue('#reply'));
    await page.click('#submitReply');
    return approve(page);
  }

  const first = await manual(one);
  console.log('Manual pairing passed with real audio-only playback');
  if (await desktop.isVisible('#invite') || result.includes('room service responded')) {
    await desktop.waitForSelector('#invite');
    assert.ok(await desktop.isVisible('#qr'));
    const code = await desktop.innerText('#roomCode');
    await two.fill('#code', code);
    await two.click('#connect');
    await approve(two);
    console.log('Room-code pairing passed using PeerServer Cloud');
  } else {
    console.warn('Room service unavailable, testing both phones with manual pairing');
    await manual(two);
  }
  assert.equal(await desktop.innerText('#count'), '2 connected');
  await desktop.click('#pauseAll');
  for (const page of [one, two]) await page.getByText('Paused on PC', { exact: true }).waitFor();
  assert.equal(await desktop.evaluate(() => source.getAudioTracks()[0].enabled), false);
  await desktop.click('#pauseAll');
  await two.getByText('Playing PC audio', { exact: true }).waitFor();
  await first.getByRole('button', { name: 'Remove' }).click();
  await one.waitForSelector('#setup');
  assert.equal(await desktop.innerText('#count'), '1 connected');
  assert.equal(await two.evaluate(() => !document.querySelector('#audio').paused), true);
  await desktop.click('#end');
  await two.waitForSelector('#setup');
  assert.equal(await desktop.evaluate(() => source.getTracks().every(t => t.readyState === 'ended')), true);
  assert.deepEqual(errors, []);
  assert.match(result, /received the silent test audio/);
  console.log('Two receivers, pause, resume, individual removal, layout and teardown passed');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try { await test(browser); }
  finally { await browser.close(); }
})().catch(error => {
  // Keep private pairing codes, URL tokens and network candidates out of logs.
  console.error(error.name, error.message.split('\n')[0].slice(0, 130));
  console.error(error.stack.split('\n').filter(line => line.includes('phone-speaker.cjs:')).join('\n'));
  process.exitCode = 1;
});
