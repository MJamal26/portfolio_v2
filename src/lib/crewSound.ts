/**
 * Sound for the hero's AI-crew sequence (D-23): one AudioContext and the mute choice.
 *
 * This part is tiny and loads with the page so `audioOutput()` can create the context
 * inside the tap that asks for it (Safari only starts audio from a user gesture).
 * The sounds themselves are in `crewAudio.ts`, loaded on the first tap.
 */

const KEY = 'mj:crew-sound';
/** How long the context stays open after the sequence ends, so the last sound can ring out. */
const RELEASE_MS = 2000;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let releaseTimer = 0;
const listeners = new Set<() => void>();

function readSoundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

let soundOn = typeof window === 'undefined' ? true : readSoundOn();

export const getSoundOn = (): boolean => soundOn;

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Muting closes the context at once, which also silences anything still playing. */
export function setSoundOn(on: boolean) {
  if (on === soundOn) return;
  soundOn = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Not persisted; the choice still applies for this visit.
  }
  if (!on) closeAudio();
  listeners.forEach((listener) => listener());
}

/**
 * The context and the gain every sound connects to. Call it from a gesture handler
 * the first time. Returns null when muted or when the browser has no Web Audio.
 */
export function audioOutput(): { ctx: AudioContext; out: GainNode } | null {
  if (!soundOn || typeof window === 'undefined') return null;
  window.clearTimeout(releaseTimer);
  if (!ctx || !master) {
    const AudioCtor =
      window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      ctx = new AudioCtor();
    } catch {
      return null;
    }
    master = ctx.createGain();
    master.gain.value = 0.3;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return { ctx, out: master };
}

export function closeAudio() {
  window.clearTimeout(releaseTimer);
  const closing = ctx;
  ctx = null;
  master = null;
  closing?.close().catch(() => {});
}

/** Close the context shortly, unless a new sound asks for it first. */
export function releaseAudio() {
  window.clearTimeout(releaseTimer);
  releaseTimer = window.setTimeout(closeAudio, RELEASE_MS);
}
