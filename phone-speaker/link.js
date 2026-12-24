// The public PeerServer only carries the initial WebRTC offer and answer.
// A manual connection exchanges the same descriptions by copy/paste instead.
const PROTOCOL = 'img2vid-speaker-v1';
const signalURL = 'wss://0.peerjs.com/peerjs';
const iceServers = [{ urls: 'stun:stun.l.google.com:19302' }];

export function digits(count) {
  let result = '';
  while (result.length < count) {
    for (const value of crypto.getRandomValues(new Uint8Array(count))) {
      if (value < 250) result += value % 10;
    }
  }
  return result.slice(0, count);
}

export const hostId = code => 'i2v-room-' + code;
export const phoneId = () => 'i2v-phone-' + digits(24);

// Minimal PeerServer WebSocket client. No media is carried over this socket.
// Keep the token private, distinct from the room code and constant on reconnect.
export class Signalling {
  constructor(id, { onOpen, onMessage, onClose }) {
    this.id = id;
    this.token = digits(40);
    this.onOpen = onOpen;
    this.onMessage = onMessage;
    this.onClose = onClose;
  }

  connect() {
    this.close();
    const params = new URLSearchParams({ key: 'peerjs', id: this.id, token: this.token, version: '1.5.5' });
    let socket;
    try {
      socket = new WebSocket(signalURL + '?' + params);
    } catch {
      this.onClose('unavailable');
      return;
    }
    this.socket = socket;
    const fail = reason => {
      if (this.socket !== socket) return;
      this.close();
      this.onClose(reason);
    };
    this.timeout = setTimeout(() => fail('timeout'), 11000);
    socket.onclose = socket.onerror = () => fail('unavailable');
    socket.onmessage = event => {
      if (this.socket !== socket || typeof event.data !== 'string' || event.data.length > 30000) return;
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      if (!message) return;
      const { type, src, payload } = message;
      if (type === 'ID-TAKEN' || type === 'ERROR') return fail(type);
      if (type === 'OPEN' && !this.ready) {
        clearTimeout(this.timeout);
        this.ready = true;
        this.ping = setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) socket.send('{"type":"HEARTBEAT"}');
        }, 5000);
        this.onOpen();
      } else if (this.ready && typeof src === 'string') {
        if (type === 'EXPIRE') this.onMessage(type, src);
        if (payload?.connectionId === this.connectionId(src)) {
          this.onMessage(type, src, payload.sdp?.sdp);
        } else if (payload?.protocol === PROTOCOL && typeof payload.sdp === 'string') {
          this.onMessage(type, src, payload.sdp);
        }
      }
    };
  }

  connectionId(other) {
    // Both endpoints derive the same per-phone ID, including during a self-test.
    return 'dc_i2v' + [this.id, other].sort()[0].slice(-12);
  }

  send(type, dst, sdp) {
    if (!this.ready || this.socket?.readyState !== WebSocket.OPEN) return false;
    const payload = {
      type: 'data', connectionId: this.connectionId(dst),
      label: PROTOCOL, reliable: true, serialization: 'none',
      sdp: { type: type.toLowerCase(), sdp }
    };
    this.socket.send(JSON.stringify({ type, dst, payload }));
    return true;
  }

  close() {
    this.ready = false;
    clearTimeout(this.timeout);
    clearInterval(this.ping);
    const socket = this.socket;
    this.socket = null;
    if (socket) socket.close();
  }
}

// Keep each paste private and single-use. The browser still validates the SDP.
export function pack(type, sdp) {
  return (type === 'offer' ? 'PHONE-' : 'PC-') + btoa(sdp);
}

export function unpack(type, text) {
  const prefix = type === 'offer' ? 'PHONE-' : 'PC-';
  const clean = text.replace(/\s/g, '');
  if (clean.length > 32000 || !clean.startsWith(prefix)) throw new Error('Wrong code');
  const sdp = atob(clean.slice(prefix.length));
  checkSDP(sdp);
  return sdp;
}

function checkSDP(sdp) {
  if (typeof sdp !== 'string' || sdp.length > 22000 || !sdp.startsWith('v=0')) throw new Error('Invalid description');
  const media = sdp.match(/^m=\S+/gm) || [];
  if (media.length !== 2 || !media.includes('m=audio') || !media.includes('m=application')) {
    throw new Error('Only audio and a control channel are supported');
  }
}

