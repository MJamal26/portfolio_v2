/**
 * Sakuga FX: small 2D "cel animation" effects for a handful of interactions
 * (copy-email pill, primary CTAs, the project filter and FAQ, and the hero's AI-crew sequence).
 *
 * - One fixed, click-through canvas, created on first use.
 * - Each effect is a short-lived draw callback. The rAF loop runs only while an
 *   effect is alive, so the engine costs nothing at rest.
 * - Time advances "on twos" (12 drawings a second, like hand-drawn animation) and
 *   shapes are flat two-tone fills. Jitter is re-rolled per drawing ("boil").
 * - Colours follow the surface under the effect (`data-surface="light"`, else dark).
 * - Effects stay pinned to the page: they scroll away with the element that fired them.
 * - Reduced motion turns every effect off, live. "Sakuga" mode (opt-in toggle) adds
 *   the stronger impact frames and katakana sound effects; "subtle" is the default.
 *
 * The approach follows sakuga-vfx by Justin Finkelman (MIT,
 * github.com/finktheartist/sakuga-vfx). This is an independent, much smaller
 * implementation; no code or artwork is copied from it.
 */
import { MEDIA } from '@/hooks/useSafeMotion';

export type FxMode = 'subtle' | 'sakuga';

interface Palette {
  ink: string;
  shade: string;
  accent: string;
}

const PALETTES: Record<'dark' | 'light', Palette> = {
  dark: { ink: '#f4f4ed', shade: '#23332b', accent: '#c8f53b' },
  light: { ink: '#111714', shade: '#d6ded2', accent: '#1f6e52' },
};

const DRAWINGS_PER_SECOND = 12;
const MAX_DPR = 2;
const MODE_KEY = 'mj:fx-mode';
const SFX_FONT =
  '"Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", Meiryo, system-ui, sans-serif';

type Point = { x: number; y: number };
type Target = Element | Point;
type Draw = (ctx: CanvasRenderingContext2D, k: number, step: number) => void;

interface Effect {
  born: number;
  life: number;
  scrollY: number;
  draw: Draw;
}

/** Where an effect fires: centre, size, colours and the small-screen scale. */
interface Spot {
  x: number;
  y: number;
  w: number;
  h: number;
  palette: Palette;
  scale: number;
}

/* ── Mode (subtle | sakuga), persisted and observable ───────────────────── */

function readMode(): FxMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'sakuga' ? 'sakuga' : 'subtle';
  } catch {
    return 'subtle';
  }
}

let mode: FxMode = typeof window === 'undefined' ? 'subtle' : readMode();
const modeListeners = new Set<() => void>();

export const getFxMode = (): FxMode => mode;

export function setFxMode(next: FxMode) {
  if (next === mode) return;
  mode = next;
  try {
    localStorage.setItem(MODE_KEY, next);
  } catch {
    // Not persisted; the choice still applies for this visit.
  }
  modeListeners.forEach((listener) => listener());
}

export function subscribeFxMode(listener: () => void): () => void {
  modeListeners.add(listener);
  return () => {
    modeListeners.delete(listener);
  };
}

/* ── Engine ─────────────────────────────────────────────────────────────── */

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let dpr = 1;
let frameId = 0;
const effects: Effect[] = [];
let reducedQuery: MediaQueryList | null = null;

function clearAll() {
  effects.length = 0;
  if (frameId) cancelAnimationFrame(frameId);
  frameId = 0;
  if (ctx && canvas) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function isReduced(): boolean {
  if (typeof window === 'undefined') return true;
  if (!reducedQuery) {
    reducedQuery = window.matchMedia(MEDIA.reducedMotion);
    reducedQuery.addEventListener('change', (event) => {
      if (event.matches) clearAll();
    });
  }
  return reducedQuery.matches;
}

function resize() {
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  // The canvas box is the viewport minus any scrollbar, so size from clientWidth/Height.
  canvas.width = Math.round(document.documentElement.clientWidth * dpr);
  canvas.height = Math.round(document.documentElement.clientHeight * dpr);
}

function ensureContext(): CanvasRenderingContext2D | null {
  if (ctx) return ctx;
  canvas = document.createElement('canvas');
  canvas.className = 'sakuga-fx';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80;';
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize, { passive: true });
  return ctx;
}

