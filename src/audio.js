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

async function getReadyAudioContext() {
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") {
    try {
      await audioCtx.resume();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function scheduleDieTap(ctx, startTime, intensity) {
  // 1. Crisp acrylic/resin click (filtered noise transient)
  const clickDur = 0.048;
  const sampleCount = Math.floor(ctx.sampleRate * clickDur);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    const env = Math.pow(1 - i / sampleCount, 2.2);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 1350 + Math.random() * 1450;
  bandpass.Q.value = 1.1;

  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.55 * intensity, startTime);
  clickGain.gain.exponentialRampToValueAtTime(0.001, startTime + clickDur);

  noise.connect(bandpass);
  bandpass.connect(clickGain);
  clickGain.connect(ctx.destination);
  noise.start(startTime);
  noise.stop(startTime + clickDur);

  // 2. Warm wooden table knock (short pitched body)
  const knockDur = 0.055;
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  const baseFreq = 260 + Math.random() * 180;
  osc.frequency.setValueAtTime(baseFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.52, startTime + knockDur);

  const knockGain = ctx.createGain();
  knockGain.gain.setValueAtTime(0.32 * intensity, startTime);
  knockGain.gain.exponentialRampToValueAtTime(0.001, startTime + knockDur);

  osc.connect(knockGain);
  knockGain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + knockDur);
}

/**
 * Synthesize a warm, audible tabletop dice clatter using Web Audio API.
 * Awaits AudioContext.resume() so the first click inside an iframe always plays.
 */
export async function playRollSound(count = 1) {
  if (!isSoundEnabled()) return;
  const ctx = await getReadyAudioContext();
  if (!ctx) return;

  const taps = Math.min(10, 4 + count * 2);
  let offset = 0;
  const now = ctx.currentTime + 0.005;

  for (let i = 0; i < taps; i++) {
    const progress = i / Math.max(1, taps - 1);
    const intensity = Math.max(0.28, 1 - progress * 0.62);
    scheduleDieTap(ctx, now + offset, intensity);
    // Natural decelerating bounce spacing (~35ms -> ~95ms)
    offset += 0.036 + progress * 0.055 + Math.random() * 0.018;
  }
}

export async function playTogglePreview() {
  if (!isSoundEnabled()) return;
  const ctx = await getReadyAudioContext();
  if (!ctx) return;
  scheduleDieTap(ctx, ctx.currentTime + 0.005, 0.7);
}
