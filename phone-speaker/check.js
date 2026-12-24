import { digits, phoneId, Signalling, SpeakerLink, pack, unpack } from './link.js';

// Check the room service independently from the local WebRTC stack.
// No media, SDP, room codes or user details are included in the probe.
function checkService() {
  return new Promise(resolve => {
    const peers = [];
    const finish = ok => {
      clearTimeout(timer);
      for (const peer of peers) peer.close();
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), 12000);
    const nonce = digits(16);
    function open(id, onOpen, onMessage) {
      const peer = new Signalling(id, { onOpen, onMessage, onClose: () => finish(false) });
      peers.push(peer);
      peer.connect();
    }
    const destination = phoneId();
    const source = phoneId();
    open(destination, () => {
      open(source, () => peers[1].send('OFFER', destination, nonce), (type, src, text) => {
        if (type === 'ANSWER' && src === destination && text === nonce) finish(true);
      });
    }, (type, src, text) => {
      if (type === 'OFFER' && src === source && text === nonce) peers[0].send('ANSWER', source, nonce);
    });
  });
}

// A silent, unconnected destination supplies a live audio track. Verify that
// the browser actually receives RTP packets after approval. No device access.
async function checkAudio() {
  const context = new AudioContext();
  const links = [];
  let track, timer;
  try {
    const destination = context.createMediaStreamDestination();
    [track] = destination.stream.getAudioTracks();
    const run = async () => {
      await context.resume();
      let ready;
      const channel = new Promise(resolve => { ready = resolve; });
      const options = { manual: true, onReady() {}, onControl() {}, onEnd() {} };
      const sender = new SpeakerLink({ ...options, onReady() { sender.send('test'); } });
      links.push(sender);
      let remote;
      const receiver = new SpeakerLink({
        ...options,
        onControl(message) { if (message === 'test') ready(); },
        onAudio(stream) { remote = stream; }
      });
      links.push(receiver);
      const offer = pack('offer', await receiver.offer());
      const answer = pack('answer', await sender.answer(unpack('offer', offer)));
      await receiver.accept(unpack('answer', answer));
      await channel;
      if (sender.sender.track || !remote?.getAudioTracks().length || remote.getVideoTracks().length) return false;
      await sender.approve(track);
      for (let i = 0; i < 24 && !receiver.closed; i++) {
        await new Promise(resolve => setTimeout(resolve, 125));
        const stats = await receiver.pc.getStats();
        for (const data of stats.values()) {
          if (data.type === 'inbound-rtp' && data.kind === 'audio' && data.packetsReceived > 0) return true;
        }
      }
      return false;
    };
    const limit = new Promise(resolve => { timer = setTimeout(() => resolve(false), 12000); });
    return await Promise.race([run(), limit]);
  } finally {
    clearTimeout(timer);
    track?.stop();
    for (const link of links) link.end();
    context.close().catch(() => {});
  }
}

export async function checkBrowser(button, output) {
  button.disabled = true;
  output.textContent = 'Testing audio and room codes…';
  try {
    const [audio, service] = await Promise.all([checkAudio().catch(() => false), checkService().catch(() => false)]);
    output.textContent = (audio ? 'This browser received the silent test audio.' : 'The local audio test failed. Try another browser.') +
      (service ? ' The room service responded.' : ' The room service did not respond. Try manual pairing.');
  } finally {
    button.disabled = false;
  }
}
