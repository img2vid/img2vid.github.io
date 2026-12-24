import { digits, hostId, phoneId, pack, unpack, Signalling, SpeakerLink } from './link.js';
import { captureAudio, monitor } from './media.js';
import { checkBrowser } from './check.js';

const $ = id => document.getElementById(id);
const audio = $('audio');
const rtc = !!(window.RTCPeerConnection && window.RTCRtpTransceiver);
const canShare = rtc && !!navigator.mediaDevices?.getDisplayMedia;
const inviteCode = /^#join=(\d{8})$/.exec(location.hash)?.[1];
let room = null;
let phone = null;
let captureAttempt = 0;

function notice(message = '', error = false) {
  $('notice').textContent = message;
  $('notice').classList.toggle('error', error);
  $('notice').hidden = !message;
}

function view(name) {
  for (const id of ['setup', 'host', 'listener']) $(id).hidden = id !== name;
  $('tips').hidden = name !== 'setup';
  $('intro').hidden = name === 'listener';
  notice();
  if (name === 'host') $('hostTitle').focus({ preventScroll: true });
  if (name === 'listener') $('phoneTitle').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function button(id, symbol, label) {
  $(id).querySelector('use').setAttribute('href', '#' + symbol);
  $(id).querySelector('span').textContent = label;
}

async function copy(buttonID, inputID) {
  const field = $(inputID);
  const label = $(buttonID).querySelector('span');
  if (!field.value) return;
  try {
    await navigator.clipboard.writeText(field.value);
    const previous = label.textContent;
    if (previous === 'Copied') return;
    label.textContent = 'Copied';
    setTimeout(() => { label.textContent = previous; }, 1800);
  } catch {
    field.hidden = false;
    field.focus();
    field.select();
    label.textContent = 'Select and copy the text';
  }
}

function showQR(url) {
  const canvas = $('qr');
  canvas.hidden = true;
  try {
    const matrix = window.qrcode(0, 'M');
    matrix.addData(url);
    matrix.make();
    const side = matrix.getModuleCount();
    const scale = 8;
    canvas.width = canvas.height = (side + 8) * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#15152c';
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        if (matrix.isDark(y, x)) ctx.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale);
      }
    }
    canvas.hidden = false;
  } catch {
    // Room codes and copied links work even if the QR library didn't load.
  }
}

// PC
$('share').onclick = async () => {
  if (!canShare || room || phone) return;
  notice();
  const attempt = ++captureAttempt;
  $('share').disabled = true;
  $('share').querySelector('span').textContent = 'Choose audio in your browser…';
  let source;
  try {
    source = await captureAudio($('quiet').checked);
    if (attempt !== captureAttempt || phone) {
      source?.stop();
      return;
    }
    if (!source) {
      notice('No audio was shared. Pick a tab with “Share tab audio” enabled, or choose Entire Screen and enable system audio.', true);
      return;
    }
    startRoom(source);
  } catch (error) {
    if (room) endRoom();
    source?.stop();
    if (attempt !== captureAttempt) return;
    notice(error.name === 'NotAllowedError' || error.name === 'AbortError'
      ? 'Sharing was cancelled or blocked. Select a source and enable audio to start.'
      : 'Could not start capture. Check screen-sharing permissions and try a tab in Chrome or Edge.', true);
  } finally {
    $('share').disabled = !canShare;
    $('share').querySelector('span').textContent = 'Share PC audio';
  }
};

function startRoom(source) {
  const session = room = { source, members: new Set(), code: digits(8), retries: 0 };
  source.onStop(() => {
    if (session === room) endRoom('Screen sharing stopped. The room is closed.');
  });
  $('source').textContent = ({ browser: 'Tab audio', monitor: 'System audio', window: 'Window audio' })[source.surface] || 'PC audio';
  $('manualPC').open = false;
  $('request').value = $('reply').value = '';
  $('replyBox').hidden = true;
  $('manualStatus').textContent = $('deviceMessage').textContent = '';
  $('respond').disabled = false;
  $('level').hidden = false;
  session.stopMeter = monitor(source.audio, $('level'));
  source.audio.onmute = source.audio.onunmute = updateBroadcast;
  view('host');
  refreshCount();
  updateBroadcast();
  openRoomCode(session);
}

