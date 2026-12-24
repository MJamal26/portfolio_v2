/**
 * The hero canvas engine: one WebGL2 context, five small programs (see heroShaders.ts).
 *
 * - Shaders compile in the background where the browser supports
 *   KHR_parallel_shader_compile, so linking never blocks the main thread.
 * - The fluid runs at ~1/10 of the canvas size in half-float textures; without
 *   half-float render targets it falls back to RGBA8 with no pressure solve.
 * - The simulation sleeps a few seconds after the last input; only the slow terrain
 *   lines keep drawing, at 30 fps. Full frame rate only right after input.
 * - Nothing runs while the canvas is offscreen or the tab is hidden.
 * - Any failure (no WebGL2, a software renderer, a shader error, a lost context) calls
 *   `onLost`, and the page keeps the plain <img> and the SVG contours.
 * - The alternate portrait (the "alter ego" the wake and the sweep reveal) loads only
 *   once the canvas is drawing, at idle, at the width the slot needs. Until it has
 *   decoded, or if it fails, the reveal shows a blueprint of the main portrait instead.
 */
import { gsap } from '@/lib/gsap';
import { subscribePointer } from '@/lib/pointer';
import { onIntroDone, onIntroReplay } from '@/lib/intro';
import { whenIdle } from '@/lib/idle';
import { ADVECT, COMPOSITE, DIVERGENCE, GRADIENT, JACOBI, VERTEX } from './heroShaders';

export interface HeroEngine {
  /** Draw the portrait in the canvas (the <img> underneath can then fade out). */
  setPortrait(on: boolean): void;
  /** Sweep the alternate portrait up the figure (or back down). */
  setAlter(on: boolean): void;
  setHalftone(on: boolean): void;
  dispose(): void;
}

export interface HeroEngineOptions {
  canvas: HTMLCanvasElement;
  /** The hero <img>; its decoded pixels become the portrait texture. */
  portrait: HTMLImageElement;
  /** The element the portrait is laid out in; the canvas draws it at the same place. */
  slot: HTMLElement;
  /** Touch-first device: smaller buffers, 30 fps, tap ripples. */
  coarse: boolean;
  onReady: () => void;
  onLost: () => void;
}

const TUNING = {
  /** Seconds for a full alter-ego sweep (D-31); a reversal mid-way takes the rest of it. */
  sweepSeconds: 2,
  simScale: { fine: 0.12, coarse: 0.1 },
  minSimSide: 40,
  /** Drawing-buffer pixel budget and DPR cap. */
  pixelBudget: { fine: 2_600_000, coarse: 650_000 },
  dprCap: { fine: 1.5, coarse: 1.25 },
  /** Per 1/60 s. */
  velocityDecay: 0.96,
  wakeDecay: 0.965,
  jacobiIterations: 4,
  pressureKeep: 0.8,
  forceGain: 1,
  maxForce: 1.4,
  radius: 0.05,
  /** Stop simulating this long after the last splat. */
  restAfterMs: 4000,
  /** Start the idle sweep this long after the last real input. */
  idleSweepAfterMs: 2200,
  /** Full frame rate this long after input. */
  boostMs: 1000,
} as const;

/** Widths of public/hero/hero-alt-*.webp: the same 1365×2048 framing as the main portrait. */
const ALT_WIDTHS = [360, 480, 600, 720, 960, 1365] as const;
const altSource = (width: number) => `/hero/hero-alt-${width}.webp`;

type Point = { x: number; y: number };
type Vec2 = [number, number];

interface Splat {
  from: Vec2;
  to: Vec2;
  force: Vec2;
  burst: number;
  radius: number;
  amount: number;
}

interface Program {
  program: WebGLProgram;
  uniforms: Map<string, WebGLUniformLocation>;
}

interface Target {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
}

interface Sim {
  w: number;
  h: number;
  packed: boolean;
  state: [Target, Target];
  divergence: Target | null;
  pressure: [Target, Target] | null;
}

