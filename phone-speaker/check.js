import { phoneId, Signalling, SpeakerLink, pack, unpack } from './link.js';

// Check the room service using valid session descriptions without network candidates.
async function checkService() {
  const caller = new RTCPeerConnection();
  const callee = new RTCPeerConnection();
  let offer, answer;
  try {
    caller.addTransceiver('audio', {direction:'recvonly'});
    caller.createDataChannel('img2vid-speaker-v1');
    offer = await caller.createOffer();
    await callee.setRemoteDescription(offer);
    callee.getTransceivers()[0].direction = 'sendonly';
    answer = await callee.createAnswer();
  } finally {
    caller.close();
    callee.close();
  }

  return new Promise(resolve => {
    const peers = [];
    let stage = 'opening a secure connection';
    const finish = message => {
      clearTimeout(timer);
      for (const peer of peers) peer.close();
      resolve(message);
    };
    const failed = () => finish('Room codes failed while ' + stage + '. Try manual pairing.');
    const timer = setTimeout(failed, 12000);
    function open(id, onOpen, onMessage) {
      const peer = new Signalling(id, { onOpen, onMessage, onClose: failed });
      peers.push(peer);
      peer.connect();
    }
    const destination = phoneId();
    const source = phoneId();
    open(destination, () => {
      stage = 'connecting a second device';
      open(source, () => {
        stage = 'sending the request';
        peers[1].send('OFFER', destination, offer.sdp);
      }, (type, src, text) => {
        if (type === 'ANSWER' && src === destination && text === answer.sdp) finish('The room service responded.');
      });
    }, (type, src, text) => {
      if (type === 'OFFER' && src === source && text === offer.sdp) {
        stage = 'returning the reply';
        peers[0].send('ANSWER', source, answer.sdp);
      }
    });
  });
}

// A zero-filled buffer supplies a silent live track. Check for received
// RTP packets after approval without requesting screen or microphone access.
async function checkAudio() {
  const context = new AudioContext();
  const player = new Audio();
  player.muted = true;
  const links = [];
  let track, timer;
  let stage = 'starting the audio engine';
  const failed = () => 'Audio test stopped while ' + stage + '.';
  try {
    const destination = context.createMediaStreamDestination();
    const silence = context.createBufferSource();
    silence.buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    silence.loop = true;
    silence.connect(destination);
    silence.start();
    [track] = destination.stream.getAudioTracks();
    const run = async () => {
      await context.resume();
      stage = 'preparing a direct connection';
      let ready;
      const channel = new Promise(resolve => { ready = resolve; });
      const options = { manual: true, onReady() {}, onControl() {}, onEnd() {} };
      const sender = new SpeakerLink({ ...options, onReady() { sender.send('test'); } });
      links.push(sender);
      let remote;
      const receiver = new SpeakerLink({
        ...options,
        onControl(message) { if (message === 'test') ready(); },
        onAudio(stream) {
          remote = player.srcObject = stream;
          player.play().catch(() => {});
        }
      });
      links.push(receiver);
      const offer = pack('offer', await receiver.offer());
      const answer = pack('answer', await sender.answer(unpack('offer', offer)));
      await receiver.accept(unpack('answer', answer));
      if (!links.some(link => /^a=candidate:/m.test(link.pc.localDescription.sdp))) {
        return 'This browser provided no direct WebRTC network routes. Check local network permissions or try another network.';
      }
      stage = 'connecting the two local WebRTC endpoints';
      await channel;
      if (sender.sender.track || !remote?.getAudioTracks().length || remote.getVideoTracks().length) {
        return 'The browser could not set up a receive-only audio track.';
      }
      stage = 'attaching the silent track';
      await sender.approve(track);
      stage = 'starting the audio sender';
      for (let i = 0; i < 32 && !receiver.closed; i++) {
        await new Promise(resolve => setTimeout(resolve, 125));
        const outgoing = await sender.pc.getStats();
        for (const data of outgoing.values()) {
          if (data.type === 'outbound-rtp' && data.packetsSent > 0) stage = 'receiving audio packets';
        }
        const stats = await receiver.pc.getStats();
        for (const data of stats.values()) {
          if (data.type === 'inbound-rtp' && (data.kind || data.mediaType) === 'audio' && data.packetsReceived > 0) {
            return 'This browser received the silent test audio.';
          }
        }
      }
      return failed();
    };
    const limit = new Promise(resolve => { timer = setTimeout(() => resolve(failed()), 14000); });
    return await Promise.race([run(), limit]);
  } catch {
    return failed();
  } finally {
    clearTimeout(timer);
    player.pause();
    player.srcObject = null;
    track?.stop();
    for (const link of links) link.end();
    context.close().catch(() => {});
  }
}

export async function checkBrowser(button, output) {
  button.disabled = true;
  output.textContent = 'Testing audio and room codes…';
  try {
    const results = await Promise.all([
      checkAudio().catch(() => 'Audio testing is unavailable in this browser.'),
      checkService().catch(() => 'Could not check the room service.')
    ]);
    output.textContent = results.join(' ');
  } finally {
    button.disabled = false;
  }
}