function openRoomCode(session) {
  if (room !== session) return;
  clearTimeout(session.backoff);
  session.signalling?.close();
  $('invite').hidden = $('retry').hidden = true;
  $('signalStatus').textContent = 'Getting a room code…';
  const signal = session.signalling = new Signalling(hostId(session.code), {
    onOpen() {
      session.retries = 0;
      const link = location.origin + location.pathname + '#join=' + session.code;
      $('shareLink').value = link;
      $('shareLink').hidden = true;
      $('roomCode').textContent = session.code.slice(0, 4) + ' ' + session.code.slice(4);
      showQR(link);
      $('signalStatus').textContent = $('qr').hidden
        ? 'Enter this code on each phone or copy the invite link.'
        : 'Scan the QR code or enter this room code on each phone.';
      $('invite').hidden = false;
    },
    onMessage(type, src, sdp) {
      if (type !== 'OFFER' || !/^i2v-phone-\d{24}$/.test(src)) return;
      if ([...session.members].some(m => m.id === src)) return;
      if ([...session.members].filter(m => !m.approved).length >= 12) {
        signal.send('LEAVE', src);
        return;
      }
      addPhone(session, src, sdp, signal);
    },
    onClose(reason) {
      if (room !== session) return;
      $('invite').hidden = true;
      if (reason === 'ID-TAKEN') session.code = digits(8);
      if (++session.retries <= 2) {
        $('signalStatus').textContent = 'Reconnecting to the room service…';
        session.backoff = setTimeout(() => openRoomCode(session), 1500 * session.retries);
      } else {
        $('signalStatus').textContent = 'Room codes are unavailable. You can pair manually on the same Wi-Fi.';
        $('retry').hidden = false;
        $('manualPC').open = true;
      }
    }
  });
  signal.connect();
}

function refreshCount() {
  const count = [...room.members].filter(m => m.approved && !m.link.closed).length;
  $('count').textContent = count + ' connected';
  $('empty').hidden = !!$('devices').children.length;
}

function updateBroadcast() {
  if (!room) return;
  const track = room.source.audio;
  const paused = !track.enabled;
  $('state').textContent = paused ? 'Paused' : track.muted ? 'No input' : 'Live';
  $('state').classList.toggle('paused', paused || track.muted);
  $('audioHint').textContent = paused ? 'Sending is paused. Your PC is still capturing audio.'
    : track.muted ? 'The shared source is muted. Check the player or share a different tab.'
    : 'Only audio goes to approved phones. Keep this page open.';
  button('pauseAll', paused ? 'play' : 'pause', paused ? 'Resume all' : 'Pause all');
  for (const member of room.members) {
    if (member.approved && !member.link.closed) member.link.send(paused || track.muted ? 'paused' : 'live');
  }
}

function requestApproval(session, member) {
  const { link } = member;
  let pin;
  do { pin = digits(4); } while ([...session.members].some(m => m.pin === pin));
  member.pin = pin;
  link.send('check-' + pin);
  const row = member.row = document.createElement('li');
  const label = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = 'Phone ' + pin;
  const state = member.state = document.createElement('span');
  state.className = 'small';
  state.textContent = 'Wants to connect';
  label.append(title, state);
  const reject = document.createElement('button');
  reject.className = 'danger';
  reject.textContent = 'Decline';
  reject.onclick = () => {
    member.resumeToken = null;
    if (link.closed) {
      session.members.delete(member);
      member.row?.remove();
      refreshCount();
    } else link.end(member.approved ? 'removed' : 'declined', true);
  };
  const approve = document.createElement('button');
  approve.className = 'secondary';
  approve.textContent = 'Allow';
  approve.onclick = async () => {
    approve.disabled = true;
    try {
      await link.approve(session.source.audio);
      if (session !== room || link.closed) return;
      member.approved = true;
      member.resumeToken ||= digits(40);
      approve.remove();
      reject.textContent = 'Remove';
      state.textContent = 'Connected';
      link.send('resume-key-' + member.resumeToken);
      link.send('approved');
      updateBroadcast();
      refreshCount();
    } catch {
      link.end('failed', true);
    }
  };
  member.approve = approve;
  row.append(label, reject, approve);
  $('devices').prepend(row);
  $('deviceMessage').textContent = '';
  refreshCount();
  if (session.manual === member) resetManual(session);
}