const SOURCES = { advect: ADVECT, divergence: DIVERGENCE, jacobi: JACOBI, gradient: GRADIENT, composite: COMPOSITE };
type ProgramName = keyof typeof SOURCES;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createHeroEngine(options: HeroEngineOptions): HeroEngine | null {
  const { canvas, portrait, slot, coarse, onReady, onLost } = options;
  const context = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    // No software rendering: there it would cost more than it is worth.
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) return null;
  const gl: WebGL2RenderingContext = context;

  const kind = coarse ? 'coarse' : 'fine';
  const canRenderHalfFloat = Boolean(
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'),
  );
  const parallel = gl.getExtension('KHR_parallel_shader_compile');

  /* ── Programs ─────────────────────────────────────────────────────────── */

  const shaders: WebGLShader[] = [];
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('createShader failed');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    shaders.push(shader);
    return shader;
  };

  const linking: Array<{ name: ProgramName; program: WebGLProgram; fragment: WebGLShader }> = [];
  try {
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    for (const name of Object.keys(SOURCES) as ProgramName[]) {
      const fragment = compile(gl.FRAGMENT_SHADER, SOURCES[name]);
      const program = gl.createProgram();
      if (!program) throw new Error('createProgram failed');
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.bindAttribLocation(program, 0, 'aPosition');
      gl.linkProgram(program);
      linking.push({ name, program, fragment });
    }
  } catch {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  let programs: Record<ProgramName, Program> | null = null;

  /** 'pending' while the driver is still compiling (parallel compile only). */
  function finishPrograms(): 'pending' | 'ok' | 'failed' {
    if (parallel && !linking.every(({ program }) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))) {
      return 'pending';
    }
    for (const { name, program, fragment } of linking) {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        if (import.meta.env.DEV) {
          console.warn(`[hero] ${name} failed`, gl.getShaderInfoLog(fragment), gl.getProgramInfoLog(program));
        }
        return 'failed';
      }
    }
    const ready = {} as Record<ProgramName, Program>;
    for (const { name, program } of linking) {
      const uniforms = new Map<string, WebGLUniformLocation>();
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        const location = info && gl.getUniformLocation(program, info.name);
        if (info && location) uniforms.set(info.name, location);
      }
      ready[name] = { program, uniforms };
    }
    programs = ready;
    return 'ok';
  }

  let current: Program | null = null;
  const activate = (p: Program) => {
    current = p;
    gl.useProgram(p.program);
  };
  const loc = (name: string) => current?.uniforms.get(name) ?? null;
  const set1f = (name: string, x: number) => gl.uniform1f(loc(name), x);
  const set1i = (name: string, x: number) => gl.uniform1i(loc(name), x);
  const set2f = (name: string, x: number, y: number) => gl.uniform2f(loc(name), x, y);
  const set4f = (name: string, v: readonly number[]) => gl.uniform4f(loc(name), v[0], v[1], v[2], v[3]);
  const bindTexture = (unit: number, texture: WebGLTexture, uniform: string) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    set1i(uniform, unit);
  };

  /* ── Geometry: one triangle that covers the viewport ──────────────────── */

  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /* ── Simulation targets ───────────────────────────────────────────────── */

  function createTarget(w: number, h: number, packed: boolean, linear: boolean): Target | null {
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    if (!texture || !framebuffer) return null;
    const filter = linear ? gl.LINEAR : gl.NEAREST;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (packed) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
      return null;
    }
    // Packed velocity 0 is stored as 0.5.
    gl.clearColor(packed ? 0.5 : 0, packed ? 0.5 : 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, framebuffer };
  }

  const deleteTarget = (t: Target | null) => {
    if (!t) return;
    gl.deleteTexture(t.texture);
    gl.deleteFramebuffer(t.framebuffer);
  };

  let packed = !canRenderHalfFloat;
  let sim: Sim | null = null;

  function disposeSim() {
    if (!sim) return;
    sim.state.forEach(deleteTarget);
    deleteTarget(sim.divergence);
    sim.pressure?.forEach(deleteTarget);
    sim = null;
  }

  function buildSim(w: number, h: number): boolean {
    disposeSim();
    let a = createTarget(w, h, packed, true);
    let b = createTarget(w, h, packed, true);
    if (!packed && (!a || !b)) {
      deleteTarget(a);
      deleteTarget(b);
      packed = true;
      a = createTarget(w, h, true, true);
      b = createTarget(w, h, true, true);
    }
    if (!a || !b) return false;

    let divergence: Target | null = null;
    let pressure: [Target, Target] | null = null;
    if (!packed) {
      const d = createTarget(w, h, false, false);
      const p0 = createTarget(w, h, false, false);
      const p1 = createTarget(w, h, false, false);
      if (d && p0 && p1) {
        divergence = d;
        pressure = [p0, p1];
      } else {
        [d, p0, p1].forEach(deleteTarget);
      }
    }
    sim = { w, h, packed, state: [a, b], divergence, pressure };
    return true;
  }

  /* ── Portrait texture ─────────────────────────────────────────────────── */

  // Straight (not premultiplied) alpha, mipmapped, clamped: the shader blends the two
  // portraits itself, in premultiplied space.
  const uploadImage = (texture: WebGLTexture, image: HTMLImageElement) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  const portraitTexture = gl.createTexture();
  let portraitTexel: Vec2 = [1, 1];
  let portraitReady = false;
  let disposed = false;

  portrait
    .decode()
    .then(() => {
      if (disposed || !portraitTexture || gl.isContextLost()) return;
      uploadImage(portraitTexture, portrait);
      portraitTexel = [1 / portrait.naturalWidth, 1 / portrait.naturalHeight];
      portraitReady = true;
    })
    .catch(() => fail());

  // The alternate portrait starts as one transparent pixel, so its sampler is always complete.
  const altTexture = gl.createTexture();
  if (altTexture) {
    gl.bindTexture(gl.TEXTURE_2D, altTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  /* ── Size ─────────────────────────────────────────────────────────────── */

  let width = 1;
  let height = 1;
  let dpr = 1;

  function resize() {
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    if (!cssW || !cssH) return;
    dpr = Math.min(window.devicePixelRatio || 1, TUNING.dprCap[kind], Math.sqrt(TUNING.pixelBudget[kind] / (cssW * cssH)));
    width = Math.max(1, Math.round(cssW * dpr));
    height = Math.max(1, Math.round(cssH * dpr));
    canvas.width = width;
    canvas.height = height;

    let sw = Math.round(cssW * TUNING.simScale[kind]);
    let sh = Math.round(cssH * TUNING.simScale[kind]);
    const shortSide = Math.min(sw, sh);
    if (shortSide < TUNING.minSimSide) {
      const k = TUNING.minSimSide / Math.max(shortSide, 1);
      sw = Math.round(sw * k);
      sh = Math.round(sh * k);
    }
    if ((!sim || sim.w !== sw || sim.h !== sh) && !buildSim(sw, sh)) fail();
  }

  /* ── Input ────────────────────────────────────────────────────────────── */

  let canvasRect = canvas.getBoundingClientRect();
  let portraitRect = [0, 0, 1, 1];

  function measure() {
    canvasRect = canvas.getBoundingClientRect();
    const s = slot.getBoundingClientRect();
    portraitRect = [
      (s.left - canvasRect.left) / canvasRect.width,
      (canvasRect.bottom - s.bottom) / canvasRect.height,
      s.width / canvasRect.width,
      s.height / canvasRect.height,
    ];
  }

  const toUv = (x: number, y: number): Point => ({
    x: (x - canvasRect.left) / canvasRect.width,
    y: (canvasRect.bottom - y) / canvasRect.height,
  });
  const within = (p: Point) => p.x > -0.02 && p.x < 1.02 && p.y > -0.02 && p.y < 1.02;
  const atPortrait = (x: number, y: number): Point => ({
    x: portraitRect[0] + portraitRect[2] * x,
    y: portraitRect[1] + portraitRect[3] * y,
  });

  let pointer: Point | null = null; // viewport px of the latest mouse position
  let lastPointerUv: Point | null = null;
  let lastInputAt = -Infinity;
  let lastSplatAt = -Infinity;
  let boostUntil = 0;
  const taps: Point[] = [];

  const offPointer = subscribePointer(({ x, y }) => {
    pointer = { x, y };
    lastInputAt = performance.now();
  });

  // Taps ripple the surface. Passive, so scrolling is never held up.
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return;
    taps.push({ x: event.clientX, y: event.clientY });
    lastInputAt = performance.now();
  };
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  /** A splat along the segment a → b, with force from its speed. */
  function stroke(a: Point, b: Point, dt: number, strength: number, radius: number): Splat | null {
    const aspect = width / height;
    const dx = (b.x - a.x) * aspect;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1e-4) return null;
    const gain = (TUNING.forceGain * strength) / Math.max(dt, 1 / 120);
    let fx = dx * gain;
    let fy = dy * gain;
    const magnitude = Math.hypot(fx, fy);
    if (magnitude > TUNING.maxForce) {
      fx *= TUNING.maxForce / magnitude;
      fy *= TUNING.maxForce / magnitude;
    }
    return {
      from: [a.x, a.y],
      to: [b.x, b.y],
      force: [fx, fy],
      burst: 0,
      radius,
      amount: Math.min(1, distance * 30) * strength,
    };
  }

  /* Autonomous strokes: one diagonal brushstroke after the hand-off, and a slow
     sweep over the figure while nobody is moving the pointer. */
  let brush: { start: number; duration: number } | null = null;
  let sweepTime = 0;
  let virtualPrev: Point | null = null;

  function nextSplat(now: number, dt: number): Splat | null {
    while (taps.length) {
      const tap = taps.shift() as Point;
      const p = toUv(tap.x, tap.y);
      if (within(p)) return { from: [p.x, p.y], to: [p.x, p.y], force: [0, 0], burst: 1.4, radius: 0.09, amount: 0.9 };
    }

    if (pointer) {
      const p = toUv(pointer.x, pointer.y);
      const prev = lastPointerUv;
      lastPointerUv = within(p) ? p : null;
      if (prev && lastPointerUv) {
        const s = stroke(prev, lastPointerUv, dt, 1, TUNING.radius);
        if (s) return s;
      }
    }

    if (brush) {
      const k = (now - brush.start) / brush.duration;
      if (k >= 1) {
        brush = null;
        virtualPrev = null;
      } else if (k >= 0) {
        const e = easeInOutCubic(k);
        const p = atPortrait(0.08 + 0.84 * e, 0.9 - 0.75 * e + Math.sin(e * Math.PI) * 0.08);
        const s = virtualPrev ? stroke(virtualPrev, p, dt, 1, 0.065) : null;
        virtualPrev = p;
        return s;
      }
      return null;
    }

    if (now - lastInputAt > TUNING.idleSweepAfterMs) {
      sweepTime += dt;
      const t = sweepTime * 0.45;
      const p = atPortrait(0.5 + 0.34 * Math.sin(t * 0.9), 0.55 + 0.3 * Math.sin(t * 1.4 + 1.1));
      const s = virtualPrev ? stroke(virtualPrev, p, dt, 0.5, 0.04) : null;
      virtualPrev = p;
      return s;
    }
    virtualPrev = null;
    return null;
  }

  /* ── Passes ───────────────────────────────────────────────────────────── */

  function drawTo(target: Target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function simulate(p: Record<ProgramName, Program>, s: Sim, dt: number, splat: Splat | null) {
    gl.viewport(0, 0, s.w, s.h);
    const texelX = 1 / s.w;
    const texelY = 1 / s.h;

    activate(p.advect);
    bindTexture(0, s.state[0].texture, 'uState');
    set1i('uPacked', s.packed ? 1 : 0);
    set1f('uAspect', s.w / s.h);
    set1f('uDt', dt);
    set1f('uVelDecay', TUNING.velocityDecay ** (dt * 60));
    set1f('uWakeDecay', TUNING.wakeDecay ** (dt * 60));
    if (splat) {
      set2f('uFrom', splat.from[0], splat.from[1]);
      set2f('uTo', splat.to[0], splat.to[1]);
      set2f('uForce', splat.force[0], splat.force[1]);
      set1f('uBurst', splat.burst);
      set1f('uRadius', splat.radius);
      set1f('uAmount', splat.amount);
    } else {
      set1f('uAmount', 0);
    }
    drawTo(s.state[1]);
    s.state.reverse();

    if (!s.divergence || !s.pressure) return;

    activate(p.divergence);
    bindTexture(0, s.state[0].texture, 'uState');
    set2f('uTexel', texelX, texelY);
    drawTo(s.divergence);

    activate(p.jacobi);
    bindTexture(1, s.divergence.texture, 'uDivergence');
    set2f('uTexel', texelX, texelY);
    for (let i = 0; i < TUNING.jacobiIterations; i++) {
      bindTexture(0, s.pressure[0].texture, 'uPressure');
      set1f('uKeep', i === 0 ? TUNING.pressureKeep : 1);
      drawTo(s.pressure[1]);
      s.pressure.reverse();
    }

    activate(p.gradient);
    bindTexture(0, s.state[0].texture, 'uState');
    bindTexture(1, s.pressure[0].texture, 'uPressure');
    set2f('uTexel', texelX, texelY);
    drawTo(s.state[1]);
    s.state.reverse();
  }

  const u = { reveal: 0, portraitMix: 0, wave: 0, halftone: 0, hasAlt: 0 };
  let time = 0;

  let altRequested = false;
  let cancelAltIdle = () => {};

  /** Fetch the alternate portrait at the width the slot needs and upload it. Errors keep the blueprint. */
  function loadAlt() {
    if (altRequested || !altTexture) return;
    const texture = altTexture;
    altRequested = true;
    cancelAltIdle = whenIdle(() => {
      const need = slot.getBoundingClientRect().width * dpr;
      const width = ALT_WIDTHS.find((w) => w >= need) ?? ALT_WIDTHS[ALT_WIDTHS.length - 1];
      const image = new Image();
      image.decoding = 'async';
      image.setAttribute('fetchpriority', 'low');
      image.src = altSource(width);
      image
        .decode()
        .then(() => {
          if (disposed || gl.isContextLost()) return;
          uploadImage(texture, image);
          // Crossfade, in case the blueprint is showing right now.
          gsap.to(u, { hasAlt: 1, duration: 0.4, ease: 'power1.out' });
          boostUntil = performance.now() + 500;
        })
        .catch(() => {});
    });
  }

  function composite(p: Record<ProgramName, Program>, s: Sim) {
    if (!portraitTexture) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    activate(p.composite);
    bindTexture(0, s.state[0].texture, 'uState');
    bindTexture(1, portraitTexture, 'uPortrait');
    if (altTexture) bindTexture(2, altTexture, 'uPortraitAlt');
    set2f('uResolution', width, height);
    set1f('uDpr', dpr);
    set1f('uTime', time);
    set1f('uReveal', u.reveal);
    set4f('uRect', portraitRect);
    set2f('uPortraitTexel', portraitTexel[0], portraitTexel[1]);
    set1f('uPortraitMix', u.portraitMix);
    set1f('uWave', u.wave);
    set1f('uHalftone', u.halftone);
    set1f('uHasAlt', u.hasAlt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ── Loop ─────────────────────────────────────────────────────────────── */

  let raf = 0;
  let last = 0;
  let linked = false;
  let ready = false;
  let failed = false;
  let inView = true;

  const revealTerrain = () => {
    gsap.killTweensOf(u, 'reveal');
    gsap.fromTo(u, { reveal: 0 }, { reveal: 1, duration: 1.8, ease: 'power2.out' });
    boostUntil = performance.now() + 1800;
  };

  function frame(now: number) {
    raf = requestAnimationFrame(frame);

    if (!linked) {
      const status = finishPrograms();
      if (status === 'failed') return fail();
      if (status === 'pending') return;
      linked = true;
    }
    if (!programs || !sim || !portraitReady) return;

    const busy = now - lastInputAt < TUNING.boostMs || now < boostUntil || brush !== null;
    const interval = busy && !coarse ? 0 : 1000 / 30;
    if (last && now - last < interval - 2) return;
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
    last = now;
    time += dt;

    measure();
    const splat = nextSplat(now, dt);
    if (splat) lastSplatAt = now;
    if (splat || now - lastSplatAt < TUNING.restAfterMs) simulate(programs, sim, dt, splat);
    composite(programs, sim);

    if (!ready) {
      ready = true;
      revealTerrain();
      onReady();
      loadAlt();
    }
  }

  function updateRunning() {
    const shouldRun = inView && !document.hidden && !disposed && !failed;
    if (shouldRun && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!shouldRun && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function fail() {
    if (failed || disposed) return;
    failed = true;
    updateRunning();
    onLost();
  }

  const onContextLost = (event: Event) => {
    event.preventDefault();
    fail();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  const intersection = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateRunning();
  });
  intersection.observe(canvas);
  document.addEventListener('visibilitychange', updateRunning);
  updateRunning();

  // Replay: hide the terrain while the loader covers the page, open it again after.
  let cancelReveal = () => {};
  const offReplay = onIntroReplay(() => {
    gsap.killTweensOf(u, 'reveal');
    u.reveal = 0;
    cancelReveal();
    cancelReveal = onIntroDone(revealTerrain);
  });

  return {
    setPortrait(on) {
      gsap.to(u, { portraitMix: on ? 1 : 0, duration: 0.45, ease: 'power1.out', overwrite: 'auto' });
      if (on) brush = { start: performance.now() + 350, duration: 900 };
      boostUntil = performance.now() + 1400;
    },
    setAlter(on) {
      // sine.inOut has no steep middle: expo.inOut crossed the face in about 0.2 s.
      const duration = Math.max(0.35, TUNING.sweepSeconds * Math.abs((on ? 1 : 0) - u.wave));
      gsap.to(u, { wave: on ? 1 : 0, duration, ease: 'sine.inOut', overwrite: 'auto' });
      // Full frame rate for the whole sweep, never the idle 30 fps.
      boostUntil = Math.max(boostUntil, performance.now() + duration * 1000 + 250);
    },
    setHalftone(on) {
      u.halftone = on ? 1 : 0;
    },
    dispose() {
      disposed = true;
      updateRunning();
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', updateRunning);
      window.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      offPointer();
      offReplay();
      cancelReveal();
      cancelAltIdle();
      gsap.killTweensOf(u);
      if (!gl.isContextLost()) {
        disposeSim();
        linking.forEach(({ program }) => gl.deleteProgram(program));
        shaders.forEach((shader) => gl.deleteShader(shader));
        gl.deleteTexture(portraitTexture);
        gl.deleteTexture(altTexture);
        gl.deleteBuffer(buffer);
        gl.deleteVertexArray(vao);
        // Free the context only once the canvas has really left the page: React (StrictMode
        // in development) may set a new engine up on this same canvas straight away.
        setTimeout(() => {
          if (!canvas.isConnected && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
        }, 0);
      }
    },
  };
}
