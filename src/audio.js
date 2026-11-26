import { absoluteUrl } from "./dice.js";

const STORAGE_KEY = "mythic-dice:sound";
const ROLL_SOUND_PATH = "/audio/dice-roll.mp3";

let audioCtx = null;
let decodedBuffer = null;
let loadPromise = null;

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

async function loadRollBuffer(ctx) {
  if (decodedBuffer) return decodedBuffer;
  if (!loadPromise) {
    loadPromise = fetch(absoluteUrl(ROLL_SOUND_PATH))
      .then((res) => res.arrayBuffer())
      .then((bytes) => ctx.decodeAudioData(bytes))
      .then((buffer) => {
        decodedBuffer = buffer;
        return buffer;
      })
      .catch(() => {
        loadPromise = null;
        return null;
      });
  }
  return loadPromise;
}

function playHtmlAudioFallback(volume = 0.7) {
  if (typeof Audio === "undefined") return;
  try {
    const audio = new Audio(absoluteUrl(ROLL_SOUND_PATH));
    audio.volume = volume;
    audio.playbackRate = 0.95 + Math.random() * 0.1;
    audio.play().catch(() => {});
  } catch {
    // Ignore playback restrictions.
  }
}

export async function playRollSound(count = 1) {
  if (!isSoundEnabled()) return;
  const ctx = await getReadyAudioContext();
  if (!ctx) {
    playHtmlAudioFallback();
    return;
  }

  const buffer = await loadRollBuffer(ctx);
  if (!buffer) {
    playHtmlAudioFallback();
    return;
  }

  const layers = Math.min(3, Math.max(1, Math.ceil(count / 2)));
  const now = ctx.currentTime + 0.005;

  for (let i = 0; i < layers; i++) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 0.94 + Math.random() * 0.12;

    const gain = ctx.createGain();
    gain.gain.value = i === 0 ? 0.75 : 0.45;

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(now + i * 0.075);
  }
}

export async function playTogglePreview() {
  await playRollSound(1);
}