function resetManual(session) {
  session.manual = null;
  $('request').value = $('reply').value = '';
  $('replyBox').hidden = true;
  $('manualStatus').textContent = '';
  $('respond').disabled = false;
}

async function addPhone(session, id, sdp, signal) {
  const member = { id, approved: false };
  try {
    const link = member.link = new SpeakerLink({
      manual: !signal,
      onReady() {
        if (room === session) requestApproval(session, member);
      },
      onControl(message) {
        if (message === 'left') return link.end();
        if (!member.approved && /^resume-[0-9]{40}$/.test(message) && member.approve && !member.approve.disabled) {
          const token = message.slice(7);
          const prior = [...session.members].find(m => m !== member && m.approved && m.resumeToken === token);
          if (prior) {
            // Reuse approval only after proof of the secret sent on the original encrypted channel.
            member.resumeToken = token;
            prior.resumeToken = null;
            prior.link.end('replaced');
            session.members.delete(prior);
            prior.row?.remove();
            member.approve.click();
          } else link.send('resume-denied');
          return;
        }
        if (!member.approved) return;
        if (message === 'playing') member.state.textContent = 'Playing';
        if (message === 'silent') member.state.textContent = 'Muted on phone';
        if (message === 'waiting') member.state.textContent = 'Tap Play on phone';
      },
      onNetwork(online) {
        if (member.approved) member.state.textContent = online ? 'Connected' : 'Reconnecting…';
      },
      onEnd(reason) {
        if (room === session && reason === 'lost' && member.approved && member.resumeToken && signal) {
          member.state.textContent = 'Offline · waiting to reconnect';
          $('deviceMessage').textContent = 'Phone ' + member.pin + ' lost its connection. Its approval is retained until you remove it or close the room.';
          refreshCount();
          return;
        }
        session.members.delete(member);
        member.row?.remove();
        if (room !== session) return;
        if (session.manual === member) resetManual(session);
        if (reason === 'failed') $('deviceMessage').textContent = 'Pairing failed. Try a new request.';
        if (reason === 'timeout') $('deviceMessage').textContent = 'A pairing request expired. Reconnect the phone to try again.';
        if (reason === 'lost' && member.pin) $('deviceMessage').textContent = 'Phone ' + member.pin + ' disconnected.';
        refreshCount();
      }
    });
    session.members.add(member);
    if (!signal) {
      session.manual = member;
      $('respond').disabled = true;
      $('manualStatus').textContent = 'Preparing the reply…';
    }
    const answer = await link.answer(sdp);
    if (room !== session || link.closed) return;
    if (signal) {
      if (!signal.send('ANSWER', id, answer)) link.end('failed');
    } else {
      $('reply').value = pack('answer', answer);
      $('replyBox').hidden = false;
      $('manualStatus').textContent = 'Paste this private reply on the same phone.';
      $('respond').disabled = false;
    }
  } catch {
    member.link?.end('failed');
    if (room === session && !signal) $('manualStatus').textContent = 'Invalid request. Generate a new one on the phone.';
  }
}

