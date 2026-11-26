const STORAGE_KEY = "mythic-dice:sound";

let audioCtx = null;

export function isSoundEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Ignore storage restrictions in sandboxed iframes.
  }
}

function getAudioContext() {
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Synthesize a soft, short tabletop dice clatter using filtered noise bursts.
 * Zero external files, instant playback on user click.
 */
export function playRollSound(count = 1) {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const taps = Math.min(7, 2 + count);
  const now = ctx.currentTime;

  for (let i = 0; i < taps; i++) {
    const start = now + i * 0.048 + Math.random() * 0.025;
    const duration = 0.035;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);

    for (let s = 0; s < sampleCount; s++) {
      const env = Math.pow(1 - s / sampleCount, 2.4);
      channel[s] = (Math.random() * 2 - 1) * env;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 900 + Math.random() * 900;
    filter.Q.value = 2.2;

    const gain = ctx.createGain();
    const volume = 0.16 * (1 - i * 0.09);
    gain.gain.setValueAtTime(Math.max(0.03, volume), start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(start);
    source.stop(start + duration);
  }
}