function frame(now: number) {
  frameId = 0;
  if (!ctx || !canvas) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const scrollY = window.scrollY;

  for (let i = 0; i < effects.length; ) {
    const fx = effects[i];
    const age = Math.max(0, (now - fx.born) / 1000);
    if (age >= fx.life) {
      effects.splice(i, 1);
      continue;
    }
    const step = Math.floor(age * DRAWINGS_PER_SECOND);
    const k = Math.min(step / DRAWINGS_PER_SECOND / fx.life, 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, (fx.scrollY - scrollY) * dpr);
    ctx.save();
    fx.draw(ctx, k, step);
    ctx.restore();
    i++;
  }

  if (effects.length) frameId = requestAnimationFrame(frame);
}

function spawn(life: number, draw: Draw) {
  if (isReduced() || !ensureContext()) return;
  effects.push({ born: performance.now(), life, scrollY: window.scrollY, draw });
  if (!frameId) frameId = requestAnimationFrame(frame);
}

function paletteFor(el: Element | null): Palette {
  const surface = el?.closest('[data-surface]')?.getAttribute('data-surface');
  return PALETTES[surface === 'light' ? 'light' : 'dark'];
}

const fxScale = () => (window.innerWidth < 640 ? 0.72 : 1);

function spot(target: Target): Spot {
  if (target instanceof Element) {
    const r = target.getBoundingClientRect();
    return {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      w: r.width,
      h: r.height,
      palette: paletteFor(target),
      scale: fxScale(),
    };
  }
  return {
    ...target,
    w: 0,
    h: 0,
    palette: paletteFor(document.elementFromPoint(target.x, target.y)),
    scale: fxScale(),
  };
}

const rectOf = (target: Element | DOMRect) =>
  target instanceof Element ? target.getBoundingClientRect() : target;

/* ── Drawing helpers ────────────────────────────────────────────────────── */

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const backOut = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Small deterministic PRNG, so one drawing's jitter is stable across repaints. */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

const newSeed = () => (Math.random() * 2 ** 31) | 0;

/** Flat two-tone cel fill: a hard shade offset down-right, then the shape on top. */
function cel(c: CanvasRenderingContext2D, path: Path2D, p: Palette, offset: number, fill = p.ink) {
  c.save();
  c.translate(offset, offset);
  c.fillStyle = p.shade;
  c.fill(path);
  c.restore();
  c.fillStyle = fill;
  c.fill(path);
}

/** A thin triangle pointing along `angle`, from distance r0 (base) to r1 (tip). */
function wedge(x: number, y: number, angle: number, r0: number, r1: number, width: number) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const nx = (-sin * width) / 2;
  const ny = (cos * width) / 2;
  const bx = x + cos * r0;
  const by = y + sin * r0;
  const path = new Path2D();
  path.moveTo(bx + nx, by + ny);
  path.lineTo(x + cos * r1, y + sin * r1);
  path.lineTo(bx - nx, by - ny);
  path.closePath();
  return path;
}

/** Spiky burst around an ellipse (rx, ry), spikes reaching `depth` px further. */
function starburst(x: number, y: number, rx: number, ry: number, spikes: number, depth: number, rand: () => number) {
  const path = new Path2D();
  const points = spikes * 2;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const d = i % 2 === 0 ? depth * (0.7 + rand() * 0.6) : 0;
    const px = x + Math.cos(a) * (rx + d);
    const py = y + Math.sin(a) * (ry + d);
    if (i === 0) path.moveTo(px, py);
    else path.lineTo(px, py);
  }
  path.closePath();
  return path;
}

/** Four-point "kira" glint. */
function sparkle(x: number, y: number, r: number) {
  const t = r * 0.16;
  const path = new Path2D();
  path.moveTo(x, y - r);
  path.quadraticCurveTo(x + t, y - t, x + r, y);
  path.quadraticCurveTo(x + t, y + t, x, y + r);
  path.quadraticCurveTo(x - t, y + t, x - r, y);
  path.quadraticCurveTo(x - t, y - t, x, y - r);
  path.closePath();
  return path;
}

/** Tapered sine ribbon, drawn between `tail` and `head` (0 … 1 along its length). */
function ribbon(x: number, y: number, length: number, amp: number, phase: number, head: number, tail: number, thick: number) {
  const segments = 18;
  const top: Point[] = [];
  const bottom: Point[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = tail + ((head - tail) * i) / segments;
    const px = x + u * length;
    const py = y + Math.sin(u * Math.PI * 1.6 + phase) * amp * (1 - u * 0.4);
    const half = (thick * Math.sin((Math.PI * i) / segments)) / 2;
    top.push({ x: px, y: py - half });
    bottom.push({ x: px, y: py + half });
  }
  const path = new Path2D();
  path.moveTo(top[0].x, top[0].y);
  top.forEach((pt) => path.lineTo(pt.x, pt.y));
  bottom.reverse().forEach((pt) => path.lineTo(pt.x, pt.y));
  path.closePath();
  return path;
}