$('respond').onclick = () => {
  if (!room) return;
  try {
    const offer = unpack('offer', $('request').value);
    room.manual?.link.end();
    addPhone(room, phoneId(), offer, null);
  } catch {
    $('manualStatus').textContent = 'Paste the whole request beginning with PHONE-.';
  }
};

function endRoom(message = 'Room closed. Audio sharing has stopped.') {
  const session = room;
  if (!session) return;
  room = null;
  session.source.stop();
  session.stopMeter();
  clearTimeout(session.backoff);
  session.signalling?.close();
  for (const member of session.members) member.link.end('ended', true);
  resetManual(session);
  $('shareLink').value = $('roomCode').textContent = '';
  $('qr').width = 0;
  view('setup');
  notice(message);
}

$('retry').onclick = () => { if (room) { room.retries = 0; openRoomCode(room); } };
$('pauseAll').onclick = () => {
  if (!room) return;
  room.source.audio.enabled = !room.source.audio.enabled;
  updateBroadcast();
};
$('end').onclick = () => endRoom();
$('copyInvite').onclick = () => copy('copyInvite', 'shareLink');
$('copyReply').onclick = () => copy('copyReply', 'reply');

// Phone
const endMessages = {
  ended: 'The PC ended the room.',
  removed: 'The PC disconnected this phone.',
  declined: 'The PC declined this request.',
  missing: 'Room not found. Check the eight digits and keep the PC room open.',
  busy: 'The PC has too many pending requests. Try again shortly.',
  service: 'Could not reach the room service. Check your internet connection or choose Pair manually.',
  timeout: 'Pairing timed out. Check the room code and use the same Wi-Fi. You can also pair manually.',
  failed: 'Pairing failed. Try connecting again on the same Wi-Fi.',
  lost: 'The connection closed. If the PC is still sharing, reconnect to the room.',
  'lost-final': 'Could not restore the connection. Check the room code and reconnect.'
};

function retryPhone(session) {
  if (phone !== session) return;
  if (session.retryCount >= 8) return endPhone('lost-final');
  session.retryCount++;
  session.recovering = true;
  session.offline = true;
  phoneStatus('Reconnecting…', 'Your approval is saved for this room. Waiting for the network to return.');
  clearTimeout(session.retryTimer);
  const resume = () => {
    if (phone !== session || !session.recovering || !navigator.onLine) return;
    const options = { token: session.resumeToken, retryCount: session.retryCount, userPaused: session.userPaused, muted: audio.muted };
    phone = null;
    session.signalling?.close();
    session.link?.end('retry');
    session.lock?.release().catch(() => {});
    audio.pause();
    audio.srcObject = null;
    join(session.code, options);
  };
  session.retryNow = resume;
  session.retryTimer = setTimeout(resume, Math.min(2000 * session.retryCount, 12000));
}

function endPhone(reason = 'left') {
  const session = phone;
  if (!session) return;
  if (['lost','service','timeout','failed','missing','busy'].includes(reason) && session.code && session.resumeToken) {
    retryPhone(session);
    return;
  }
  phone = null;
  clearTimeout(session.retryTimer);
  session.signalling?.close();
  session.link?.end(reason, reason === 'left');
  session.lock?.release().catch(() => {});
  clearMediaSession();
  audio.pause();
  audio.srcObject = null;
  audio.muted = false;
  $('offer').value = $('answer').value = $('pin').textContent = '';
  view('setup');
  notice(endMessages[reason] || 'Disconnected.', ['missing','service','failed','timeout','busy'].includes(reason));
}

function phoneStatus(title, text) {
  $('phoneTitle').textContent = title;
  $('phoneStatus').textContent = text;
}

