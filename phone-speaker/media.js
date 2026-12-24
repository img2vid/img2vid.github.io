// getDisplayMedia requires a video request even when we only want audio.
// Keep a disabled video track for the browser's stop-sharing control, never
// attach it to a sender, element or recording.
export async function captureAudio(quiet) {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { frameRate: { ideal: 1 }, width: { ideal: 320 } },
    audio: {
      echoCancellation: false, noiseSuppression: false, autoGainControl: false,
      suppressLocalAudioPlayback: quiet
    },
    systemAudio: 'include', selfBrowserSurface: 'exclude',
    surfaceSwitching: 'exclude'
  });
  const stop = () => stream.getTracks().forEach(track => track.stop());
  const video = stream.getVideoTracks();
  video.forEach(track => { track.enabled = false; });
  const audio = stream.getAudioTracks().find(track => track.readyState === 'live');
  if (!audio) {
    stop();
    return null;
  }
  const surface = video[0]?.getSettings?.().displaySurface;
  if ('contentHint' in audio) audio.contentHint = 'music';
  return {
    audio, stop, surface,
    onStop(fn) {
      stream.getTracks().forEach(track => track.addEventListener('ended', fn, { once: true }));
    }
  };
}

// Read the signal level without creating a second local playback path.
export function monitor(track, meter) {
  let context;
  let timer;
  const dispose = () => {
    clearInterval(timer);
    meter.value = 0;
    if (context && context.state !== 'closed') context.close().catch(() => {});
  };
  try {
    context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(new MediaStream([track])).connect(analyser);
    const data = new Float32Array(analyser.fftSize);
    timer = setInterval(() => {
      analyser.getFloatTimeDomainData(data);
      let sum = 0;
      for (const sample of data) sum += sample * sample;
      const rms = Math.sqrt(sum / data.length);
      meter.value = track.enabled ? Math.min(1, Math.sqrt(rms) * 1.75) : 0;
    }, 100);
    context.resume().catch(() => { meter.hidden = true; });
  } catch {
    meter.hidden = true;
    dispose();
  }
  return dispose;
}
