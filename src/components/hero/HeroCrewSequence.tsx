import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Volume2, VolumeX, X } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useScrollLock } from '@/hooks/useScrollLock';
import { audioOutput, closeAudio, getSoundOn, setSoundOn, subscribeSound } from '@/lib/crewSound';
import * as audio from '@/lib/crewAudio';
import { sakuga } from '@/lib/sakugaFx';
import { CREW } from '@/components/hero/crew';
import { CrewMark } from '@/components/hero/crewMarks';
import { createCrewSmoke, type CrewSmoke } from '@/components/hero/crewSmoke';
import { cn } from '@/lib/utils';

/** Seconds: when the first crew member enters, the flight in, and when the gust takes them. */
const FIRST_ACT = 0.35;
const ACT = 2.3;
const ENTER = 0.62;
const WHOOSH_AT = 1.85;
const ORBIT_AT = FIRST_ACT + CREW.length * ACT;
/** Orbit speed in rad/s: start, the point the centre button appears, top speed; and the gain per second. */
const SPIN_START = 1.6;
const SPIN_READY = 7.8;
const SPIN_MAX = 8.8;
const SPIN_GAIN = 3.1;
/**
 * Orbit pose at top speed, in degrees. The renders stay upright (a flat image turned
 * edge-on vanishes), so the drift shows as each emblem turning towards where it is going
 * (yaw, tilt) and leaning into the curve, all within about ±22°. PITCH: seen from a
 * little above.
 */
const YAW = 22;
const TILT = 14;
const LEAN = 14;
const PITCH = 8;
/** The longest the first act waits for a render that has not arrived yet, in ms. */
const RENDER_WAIT_MS = 600;
const TAU = Math.PI * 2;

type Phase = 'acts' | 'orbit' | 'ready' | 'scatter';
type Point = { x: number; y: number };

interface Fling {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  spin: [number, number, number];
  alpha: number;
}

const orbitRadius = () => Math.min(115, window.innerWidth * 0.29);
/** How far the spin has got from its start to top speed, 0 to 1. */
const drift = (speed: number) => (speed - SPIN_START) / (SPIN_MAX - SPIN_START);
/** An emblem's [rotateX, rotateY, rotateZ] at orbit angle `a` (moving clockwise) and drift `k`. */
const orbitPose = (a: number, k: number): [number, number, number] => [
  PITCH - TILT * k * Math.cos(a),
  -YAW * k * Math.sin(a),
  -LEAN * k * Math.cos(a),
];

interface HeroCrewSequenceProps {
  /** Reduced motion: a still line-up of the crew, no audio. */
  calm: boolean;
  /** Centre of the thunder button, in viewport px: where each emblem flies out from. */
  origin: Point | null;
  onClose: () => void;
  returnFocus: () => void;
}

/**
 * The AI-crew sequence (D-23 to D-27), full viewport over a blurred page.
 *
 * Each crew member's 3D emblem (a render, see crewMarks.tsx) flies out of the thunder button to the centre, sways
 * there over its role, then a gust whips it off past the left edge. Then all three drift
 * round the centre like cars doing donuts, faster and faster, trailing tyre smoke, until
 * a centre button appears; pressing it blasts the smoke out, flings the emblems away
 * and brings the page back.
 *
 * Sound and Skip (or Esc) are always available. Sakuga effects paint on their own canvas
 * above this layer (z-80 over z-65); the smoke canvas sits behind the emblems.
 */