// Expose the actual incoming audio as a live media session to Android/iOS.
function setupMediaSession() {
  const media = navigator.mediaSession;
  if (!media) return;
  try {
    if (typeof MediaMetadata !== 'undefined') {
      media.metadata = new MediaMetadata({ title: 'Live PC audio', artist: 'Phone Speaker', album: 'img2vid' });
    }
  } catch {}
  const actions = {
    play: () => {
      if (!phone?.approved) return;
      phone.userPaused = false;
      audio.muted = false;
      play();
    },
    pause: () => {
      if (!phone?.approved) return;
      phone.userPaused = true;
      audio.pause();
      playbackStatus();
    },
    stop: () => endPhone()
  };
  for (const [action, handler] of Object.entries(actions)) {
    try { media.setActionHandler(action, handler); } catch {}
  }
}

function clearMediaSession() {
  const media = navigator.mediaSession;
  if (!media) return;
  for (const action of ['play', 'pause', 'stop']) {
    try { media.setActionHandler(action, null); } catch {}
  }
  try { media.metadata = null; media.playbackState = 'none'; } catch {}
}

function restorePlayback() {
  const session = phone;
  if (!session?.approved || !session.stream || session.userPaused || session.blocked || session.offline) return;
  if (audio.paused) play();
}

function playbackStatus() {
  if (!phone?.approved) return;
  const waiting = audio.paused || phone.blocked;
  const muted = audio.muted || audio.volume === 0;
  const pin = 'Phone ' + phone.pin;
  try {
    if (navigator.mediaSession) navigator.mediaSession.playbackState = waiting ? 'paused' : 'playing';
  } catch {}
  button('playAudio', waiting ? 'play' : 'volume', waiting ? 'Play audio' : muted ? 'Unmute phone' : 'Mute phone');
  if (phone.offline) phoneStatus('Reconnecting…', 'Keep both devices on the same network.');
  else if (phone.paused) phoneStatus('Paused on PC', pin + ' is connected. Resume audio on your PC.');
  else if (waiting) phoneStatus('Ready to play', phone.userPaused ? 'Playback paused on this phone. Tap Play audio to resume.' : 'Tap Play audio to start the speaker.');
  else if (muted) phoneStatus('Phone muted', pin + ' is still connected.');
  else phoneStatus('Playing PC audio', pin + ' · You can try locking your screen. Keep the browser open.');
  phone.link.send(waiting ? 'waiting' : muted ? 'silent' : 'playing');
}

async function play() {
  const session = phone;
  if (!session?.approved || !session.stream || session.userPaused || session.starting) return;
  session.starting = true;
  if (audio.srcObject !== session.stream) audio.srcObject = session.stream;
  session.blocked = false;
  try {
    await audio.play();
  } catch {
    session.blocked = true;
  } finally {
    session.starting = false;
  }
  if (phone === session) {
    if (session.userPaused) audio.pause();
    playbackStatus();
  }
}

function onControl(session, message) {
  if (session !== phone) return;
  if (/^check-\d{4}$/.test(message) && !session.pin) {
    session.pin = message.slice(6);
    $('pin').textContent = session.pin;
    $('pinBox').hidden = false;
    if (session.resumeToken) {
      phoneStatus('Restoring approval…', 'Reconnecting to your PC.');
      session.link.send('resume-' + session.resumeToken);
    } else phoneStatus('Waiting for approval', 'Click Allow next to this number on your PC.');
  } else if (/^resume-key-[0-9]{40}$/.test(message)) {
    session.resumeToken = message.slice(11);
  } else if (message === 'resume-denied') {
    session.resumeToken = null;
    session.retryCount = 0;
    phoneStatus('Waiting for approval', 'Click Allow next to this number on your PC.');
  } else if (message === 'approved' && session.pin && !session.approved) {
    session.approved = true;
    session.retryCount = 0;
    session.recovering = false;
    setupMediaSession();
    session.link.deadline(0);
    $('pinBox').hidden = true;
    $('playback').hidden = false;
    $('leave').textContent = 'Disconnect';
    updateWakeLock();
    playbackStatus();
    play();
  } else if (['live','paused'].includes(message)) {
    session.paused = message === 'paused';
    playbackStatus();
  } else if (['ended','declined','removed','failed'].includes(message)) {
    endPhone(message);
  }
}

