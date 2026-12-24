/**
 * Synthesised sounds for the hero's AI-crew sequence (D-23). No audio files: every
 * sound is built from oscillators, filtered noise and gain envelopes, so this module
 * stays a few kilobytes and loads only on the first tap.
 *
 * Every function asks `audioOutput()` for the context and does nothing while muted.
 */
import { audioOutput } from '@/lib/crewSound';

type Out = { ctx: AudioContext; out: GainNode };

const noiseBuffers = new WeakMap<AudioContext, AudioBuffer>();

/** One second of white noise per context, reused by every whoosh. */
function noise(ctx: AudioContext): AudioBuffer {
  let buffer = noiseBuffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ctx, buffer);
  }
  return buffer;
}

/** An oscillator with a fast attack and an exponential decay, connected to `out`. */
function tone(
  { ctx, out }: Out,
  { type, from, to, peak, attack = 0.012, length, delay = 0 }: {
    type: OscillatorType;
    from: number;
    to?: number;
    peak: number;
    attack?: number;
    length: number;
    delay?: number;
  },
) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain);
  gain.connect(out);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

/** One charge step: a short triangle blip that climbs with each tap. */
export function playChargeTick(step: number, max: number) {
  const output = audioOutput();
  if (!output) return;
  const base = 230 * 1.2 ** step;
  tone(output, { type: 'triangle', from: base, to: base * 1.4, peak: step >= max ? 0.34 : 0.2, length: 0.15 });
}

/** Ignition: a sub drop under a bright bell. */
export function playIgnite() {
  const output = audioOutput();
  if (!output) return;
  tone(output, { type: 'sine', from: 150, to: 40, peak: 0.5, attack: 0.008, length: 0.6 });
  tone(output, { type: 'sine', from: 932, peak: 0.12, length: 0.7 });
}

/** The "whufff": white noise through a band-pass that sweeps down, like a gust. */
export function playWhoosh() {
  const output = audioOutput();
  if (!output) return;
  const { ctx, out } = output;
  const start = ctx.currentTime;
  const length = 0.4;
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(2100, start);
  band.frequency.exponentialRampToValueAtTime(240, start + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.45, start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  src.connect(band);
  band.connect(gain);
  gain.connect(out);
  src.start(start);
  src.stop(start + length + 0.02);
}

/** A crew member's entrance: a fifth that opens up through a low-pass. */
export function playReveal(freq: number) {
  const output = audioOutput();
  if (!output) return;
  const { ctx, out } = output;
  const start = ctx.currentTime;
  [freq, freq * 1.5].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const low = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = i === 0 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(f, start);
    low.type = 'lowpass';
    low.frequency.setValueAtTime(320, start);
    low.frequency.exponentialRampToValueAtTime(1700, start + 0.35);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.14 : 0.1, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
    osc.connect(low);
    low.connect(gain);
    gain.connect(out);
    osc.start(start);
    osc.stop(start + 1.45);
  });
}

let hum: { ctx: AudioContext; sources: AudioScheduledSourceNode[]; gain: GainNode } | null = null;

/**
 * The orbit (D-24): an engine note (filtered saw) climbing like rising RPM, a faint
 * turbo whine above it, and the hiss of tyres sliding (looped noise through a band-pass)
 * that swells with speed. All of it rises over `rise` seconds and holds.
 */
export function startOrbitHum(rise = 2.2) {
  stopOrbitHum();
  const output = audioOutput();
  if (!output) return;
  const { ctx, out } = output;
  const start = ctx.currentTime;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, start);
  bus.gain.exponentialRampToValueAtTime(1, start + 0.5);
  bus.connect(out);

  const engine = ctx.createOscillator();
  const low = ctx.createBiquadFilter();
  const engineGain = ctx.createGain();
  engine.type = 'sawtooth';
  engine.frequency.setValueAtTime(82, start);
  engine.frequency.exponentialRampToValueAtTime(230, start + rise);
  low.type = 'lowpass';
  low.frequency.setValueAtTime(240, start);
  low.frequency.exponentialRampToValueAtTime(1300, start + rise);
  engineGain.gain.value = 0.11;
  engine.connect(low);
  low.connect(engineGain);
  engineGain.connect(bus);

  const turbo = ctx.createOscillator();
  const turboGain = ctx.createGain();
  turbo.type = 'sine';
  turbo.frequency.setValueAtTime(700, start);
  turbo.frequency.exponentialRampToValueAtTime(2100, start + rise);
  turboGain.gain.setValueAtTime(0.0001, start);
  turboGain.gain.exponentialRampToValueAtTime(0.018, start + rise);
  turbo.connect(turboGain);
  turboGain.connect(bus);

  const hiss = ctx.createBufferSource();
  hiss.buffer = noise(ctx);
  hiss.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 0.8;
  band.frequency.setValueAtTime(1800, start);
  band.frequency.exponentialRampToValueAtTime(3400, start + rise);
  const hissGain = ctx.createGain();
  hissGain.gain.setValueAtTime(0.0001, start);
  hissGain.gain.exponentialRampToValueAtTime(0.07, start + rise);
  hiss.connect(band);
  band.connect(hissGain);
  hissGain.connect(bus);

  const sources = [engine, turbo, hiss];
  sources.forEach((source) => source.start(start));
  hum = { ctx, sources, gain: bus };
}

export function stopOrbitHum() {
  if (!hum) return;
  const { ctx, sources, gain } = hum;
  hum = null;
  if (ctx.state === 'closed') return;
  try {
    gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
    sources.forEach((source) => source.stop(ctx.currentTime + 0.25));
  } catch {
    // Already stopped.
  }
}

/** Three rising sines: the orbit has locked. */
export function playLockChime() {
  const output = audioOutput();
  if (!output) return;
  [587.33, 880, 1174.66].forEach((f, i) => {
    tone(output, { type: 'sine', from: f, peak: 0.13, attack: 0.02, length: 0.65, delay: i * 0.05 });
  });
}

/** The scatter: the hum cuts, the ignition hits and a gust carries the crew away. */
export function playScatter() {
  stopOrbitHum();
  playIgnite();
  playWhoosh();
}