export default function HeroCrewSequence({ calm, origin, onClose, returnFocus }: HeroCrewSequenceProps) {
  useScrollLock(true);
  const soundOn = useSyncExternalStore(subscribeSound, getSoundOn, () => true);
  const [phase, setPhase] = useState<Phase>('acts');
  const [beat, setBeat] = useState(-1);
  const [announcement, setAnnouncement] = useState('');

  const stageRef = useRef<HTMLDivElement | null>(null);
  // Radix mounts the portal's content a render late, so the sequence starts from the stage's ref.
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const attachStage = useCallback((el: HTMLDivElement | null) => {
    stageRef.current = el;
    setStage(el);
  }, []);
  const backdropRef = useRef<HTMLDivElement>(null);
  const smokeRef = useRef<HTMLCanvasElement>(null);
  const actRefs = useRef<(HTMLDivElement | null)[]>([]);
  const satRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tapRef = useRef<HTMLButtonElement>(null);
  const haloRef = useRef<HTMLSpanElement>(null);
  /** The centre button's action, set by the sequence effect. */
  const scatterRef = useRef<() => void>(() => {});
  const run = useRef({
    angle: 0,
    speed: SPIN_START,
    radius: 0,
    orbiting: false,
    ready: false,
    flings: null as Fling[] | null,
    closing: false,
    stop: () => {},
  });

  const exit = useCallback(() => {
    const state = run.current;
    if (state.closing) return;
    state.closing = true;
    state.stop();
    closeAudio();
    gsap.to(stageRef.current, { autoAlpha: 0, duration: 0.25, ease: 'power2.out', onComplete: onClose });
  }, [onClose]);

  useEffect(() => {
    if (calm || !stage) return;
    const state = run.current;
    const backdrop = backdropRef.current;
    const smokeCanvas = smokeRef.current;
    const tap = tapRef.current;
    const halo = haloRef.current;
    const acts = actRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    const sats = satRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    const satModels = sats.map((sat) => sat.querySelector<HTMLElement>('[data-model]'));
    const smoke: CrewSmoke | null = smokeCanvas ? createCrewSmoke(smokeCanvas) : null;
    let pulse: gsap.core.Tween | null = null;
    let haloPulse: gsap.core.Tween | null = null;
    // The stage's centre, not the window's: the window's width includes any scrollbar.
    const centre = (): Point => {
      const r = stage.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    const place = (i: number, x: number, y: number) => {
      sats[i].style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    };
    const pose = (i: number, rx: number, ry: number, rz: number) => {
      const model = satModels[i];
      if (model) model.style.transform = `rotateZ(${rz.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
    };

    const ready = () => {
      state.ready = true;
      setPhase('ready');
      setAnnouncement('All three in orbit. Tap the centre button to scatter them.');
      audio.playLockChime();
      if (!tap) return;
      gsap.fromTo(
        tap,
        { scale: 0.5, autoAlpha: 0 },
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.35,
          ease: 'back.out(2)',
          onStart: () => sakuga.bootSpark(tap),
          onComplete: () => {
            // Only now: at the start of the tween the button is still visibility: hidden.
            tap.focus({ preventScroll: true });
            pulse = gsap.to(tap, { scale: 1.07, duration: 0.575, ease: 'sine.inOut', repeat: -1, yoyo: true });
            haloPulse = gsap.fromTo(
              halo,
              { scale: 1, opacity: 0.6 },
              { scale: 1.6, opacity: 0, duration: 1.15, ease: 'power2.out', repeat: -1 },
            );
          },
        },
      );
    };

    const finish = () => {
      gsap.ticker.remove(tick);
      onClose();
    };

    function tick(_time: number, deltaMs: number) {
      const dt = Math.min(0.05, deltaMs / 1000);
      if (!state.flings) {
        state.speed = Math.min(SPIN_MAX, state.speed + dt * SPIN_GAIN);
        state.angle += state.speed * dt;
        const k = drift(state.speed);
        state.radius = orbitRadius() * (0.86 + 0.14 * k);
        const c = centre();
        sats.forEach((_, i) => {
          const a = state.angle + (i * TAU) / sats.length;
          const out = { x: Math.cos(a), y: Math.sin(a) };
          const x = out.x * state.radius;
          const y = out.y * state.radius;
          place(i, x, y);
          pose(i, ...orbitPose(a, k));
          smoke?.emit(i, { x: c.x + x, y: c.y + y }, { x: -out.y, y: out.x }, out, k, dt);
        });
        smoke?.step(dt);
        if (state.speed >= SPIN_READY && state.orbiting) {
          state.orbiting = false;
          ready();
        }
        return;
      }
      state.flings.forEach((f, i) => {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rx += f.spin[0] * dt;
        f.ry += f.spin[1] * dt;
        f.rz += f.spin[2] * dt;
        f.alpha = Math.max(0, f.alpha - dt * 1.7);
        place(i, f.x, f.y);
        pose(i, f.rx, f.ry, f.rz);
        sats[i].style.opacity = String(f.alpha);
      });
      smoke?.step(dt);
    }

    const startOrbit = () => {
      setPhase('orbit');
      setBeat(CREW.length);
      setAnnouncement('The crew, in orbit.');
      const r = orbitRadius();
      state.angle = 0;
      state.speed = SPIN_START;
      state.orbiting = true;
      sats.forEach((_, i) => {
        const a = (i * TAU) / sats.length;
        place(i, Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
        pose(i, ...orbitPose(a, 0));
      });
      gsap.fromTo(sats, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, stagger: 0.06 });
      gsap.set(smokeCanvas, { autoAlpha: 1 });
      audio.startOrbitHum();
      gsap.ticker.add(tick);
    };

    const scatter = () => {
      if (!state.ready || state.flings || state.closing) return;
      setPhase('scatter');
      setAnnouncement('');
      pulse?.kill();
      haloPulse?.kill();
      audio.playScatter();
      const c = centre();
      sakuga.shockwave(c);
      smoke?.blast(c, state.radius);
      const speed = Math.max(window.innerWidth, window.innerHeight) * 0.95;
      const k = drift(state.speed);
      state.flings = sats.map((_, i) => {
        const a = state.angle + (i * TAU) / sats.length;
        const fling = a + 0.35;
        const side = i % 2 === 0 ? 1 : -1;
        const [rx, ry, rz] = orbitPose(a, k);
        return {
          x: Math.cos(a) * state.radius,
          y: Math.sin(a) * state.radius,
          vx: Math.cos(fling) * speed,
          vy: Math.sin(fling) * speed,
          rx,
          ry,
          rz,
          // The tumble is mostly a spin in the picture plane, so the renders never turn edge-on.
          spin: [side * 40, -side * 50, side * 540],
          alpha: 1,
        };
      });
      stage.focus({ preventScroll: true });
      gsap.to(tap, { scale: 1.5, autoAlpha: 0, duration: 0.3, ease: 'power2.out' });
      gsap.to([backdrop, smokeCanvas], { autoAlpha: 0, duration: 0.6, ease: 'power2.inOut', delay: 0.08 });
      gsap.delayedCall(0.72, finish);
    };

    // Each emblem's resting centre, measured before anything moves (the acts are laid out, only hidden).
    const from = origin ?? { x: window.innerWidth - 64, y: 120 };
    const launch = acts.map((act) => {
      const r = act.querySelector('[data-tile]')?.getBoundingClientRect();
      return r ? { x: from.x - (r.left + r.width / 2), y: from.y - (r.top + r.height / 2) } : { x: 0, y: 0 };
    });

    // The renders were fetched on the first tap, so they are normally here and the acts start
    // at once. On a slow connection the acts wait for them, for at most RENDER_WAIT_MS.
    const tl = gsap.timeline({ paused: true });
    let cancelled = false;
    const missing = acts
      .map((act) => act.querySelector('img'))
      .filter((img): img is HTMLImageElement => Boolean(img) && !img?.complete);
    if (missing.length === 0) tl.play();
    else
      void Promise.race([
        Promise.all(missing.map((img) => img.decode().catch(() => {}))),
        new Promise((resolve) => window.setTimeout(resolve, RENDER_WAIT_MS)),
      ]).then(() => {
        if (!cancelled) tl.play();
      });
    tl.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, 0);
    tl.call(() => {
      audio.playIgnite();
      sakuga.ignite(centre());
    }, [], 0);
    CREW.forEach((member, i) => {
      const act = acts[i];
      const tile = act.querySelector('[data-tile]');
      const model = act.querySelector('[data-model]');
      const lines = act.querySelectorAll('[data-line]');
      const at = FIRST_ACT + i * ACT;
      tl.set(act, { autoAlpha: 1 }, at)
        .call(() => {
          setBeat(i);
          setAnnouncement(`${member.name}, ${member.role}`);
          audio.playReveal(member.note);
        }, [], at)
        // Out of the thunder button: x and y on different eases, so the path curves in.
        .fromTo(tile, { x: launch[i].x, scale: 0.14, autoAlpha: 0 }, { x: 0, scale: 1, autoAlpha: 1, duration: ENTER, ease: 'power3.out' }, at)
        .fromTo(tile, { y: launch[i].y }, { y: 0, duration: ENTER, ease: 'power2.inOut' }, at)
        .fromTo(model, { rotationY: -22, rotationX: 10 }, { rotationY: 20, rotationX: -4, duration: WHOOSH_AT, ease: 'sine.inOut' }, at)
        .call(() => {
          if (tile) sakuga.kira(tile);
        }, [], at + ENTER - 0.1)
        .fromTo(lines, { yPercent: 105, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.48, ease: 'power3.out', stagger: 0.06 }, at + 0.3)
        .call(() => {
          audio.playWhoosh();
          if (tile) sakuga.whoosh(tile, -1);
        }, [], at + WHOOSH_AT)
        // The gust: a small wind-up to the right, then all the way off the left edge.
        .to(tile, {
          keyframes: [
            { x: 18, scaleX: 1.08, skewX: -6, duration: 0.12, ease: 'power1.out' },
            { x: () => -window.innerWidth * 0.65, scaleX: 1.5, skewX: 16, autoAlpha: 0, filter: 'blur(6px)', duration: 0.32, ease: 'power2.in' },
          ],
        }, at + WHOOSH_AT)
        .to(lines, { x: -40, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, at + WHOOSH_AT)
        .set(act, { autoAlpha: 0 }, at + WHOOSH_AT + 0.46);
    });
    tl.call(startOrbit, [], ORBIT_AT);

    state.stop = () => {
      cancelled = true;
      tl.kill();
      gsap.ticker.remove(tick);
      gsap.killTweensOf(finish);
      pulse?.kill();
      haloPulse?.kill();
      audio.stopOrbitHum();
    };
    scatterRef.current = scatter;

    return () => {
      state.stop();
      smoke?.dispose();
      const parts = acts.flatMap((act) => [...act.querySelectorAll('[data-tile], [data-model], [data-line]')]);
      gsap.killTweensOf([stage, backdrop, smokeCanvas, ...acts, ...parts, ...sats, tap, halo]);
      state.flings = null;
      state.orbiting = false;
      state.ready = false;
      scatterRef.current = () => {};
    };
  }, [calm, origin, onClose, stage]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (!next) return;
    audioOutput();
    if (phase === 'orbit' || phase === 'ready') audio.startOrbitHum(0.4);
  };

  const iconButton =
    'grid h-11 w-11 place-items-center rounded-full border border-paper/15 bg-forest-dark/60 text-paper/80 transition-colors duration-200 hover:border-paper/30 hover:text-paper';

  const content = calm ? (
    <div className="mx-auto w-full max-w-3xl text-center">
      <Dialog.Title className="font-mono text-xs uppercase tracking-[0.22em] text-signal">AI crew</Dialog.Title>
      <ul className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-6">
        {CREW.map(({ name, role, src }) => (
          <li key={name} className="flex flex-col items-center">
            <CrewMark src={src} className="h-24 w-24" />
            <p className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-paper">{role}</p>
            <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.22em] text-signal">{name}</p>
          </li>
        ))}
      </ul>
      <Dialog.Close className="mt-12 inline-flex min-h-[44px] items-center rounded-full border border-paper/20 px-6 font-mono text-xs uppercase tracking-[0.16em] text-paper/85 transition-colors duration-200 hover:border-paper/40 hover:text-paper">
        Close
      </Dialog.Close>
    </div>
  ) : (
    <>
      <Dialog.Title className="sr-only">AI crew</Dialog.Title>
      <div ref={backdropRef} aria-hidden="true" className="invisible absolute inset-0 bg-forest-dark/65 backdrop-blur-xl" />
      <canvas ref={smokeRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 h-full w-full" />

      {CREW.map(({ name, role, src }, i) => (
        <div
          key={name}
          ref={(el) => {
            actRefs.current[i] = el;
          }}
          aria-hidden="true"
          className="invisible absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <div data-tile className="relative h-28 w-28 sm:h-36 sm:w-36">
            <div className="absolute inset-0 [perspective:700px]">
              <CrewMark src={src} data-model />
            </div>
            <div className="absolute left-1/2 top-[104%] h-4 w-2/3 -translate-x-1/2 rounded-full bg-black/60 blur-md" />
          </div>
          <p className="mt-8 overflow-hidden pb-1">
            <span data-line className="block text-[clamp(1.75rem,6vw,3rem)] font-extrabold leading-tight tracking-[-0.03em] text-paper">
              {role}
            </span>
          </p>
          <p className="mt-1 overflow-hidden">
            <span data-line className="block font-mono text-xs uppercase tracking-[0.22em] text-signal">
              {name}
            </span>
          </p>
        </div>
      ))}

      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0">
        {CREW.map(({ name, src }, i) => (
          <div
            key={name}
            ref={(el) => {
              satRefs.current[i] = el;
            }}
            className="invisible absolute left-0 top-0 h-14 w-14 [perspective:500px]"
          >
            <CrewMark src={src} data-model />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <button
          ref={tapRef}
          type="button"
          aria-label="Tap to scatter the crew"
          onClick={() => scatterRef.current()}
          className="pointer-events-auto invisible relative grid h-20 w-20 place-items-center rounded-full border-2 border-signal bg-forest-dark/90 text-signal"
        >
          <span ref={haloRef} aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-signal opacity-0" />
          <span aria-hidden="true" className="flex flex-col items-center gap-0.5">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <circle cx="12" cy="10" r="6" strokeOpacity={0.45} />
              <circle cx="12" cy="10" r="2.6" fill="currentColor" stroke="none" />
              <path d="M12 16.5v5" />
            </svg>
            <span className="font-mono text-[10px] font-medium tracking-[0.2em]">TAP</span>
          </span>
        </button>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[10svh] flex justify-center gap-2">
        {[...CREW.map((member) => member.name), 'orbit'].map((key, i) => (
          <span
            key={key}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              i === beat ? 'w-7 bg-signal' : i < beat ? 'w-4 bg-signal/40' : 'w-4 bg-paper/20',
            )}
          />
        ))}
      </div>

      <div
        className="absolute right-4 top-4 z-10 flex items-center gap-2 md:right-8 md:top-6"
        style={{ marginTop: 'env(safe-area-inset-top)' }}
      >
        <button
          type="button"
          aria-label="Sound"
          aria-pressed={soundOn}
          title={soundOn ? 'Mute' : 'Sound on'}
          onClick={toggleSound}
          className={iconButton}
        >
          {soundOn ? (
            <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
        <Dialog.Close aria-label="Skip" title="Skip (Esc)" className={iconButton}>
          <X className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </Dialog.Close>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );

  return (
    <Dialog.Root open onOpenChange={(open) => !open && exit()}>
      <Dialog.Portal>
        <Dialog.Content
          ref={attachStage}
          data-surface="dark"
          data-lenis-prevent
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            // The still version focuses its Close button (Radix's default). The animated one
            // focuses the stage instead: the Enter that finished the charge may still be repeating.
            if (calm) return;
            event.preventDefault();
            stageRef.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus();
          }}
          className={cn(
            'fixed inset-0 z-[65] text-paper outline-none',
            calm
              ? 'grid place-items-center overflow-y-auto overscroll-contain bg-forest-dark/90 px-6 py-16 backdrop-blur-xl'
              : 'select-none overflow-hidden',
          )}
        >
          {content}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