async function join(code, recovery = {}) {
  if (!rtc || room || phone) return;
  const manual = !code;
  const session = phone = { code, manual, resumeToken: recovery.token, retryCount: recovery.retryCount || 0, userPaused: recovery.userPaused || false };
  audio.muted = recovery.muted || false;
  $('manualPhone').hidden = $('pinBox').hidden = $('playback').hidden = true;
  $('answerError').textContent = $('wakeError').textContent = '';
  $('wake').checked = true;
  $('leave').textContent = 'Cancel';
  $('submitReply').disabled = false;
  phoneStatus('Connecting…', manual ? 'Preparing your private request…' : 'Looking for your PC…');
  view('listener');
  try {
    const link = session.link = new SpeakerLink({
      manual,
      onReady() {
        session.signalling?.close();
        $('manualPhone').hidden = true;
        $('offer').value = $('answer').value = '';
        if (!session.pin) phoneStatus('Connected to PC', 'Waiting for your approval number…');
      },
      onAudio(stream) {
        if (phone !== session) return;
        session.stream = stream;
        for (const track of stream.getAudioTracks()) {
          track.addEventListener('unmute', () => { if (phone === session) restorePlayback(); });
        }
        if (session.approved) play();
      },
      onNetwork(online) {
        session.offline = !online;
        if (session === phone) {
          playbackStatus();
          if (online) restorePlayback();
        }
      },
      onControl(message) { onControl(session, message); },
      onEnd(reason) { if (phone === session) endPhone(reason); }
    });
    const offer = await link.offer();
    if (session !== phone) return;
    if (manual) {
      $('manualPhone').hidden = false;
      $('offer').value = pack('offer', offer);
      phoneStatus('Pair manually', 'On the PC, start sharing, open Pair manually and paste this request. Click Create reply.');
      return;
    }
    const destination = hostId(code);
    const signal = session.signalling = new Signalling(phoneId(), {
      onOpen() {
        if (!signal.send('OFFER', destination, offer)) endPhone('service');
      },
      async onMessage(type, src, sdp) {
        if (session !== phone || src !== destination || session.answered) return;
        if (type === 'EXPIRE') return endPhone('missing');
        if (type === 'LEAVE') return endPhone('busy');
        if (type !== 'ANSWER') return;
        session.answered = true;
        phoneStatus('Connecting…', 'Establishing a direct connection to your PC…');
        signal.close();
        try {
          await link.accept(sdp);
        } catch {
          if (phone === session) endPhone('failed');
        }
      },
      onClose() {
        if (session === phone && !session.answered) endPhone('service');
      }
    });
    signal.connect();
  } catch {
    if (phone === session) endPhone('failed');
  }
}

$('submitReply').onclick = async () => {
  const session = phone;
  if (!session?.manual) return;
  let sdp;
  try {
    sdp = unpack('answer', $('answer').value);
  } catch {
    $('answerError').textContent = 'Paste the entire reply beginning with PC-.';
    return;
  }
  $('submitReply').disabled = true;
  $('answerError').textContent = '';
  try {
    session.link.deadline(26000);
    await session.link.accept(sdp);
    if (session === phone && !session.link.ready) {
      $('manualPhone').hidden = true;
      phoneStatus('Connecting…', 'Establishing a direct connection to your PC…');
    }
  } catch {
    if (phone === session) endPhone('failed');
  }
};

