/**
 * Tyre smoke for the crew's orbit (D-24): a 2D canvas behind the drifting emblems.
 *
 * - Puffs are two pre-rendered radial sprites (a lit one over a grey-green shade), so
 *   each frame is only drawImage calls. They drift back along the track, get flung
 *   outward, swell and curl as they fade.
 * - Each emblem leaves a faint fading skid line; at top speed it throws lime sparks.
 * - `blast()` pushes everything outward for the scatter.
 * - Particle count is capped, lower on small screens.
 */

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  grow: number;
  curl: number;
  age: number;
  life: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

type Point = { x: number; y: number };

const TRACK_POINTS = 24;

function sprite(core: string, mid: string): HTMLCanvasElement {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, core);
    gradient.addColorStop(0.45, mid);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return canvas;
}

export interface CrewSmoke {
  /** Emit from an emblem at `p` travelling along `tangent` (unit), `k` = speed 0…1. */
  emit(i: number, p: Point, tangent: Point, outward: Point, k: number, dt: number): void;
  blast(centre: Point, radius: number): void;
  step(dt: number): void;
  clear(): void;
  dispose(): void;
}

export function createCrewSmoke(canvas: HTMLCanvasElement): CrewSmoke | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const small = window.innerWidth < 640;
  const maxPuffs = small ? 220 : 420;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const lit = sprite('rgba(244,246,238,0.95)', 'rgba(226,232,222,0.42)');
  const shade = sprite('rgba(140,158,146,0.8)', 'rgba(110,128,118,0.3)');
  const puffs: Puff[] = [];
  const sparks: Spark[] = [];
  const tracks: Point[][] = [];
  let carry = 0;

  // Sized from the canvas box (the stage), which leaves out any scrollbar.
  const resize = () => {
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const puff = (p: Puff) => {
    if (puffs.length >= maxPuffs) puffs.shift();
    puffs.push(p);
  };

  return {
    emit(i, p, tangent, outward, k, dt) {
      const track = (tracks[i] ??= []);
      track.push({ x: p.x, y: p.y });
      if (track.length > TRACK_POINTS) track.shift();

      carry += dt * (18 + 62 * k);
      const count = Math.floor(carry);
      carry -= count;
      for (let n = 0; n < count; n++) {
        const back = 22 + Math.random() * 46;
        const fling = (30 + 120 * k) * (0.4 + Math.random() * 0.8);
        puff({
          x: p.x - tangent.x * 12 + (Math.random() - 0.5) * 10,
          y: p.y - tangent.y * 12 + (Math.random() - 0.5) * 10,
          vx: -tangent.x * back + outward.x * fling + (Math.random() - 0.5) * 20,
          vy: -tangent.y * back + outward.y * fling + (Math.random() - 0.5) * 20,
          r: (small ? 5 : 7) + Math.random() * 4,
          grow: (small ? 22 : 32) + Math.random() * 30,
          curl: (Math.random() - 0.5) * 1.6,
          age: 0,
          life: 1.1 + Math.random() * 0.9,
        });
      }
      if (k > 0.75 && Math.random() < 0.35) {
        for (let n = 0; n < 2; n++) {
          const speed = 280 + Math.random() * 260;
          const spread = (Math.random() - 0.5) * 0.9;
          sparks.push({
            x: p.x,
            y: p.y,
            vx: (outward.x - tangent.x * 0.8 + spread * tangent.y) * speed,
            vy: (outward.y - tangent.y * 0.8 - spread * tangent.x) * speed,
            age: 0,
            life: 0.18 + Math.random() * 0.14,
          });
        }
      }
    },

    blast(centre, radius) {
      for (const p of puffs) {
        const dx = p.x - centre.x;
        const dy = p.y - centre.y;
        const d = Math.hypot(dx, dy) || 1;
        const push = 360 + Math.random() * 260;
        p.vx += (dx / d) * push;
        p.vy += (dy / d) * push;
        p.grow += 70;
        p.life = Math.max(p.life, p.age + 0.7);
      }
      for (let n = 0; n < 40; n++) {
        const a = (n / 40) * Math.PI * 2;
        const speed = 420 + Math.random() * 220;
        puff({
          x: centre.x + Math.cos(a) * radius * 0.6,
          y: centre.y + Math.sin(a) * radius * 0.6,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          r: 10 + Math.random() * 6,
          grow: 90 + Math.random() * 40,
          curl: (Math.random() - 0.5) * 1.2,
          age: 0,
          life: 0.8 + Math.random() * 0.4,
        });
      }
      for (let n = 0; n < 28; n++) {
        const a = Math.random() * Math.PI * 2;
        const speed = 500 + Math.random() * 400;
        sparks.push({ x: centre.x, y: centre.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, age: 0, life: 0.3 + Math.random() * 0.2 });
      }
      tracks.length = 0;
    },

    step(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Skid lines: faint, fading towards their tails.
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const track of tracks) {
        for (let j = 1; j < track.length; j++) {
          ctx.strokeStyle = `rgba(244,244,237,${((j / track.length) * 0.09).toFixed(3)})`;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(track[j - 1].x, track[j - 1].y);
          ctx.lineTo(track[j].x, track[j].y);
          ctx.stroke();
        }
      }

      const damp = Math.max(0, 1 - 1.3 * dt);
      for (let j = puffs.length - 1; j >= 0; j--) {
        const p = puffs[j];
        p.age += dt;
        if (p.age >= p.life) {
          puffs.splice(j, 1);
          continue;
        }
        const turn = p.curl * dt;
        const cos = Math.cos(turn);
        const sin = Math.sin(turn);
        const vx = p.vx * cos - p.vy * sin;
        p.vy = (p.vx * sin + p.vy * cos) * damp;
        p.vx = vx * damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.grow * dt;
      }
      for (const p of puffs) {
        const fade = (1 - p.age / p.life) ** 1.4;
        ctx.globalAlpha = fade * 0.22;
        ctx.drawImage(shade, p.x - p.r + p.r * 0.18, p.y - p.r + p.r * 0.22, p.r * 2, p.r * 2);
      }
      for (const p of puffs) {
        const fade = (1 - p.age / p.life) ** 1.4;
        ctx.globalAlpha = fade * 0.3;
        ctx.drawImage(lit, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }

      ctx.strokeStyle = '#c8f53b';
      ctx.lineWidth = 2;
      for (let j = sparks.length - 1; j >= 0; j--) {
        const s = sparks[j];
        s.age += dt;
        if (s.age >= s.life) {
          sparks.splice(j, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = 1 - s.age / s.life;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.035, s.y - s.vy * 0.035);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },

    clear() {
      puffs.length = 0;
      sparks.length = 0;
      tracks.length = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },

    dispose() {
      window.removeEventListener('resize', resize);
      puffs.length = 0;
      sparks.length = 0;
      tracks.length = 0;
    },
  };
}