// Gather candidates in a single message per device. A slow STUN service must
// not prevent two devices on the same LAN from using their local candidates.
async function describe(pc, description) {
  await pc.setLocalDescription(description);
  if (pc.iceGatheringState !== 'complete') {
    await new Promise(resolve => {
      const finish = () => {
        clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', check);
        resolve();
      };
      const check = () => { if (pc.iceGatheringState === 'complete') finish(); };
      const timer = setTimeout(finish, 2600);
      pc.addEventListener('icegatheringstatechange', check);
      check();
    });
  }
  if (pc.signalingState === 'closed') throw new Error('Closed');
  return pc.localDescription.sdp;
}

// One peer connection per phone. The phone offers receive-only audio. The
// PC answers without a track and only attaches it after the user approves.
export class SpeakerLink {
  constructor({ manual, onReady, onControl, onEnd, onAudio, onNetwork }) {
    this.pc = new RTCPeerConnection({ iceServers: manual ? [] : iceServers });
    this.onReady = onReady;
    this.onControl = onControl;
    this.onEnd = onEnd;
    this.pc.ontrack = event => {
      if (onAudio && event.track.kind === 'audio') onAudio(new MediaStream([event.track]));
      else event.track.stop();
    };
    this.pc.ondatachannel = event => this.attach(event.channel);
    this.pc.onconnectionstatechange = () => {
      const state = this.pc.connectionState;
      if (this.closed) return;
      if (state === 'failed' || state === 'closed') return this.end('lost');
      if (state === 'disconnected') {
        onNetwork?.(false);
        clearTimeout(this.grace);
        // A sleeping phone or a Wi-Fi transition can temporarily interrupt ICE.
        // Do not tear down a still-recoverable peer after only a few seconds.
        this.grace = setTimeout(() => {
          if (!this.closed && this.pc.connectionState === 'disconnected') this.end('lost');
        }, this.ready ? 60000 : 13000);
      } else if (state === 'connected') {
        clearTimeout(this.grace);
        onNetwork?.(true);
      }
    };
    this.deadline(manual ? 180000 : 26000);
  }

  deadline(ms) {
    clearTimeout(this.timer);
    if (ms) this.timer = setTimeout(() => this.end('timeout'), ms);
  }

  attach(channel) {
    if (this.closed || this.channel || channel.label !== PROTOCOL) {
      channel.close();
      return;
    }
    this.channel = channel;
    channel.onmessage = event => {
      if (!this.closed && typeof event.data === 'string' && event.data.length <= 80) this.onControl(event.data);
    };
    channel.onclose = channel.onerror = () => this.end('lost');
    const ready = () => {
      if (this.closed || this.ready) return;
      this.ready = true;
      this.deadline(120000);
      this.onReady();
    };
    channel.onopen = ready;
    if (channel.readyState === 'open') ready();
  }

  async offer() {
    this.pc.addTransceiver('audio', { direction: 'recvonly' });
    this.attach(this.pc.createDataChannel(PROTOCOL));
    return describe(this.pc, await this.pc.createOffer());
  }

  async answer(sdp) {
    checkSDP(sdp);
    await this.pc.setRemoteDescription({ type: 'offer', sdp });
    const [audio] = this.pc.getTransceivers();
    if (!audio || audio.receiver.track.kind !== 'audio' || this.closed) throw new Error('No audio');
    audio.direction = 'sendonly';
    this.sender = audio.sender;
    return describe(this.pc, await this.pc.createAnswer());
  }

  async accept(sdp) {
    checkSDP(sdp);
    await this.pc.setRemoteDescription({ type: 'answer', sdp });
  }

  async approve(track) {
    if (!this.ready || this.closed || track.kind !== 'audio' || track.readyState !== 'live') {
      throw new Error('Audio unavailable');
    }
    await this.sender.replaceTrack(track);
    this.deadline(0);
  }

  send(message) {
    if (this.channel?.readyState === 'open') this.channel.send(message);
  }

  end(reason = 'left', notify = false) {
    if (this.closed) return;
    this.closed = true;
    this.deadline(0);
    clearTimeout(this.grace);
    if (notify) this.send(reason);
    this.channel?.close();
    this.pc.close();
    this.onEnd(reason);
  }
}