/** Katakana sound effect: pops in, holds, fades. Only in "sakuga" mode. */
function sfx(c: CanvasRenderingContext2D, text: string, x: number, y: number, k: number, p: Palette, size: number) {
  const pop = k < 0.2 ? backOut(k / 0.2) : 1;
  c.save();
  c.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
  c.translate(x, y);
  c.rotate(-0.12);
  c.scale(pop, pop);
  c.font = `900 ${size}px ${SFX_FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = size * 0.28;
  c.strokeStyle = p.shade;
  c.strokeText(text, 0, 0);
  c.fillStyle = p.ink;
  c.fillText(text, 0, 0);
  c.restore();
}

/* ── Effects ────────────────────────────────────────────────────────────── */

const DIAGONALS = [-2.55, -2.15, -0.99, -0.59, 0.59, 0.99, 2.15, 2.55];

/** Copy confirmation: a 2-drawing impact flash, diagonal rays and little cel ticks. */
function impactCopy(target: Target) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const seed = newSeed();
  const rx = s.w / 2 + 10 * s.scale;
  const ry = s.h / 2 + 10 * s.scale;

  spawn(0.5, (c, k, step) => {
    const rand = rng(seed + step);
    const p = s.palette;

    if (step === 0) {
      const burst = starburst(s.x, s.y, rx, ry, 14, 22 * s.scale, rand);
      if (loud) {
        cel(c, burst, p, 3);
      } else {
        c.strokeStyle = p.ink;
        c.lineWidth = 1.5;
        c.stroke(burst);
      }
      return;
    }
    if (step === 1) {
      c.strokeStyle = loud ? p.ink : p.accent;
      c.lineWidth = 2;
      c.stroke(starburst(s.x, s.y, rx + 6, ry + 6, 14, 26 * s.scale, rand));
    }

    const e = easeOut(k);
    DIAGONALS.forEach((angle, i) => {
      const jitter = 0.85 + rand() * 0.3;
      const ox = s.x + Math.cos(angle) * rx;
      const oy = s.y + Math.sin(angle) * ry;
      const ray = wedge(ox, oy, angle, (6 + 34 * e) * s.scale * jitter, (26 + 64 * e) * s.scale * jitter, 6 * (1 - k) * s.scale + 1);
      cel(c, ray, p, 1.5, i % 3 === 0 ? p.accent : p.ink);
    });

    // Little cel ticks at the corner; in sakuga mode the sound effect takes that spot.
    if (!loud && step <= 4) {
      const tx = s.x + s.w / 2 + 2;
      const ty = s.y - s.h / 2 - 2;
      c.strokeStyle = p.accent;
      c.lineWidth = 2.5 * s.scale;
      c.lineCap = 'round';
      [-1.25, -0.8, -0.35].forEach((angle, i) => {
        const r0 = 6 * s.scale;
        const r1 = r0 + (i === 1 ? 13 : 9) * s.scale;
        c.beginPath();
        c.moveTo(tx + Math.cos(angle) * r0, ty + Math.sin(angle) * r0);
        c.lineTo(tx + Math.cos(angle) * r1, ty + Math.sin(angle) * r1);
        c.stroke();
      });
    }

    if (loud) sfx(c, 'カシャッ!', s.x + s.w / 2 + 30 * s.scale, s.y - s.h / 2 - 20 * s.scale, k, p, 22 * s.scale);
  });
}

/** Button release after a squash: two small wedge fans thrown off opposite corners. */
function squash(target: Target) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const corners: Array<[number, number, number[]]> = [
    [s.x + s.w / 2, s.y - s.h / 2, [-1.25, -0.8, -0.35]],
    [s.x - s.w / 2, s.y + s.h / 2, [1.9, 2.35, 2.8]],
  ];

  spawn(0.34, (c, k) => {
    const e = easeOut(k);
    const p = s.palette;
    for (const [cx, cy, fan] of corners) {
      fan.forEach((angle, i) => {
        const r0 = (4 + 10 * e) * s.scale;
        const length = (i === 1 ? 26 : 18) * s.scale * (1 - k * 0.6);
        cel(c, wedge(cx, cy, angle, r0, r0 + length, 5 * (1 - k) * s.scale + 1), p, 1.5, i === 1 ? p.accent : p.ink);
      });
    }
    if (loud) sfx(c, 'ドン!', s.x + s.w / 2 + 24 * s.scale, s.y - s.h / 2 - 16 * s.scale, k, p, 20 * s.scale);
  });
}

/**
 * Flash-step: afterimages dash from one rect to another, the arrival skids to a
 * stop in a puff of brake dust and locks with a glint. For segmented controls.
 */
function flashStep(from: Element | DOMRect, to: Element | DOMRect) {
  const a = rectOf(from);
  const b = rectOf(to);
  const palette = paletteFor(
    to instanceof Element ? to : document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2),
  );
  const scale = fxScale();
  const loud = mode === 'sakuga';
  const seed = newSeed();
  const dir = Math.sign(b.x + b.width / 2 - (a.x + a.width / 2)) || 1;

  spawn(0.55, (c, k, step) => {
    const rand = rng(seed + step);
    const p = palette;

    [0.25, 0.5, 0.75].forEach((t, i) => {
      const appear = i * 0.06;
      if (k < appear || k > appear + 0.28) return;
      const h = lerp(a.height, b.height, t);
      c.globalAlpha = 0.18 + 0.12 * i;
      c.fillStyle = p.accent;
      c.beginPath();
      c.roundRect(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.width, b.width, t), h, h / 2);
      c.fill();
    });
    c.globalAlpha = 1;

    if (k > 0.2) {
      const kd = (k - 0.2) / 0.8;
      const e = easeOut(kd);
      const edgeX = dir > 0 ? b.x : b.x + b.width;
      const baseY = b.y + b.height;
      c.globalAlpha = 1 - kd;
      for (let i = 0; i < 5; i++) {
        const r = (2 + 5 * e) * scale * (0.7 + rand() * 0.6) * (1 - kd * 0.5);
        const puff = new Path2D();
        puff.arc(edgeX - dir * (4 + e * (10 + i * 7)) * scale, baseY - (2 + e * (4 + i * 2.5)) * scale, r, 0, Math.PI * 2);
        cel(c, puff, p, 1.2);
      }
      c.globalAlpha = 1;
    }

    if (k > 0.3) {
      const r = 7 * scale * Math.sin(((k - 0.3) / 0.7) * Math.PI) ** 0.6;
      if (r > 0.5) cel(c, sparkle(b.x + b.width - 2, b.y + 2, r), p, 1, p.accent);
    }

    if (loud) sfx(c, 'シュンッ!', b.x + b.width / 2, b.y - 16 * scale, k, p, 18 * scale);
  });
}

/** Cape-whip: two curling wind ribbons sweep across the target, then retract. */
function capeWhip(target: Target) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const x0 = s.x - s.w / 2 + 12 * s.scale;
  const length = Math.min(Math.max(s.w * 0.6, 120), 260) * s.scale;

  spawn(0.5, (c, k, step) => {
    const head = easeOut(Math.min(k / 0.55, 1));
    const tail = k < 0.45 ? 0 : easeOut((k - 0.45) / 0.55);
    if (head - tail < 0.02) return;
    const p = s.palette;
    cel(c, ribbon(x0, s.y - 6 * s.scale, length, 9 * s.scale, step * 0.35, head, tail, 7 * s.scale), p, 1.5);
    cel(c, ribbon(x0, s.y + 6 * s.scale, length, 9 * s.scale, 1.3 + step * 0.35, head, tail, 6 * s.scale), p, 1.5, p.accent);
    if (loud) sfx(c, 'バサッ!', x0 + length * head, s.y - 24 * s.scale, k, p, 18 * s.scale);
  });
}

/** A small pair of glints at the target's top-right corner. */
function kira(target: Target) {
  const s = spot(target);
  const x = s.w ? s.x + s.w / 2 - 4 : s.x;
  const y = s.h ? s.y - s.h / 2 + 4 : s.y;

  spawn(0.6, (c, k) => {
    const r = 9 * s.scale * Math.sin(k * Math.PI) ** 0.6;
    if (r < 0.5) return;
    cel(c, sparkle(x, y, r), s.palette, 1, s.palette.accent);
    cel(c, sparkle(x - 12 * s.scale, y + 9 * s.scale, r * 0.45), s.palette, 1, s.palette.accent);
  });
}

/**
 * Boot spark for the page loader: a ring of cel wedges flies off the target's outline,
 * with glints on two corners. Sakuga mode adds the "起動!" (start-up) sound effect.
 */
function bootSpark(target: Target) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const seed = newSeed();
  const rx = s.w / 2 + 12 * s.scale;
  const ry = s.h / 2 + 12 * s.scale;
  const RAYS = 10;

  spawn(0.55, (c, k, step) => {
    const rand = rng(seed + step);
    const p = s.palette;
    const e = easeOut(k);

    for (let i = 0; i < RAYS; i++) {
      const angle = (i / RAYS) * Math.PI * 2 + 0.31;
      const jitter = 0.8 + rand() * 0.4;
      const ox = s.x + Math.cos(angle) * rx;
      const oy = s.y + Math.sin(angle) * ry;
      const r0 = (4 + 30 * e) * s.scale * jitter;
      const r1 = (20 + 58 * e) * s.scale * jitter;
      cel(c, wedge(ox, oy, angle, r0, r1, 7 * (1 - k) * s.scale + 1), p, 1.5, i % 2 === 0 ? p.accent : p.ink);
    }

    const glint = 11 * s.scale * Math.sin(k * Math.PI) ** 0.6;
    if (glint > 0.5) {
      cel(c, sparkle(s.x + s.w / 2, s.y - s.h / 2, glint), p, 1, p.accent);
      cel(c, sparkle(s.x - s.w / 2, s.y + s.h / 2, glint * 0.6), p, 1, p.accent);
    }

    if (loud) sfx(c, '起動!', s.x + s.w / 2 + 26 * s.scale, s.y - s.h / 2 - 22 * s.scale, k, p, 24 * s.scale);
  });
}

/* ── AI-crew sequence (D-23) ────────────────────────────────────────────── */

/**
 * Charge step on the hero's thunder button: a ring of wedges that grows with `level`,
 * and a glint. The last step throws a fuller ring; sakuga mode adds "バチッ!".
 */
function charge(target: Target, level: number, max: number) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const seed = newSeed();
  const full = level >= max;
  const rays = 6 + level * 2;
  const reach = (14 + level * 5) * s.scale;
  const r = Math.max(s.w, s.h) / 2 + 4 * s.scale;

  spawn(full ? 0.5 : 0.36, (c, k, step) => {
    const rand = rng(seed + step);
    const p = s.palette;
    const e = easeOut(k);
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2 + level * 0.37;
      const jitter = 0.75 + rand() * 0.5;
      const r0 = r + 4 * e * s.scale;
      const r1 = r0 + reach * jitter * (0.45 + 0.55 * e);
      cel(c, wedge(s.x, s.y, angle, r0, r1, 5 * (1 - k) * s.scale + 1), p, 1.2, i % 2 === 0 ? p.accent : p.ink);
    }
    const glint = (full ? 12 : 7) * s.scale * Math.sin(k * Math.PI) ** 0.6;
    if (glint > 0.5) cel(c, sparkle(s.x + r * 0.8, s.y - r * 0.8, glint), p, 1, p.accent);
    if (loud && full) sfx(c, 'バチッ!', s.x - r - 20 * s.scale, s.y - r - 8 * s.scale, k, p, 20 * s.scale);
  });
}

/** Ignition: a big two-drawing impact frame, then long cel rays thrown to the edges. */
function ignite(target: Target) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const seed = newSeed();
  const radius = Math.min(window.innerWidth, window.innerHeight) * 0.16;
  const RAYS = 18;

  spawn(0.7, (c, k, step) => {
    const rand = rng(seed + step);
    const p = s.palette;
    if (step === 0) {
      cel(c, starburst(s.x, s.y, radius, radius * 0.8, 20, radius * 0.55, rand), p, 4, p.accent);
      return;
    }
    if (step === 1) {
      c.strokeStyle = p.ink;
      c.lineWidth = 2.5;
      c.stroke(starburst(s.x, s.y, radius * 1.15, radius * 0.95, 20, radius * 0.6, rand));
    }
    const e = easeOut(k);
    for (let i = 0; i < RAYS; i++) {
      const angle = (i / RAYS) * Math.PI * 2 + 0.17;
      const jitter = 0.7 + rand() * 0.6;
      const r0 = radius * (0.5 + 1.6 * e) * jitter;
      const r1 = r0 + radius * (0.9 + 0.8 * e) * jitter;
      cel(c, wedge(s.x, s.y, angle, r0, r1, 10 * (1 - k) * s.scale + 1), p, 2, i % 3 === 0 ? p.accent : p.ink);
    }
    if (loud) sfx(c, 'ドンッ!', s.x + radius * 0.9, s.y - radius * 0.9, k, p, 34 * s.scale);
  });
}

/**
 * The "whufff": a crew member is blown away, to the right (`dir` 1) or left (-1). Cel
 * puffs drift and swell behind it while three speed lines streak past; sakuga mode
 * adds "ヒュッ!".
 */
function whoosh(target: Target, dir: 1 | -1 = 1) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const seed = newSeed();
  const size = Math.max(s.w, 72) * s.scale;
  const puffs = Array.from({ length: 7 }, (_, i) => {
    const rand = rng(seed + i);
    return { dx: (rand() - 0.6) * size * 0.7, dy: (rand() - 0.5) * size * 0.6, r: 0.14 + rand() * 0.14, drift: 0.6 + rand() * 0.9 };
  });

  spawn(0.55, (c, k) => {
    const p = s.palette;
    const e = easeOut(k);
    c.globalAlpha = 1 - k * 0.85;
    for (const puff of puffs) {
      const path = new Path2D();
      path.arc(s.x + dir * (puff.dx + e * size * puff.drift), s.y + puff.dy, size * puff.r * (0.6 + e * 0.9), 0, Math.PI * 2);
      cel(c, path, p, 2);
    }
    c.globalAlpha = 1;
    [-0.32, 0, 0.3].forEach((offset, i) => {
      const head = easeOut(Math.min(k / 0.5, 1));
      const tail = k < 0.35 ? 0 : easeOut((k - 0.35) / 0.65);
      if (head - tail < 0.02) return;
      const length = size * 2.6;
      const y = s.y + offset * size;
      // Along the travel direction: from just behind the target, `tail` … `head` of the way.
      const a = s.x + dir * (-size * 0.9 + length * tail);
      const b = s.x + dir * (-size * 0.9 + length * head);
      const band = new Path2D();
      band.rect(Math.min(a, b), y - (i === 1 ? 2.5 : 1.5), Math.abs(b - a), i === 1 ? 5 : 3);
      c.fillStyle = i === 1 ? p.accent : p.ink;
      c.fill(band);
    });
    if (loud) sfx(c, 'ヒュッ!', s.x + dir * size * 0.9, s.y - size * 0.75, k, p, 24 * s.scale);
  });
}

/** The scatter: two shock rings race out, with a wide fan of rays and drifting puffs. */
function shockwave(target: Target) {
  const s = spot(target);
  const loud = mode === 'sakuga';
  const seed = newSeed();
  const far = Math.hypot(window.innerWidth, window.innerHeight) * 0.6;
  const RAYS = 24;

  spawn(0.85, (c, k, step) => {
    const rand = rng(seed + step);
    const p = s.palette;
    const e = easeOut(k);
    if (step === 0) {
      cel(c, starburst(s.x, s.y, 70 * s.scale, 70 * s.scale, 16, 46 * s.scale, rand), p, 4, p.accent);
    }
    [0, 0.14].forEach((lag, i) => {
      const t = Math.max(0, (k - lag) / (1 - lag));
      if (t <= 0 || t >= 1) return;
      c.globalAlpha = 1 - t;
      c.strokeStyle = i === 0 ? p.accent : p.ink;
      c.lineWidth = (i === 0 ? 8 : 4) * (1 - t) + 1;
      c.beginPath();
      c.arc(s.x, s.y, 40 * s.scale + far * easeOut(t), 0, Math.PI * 2);
      c.stroke();
    });
    c.globalAlpha = 1;
    for (let i = 0; i < RAYS; i++) {
      const angle = (i / RAYS) * Math.PI * 2 + 0.09;
      const jitter = 0.65 + rand() * 0.7;
      const r0 = (60 + far * 0.55 * e) * jitter * s.scale;
      const r1 = r0 + (50 + 90 * (1 - k)) * jitter * s.scale;
      cel(c, wedge(s.x, s.y, angle, r0, r1, 9 * (1 - k) * s.scale + 1), p, 2, i % 3 === 0 ? p.accent : p.ink);
    }
    if (loud) sfx(c, 'バーン!', s.x, s.y - 110 * s.scale, k, p, 40 * s.scale);
  });
}

export const sakuga = { impactCopy, squash, flashStep, capeWhip, kira, bootSpark, charge, ignite, whoosh, shockwave };

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    clearAll();
    window.removeEventListener('resize', resize);
    canvas?.remove();
  });
}