$('join').onsubmit = event => {
  event.preventDefault();
  const code = $('code').value.replace(/[\s-]/g, '');
  if (!/^\d{8}$/.test(code)) {
    notice('Enter the eight digits shown on your PC.', true);
    $('code').focus();
    return;
  }
  join(code);
};
$('manualJoin').onclick = () => join(null);
$('copyOffer').onclick = () => copy('copyOffer', 'offer');
$('leave').onclick = () => endPhone();
audio.onpause = audio.onplaying = audio.onvolumechange = playbackStatus;
audio.onerror = () => {
  if (phone?.approved) {
    phone.blocked = true;
    playbackStatus();
  }
};
$('playAudio').onclick = () => {
  if (!phone?.approved) return;
  if (audio.paused || phone.blocked) {
    phone.userPaused = false;
    play();
  } else if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    if (audio.volume === 0) {
      $('loudness').value = 60;
      $('loudness').oninput();
    }
  } else {
    audio.muted = true;
  }
  playbackStatus();
};
$('loudness').oninput = () => {
  audio.volume = Number($('loudness').value) / 100;
  audio.muted = false;
  $('amount').textContent = $('loudness').value + '%';
  playbackStatus();
};

// Some mobile browsers reserve volume changes for hardware controls.
try { audio.volume = 0.5; } catch {}
$('volumeBox').hidden = audio.volume !== 0.5;
$('hardware').hidden = !$('volumeBox').hidden;
try { audio.volume = 1; } catch {}

async function updateWakeLock() {
  const session = phone;
  if (!session?.approved || !navigator.wakeLock || session.asking) return;
  $('wakeError').textContent = '';
  if (!$('wake').checked || document.hidden) {
    session.lock?.release().catch(() => {});
    session.lock = null;
    return;
  }
  if (session.lock && !session.lock.released) return;
  session.asking = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (phone !== session || !$('wake').checked || document.hidden) await lock.release();
    else {
      session.lock = lock;
      lock.addEventListener('release', () => {
        if (phone === session && session.lock === lock) session.lock = null;
      });
    }
  } catch {
    if (phone === session) {
      $('wake').checked = false;
      $('wakeError').textContent = 'Could not keep the screen awake. Check your browser or battery settings and enable the option again.';
    }
  } finally {
    session.asking = false;
  }
}

$('wakeOption').hidden = !navigator.wakeLock;
$('wake').onchange = updateWakeLock;
document.addEventListener('visibilitychange', () => {
  updateWakeLock();
  // Do not pause, close the peer, or request a screen wake lock on lock.
  if (!document.hidden) {
    if (phone?.recovering) phone.retryNow?.();
    else restorePlayback();
  }
});
function recoverOnWake() {
  if (phone?.recovering) phone.retryNow?.();
  else restorePlayback();
}
window.addEventListener('pageshow', recoverOnWake);
window.addEventListener('online', recoverOnWake);
document.addEventListener('resume', recoverOnWake);
window.addEventListener('pagehide', event => {
  captureAttempt++;
  if (!event.persisted && room) endRoom();
  // A listener can be suspended or placed in the back-forward cache.
  // Do not explicitly close its peer merely because the page becomes hidden.
});
$('openHelp').onclick = () => $('guide').showModal();
$('test').onclick = () => checkBrowser($('test'), $('testStatus'));
$('closeHelp').onclick = () => $('guide').close();
$('guide').onclick = event => {
  if (event.target !== $('guide')) return;
  const rect = $('guide').getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) $('guide').close();
};

$('localOption').hidden = !navigator.mediaDevices?.getSupportedConstraints?.().suppressLocalAudioPlayback;
$('browserHint').hidden = !$('localOption').hidden;
$('share').disabled = !canShare;
$('manualJoin').disabled = $('connect').disabled = !rtc;
if (!rtc) {
  notice('This browser cannot use WebRTC. Open this page in an up-to-date browser.', true);
} else if (inviteCode) {
  $('code').value = inviteCode;
  $('joinHint').textContent = 'Your room code is filled in. Tap Connect phone, then approve the request on your PC.';
  $('setup').classList.add('solo');
  history.replaceState(null, '', location.pathname);
} else if (!canShare) {
  $('setup').classList.add('solo');
  $('joinHint').textContent = 'Open this page in Chrome or Edge on your PC and click Share PC audio. Enter its room code here.';
}
