import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Volume2, VolumeX } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useScrollLock } from '@/hooks/useScrollLock';
import { audioOutput, closeAudio, getSoundOn, setSoundOn, subscribeSound } from '@/lib/crewSound';
import * as audio from '@/lib/crewAudio';
import { sakuga } from '@/lib/sakugaFx';
import { CREW } from '@/components/hero/crew';
import { cn } from '@/lib/utils';

/** Seconds: when the first crew member enters, and how long each one holds the stage. */
const FIRST_ACT = 0.35;
const ACT = 2.3;
const WHOOSH_AT = 1.85;
const ORBIT_AT = FIRST_ACT + CREW.length * ACT;
/** Orbit speed in rad/s: start, the point the centre button appears, top speed; and the gain per second. */
const SPIN_START = 1.6;
const SPIN_READY = 7.8;
const SPIN_MAX = 8.8;
const SPIN_GAIN = 3.1;
const TAU = Math.PI * 2;

type Phase = 'acts' | 'orbit' | 'ready' | 'scatter';

interface Fling {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  alpha: number;
}

const orbitRadius = () => Math.min(115, window.innerWidth * 0.29);
const centre = () => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

/** An SVG arc around the viewport centre, from angle a0 to a1 (a1 > a0, under half a turn). */
function arc(r: number, a0: number, a1: number) {
  const { x, y } = centre();
  const p = (a: number) => `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
  return `M ${p(a0)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p(a1)}`;
}

interface HeroCrewSequenceProps {
  /** Reduced motion: a still line-up of the crew, no audio. */
  calm: boolean;
  onClose: () => void;
  returnFocus: () => void;
}

/**
 * The AI-crew sequence (D-23), full viewport over a blurred page. No modal box: the
 * crew members enter one by one (ChatGPT, Antigravity, Claude), each blown away by a
 * gust, then all three orbit the centre faster and faster until a centre button
 * appears. Pressing it scatters them and the page comes back.
 *
 * Sound on/off and Skip (or Esc) are always available. Sakuga effects paint on their
 * own canvas above this layer (z-80 over z-65).
 */
export default function HeroCrewSequence({ calm, onClose, returnFocus }: HeroCrewSequenceProps) {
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
  const actRefs = useRef<(HTMLDivElement | null)[]>([]);
  const satRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trailRefs = useRef<(SVGPathElement | null)[]>([]);
  const trailsRef = useRef<SVGSVGElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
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
    const ring = ringRef.current;
    const tap = tapRef.current;
    const halo = haloRef.current;
    const trailLayer = trailsRef.current;
    const acts = actRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    const sats = satRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    const trails = trailRefs.current.filter((el): el is SVGPathElement => Boolean(el));
    const tiles = sats.map((sat) => sat.firstElementChild);
    let pulse: gsap.core.Tween | null = null;
    let haloPulse: gsap.core.Tween | null = null;

    const place = (i: number, x: number, y: number, extra = '') => {
      sats[i].style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)${extra}`;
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
        const k = (state.speed - SPIN_START) / (SPIN_MAX - SPIN_START);
        state.radius = orbitRadius() * (0.86 + 0.14 * k);
        const trail = 0.55 * Math.min(1, (state.speed - 1.5) / 6.5);
        sats.forEach((_, i) => {
          const a = state.angle + (i * TAU) / sats.length;
          place(i, Math.cos(a) * state.radius, Math.sin(a) * state.radius);
          trails[i]?.setAttribute('d', trail > 0.05 ? arc(state.radius, a - trail, a) : '');
        });
        if (trailLayer) trailLayer.style.opacity = String(Math.min(1, k * 1.4) * 0.75);
        if (state.speed >= SPIN_READY && state.orbiting) {
          state.orbiting = false;
          ready();
        }
        return;
      }
      let visible = false;
      state.flings.forEach((f, i) => {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vrot * dt;
        f.alpha = Math.max(0, f.alpha - dt * 1.9);
        place(i, f.x, f.y, ` rotate(${f.rot.toFixed(0)}deg) scale(${(0.75 + f.alpha * 0.45).toFixed(2)})`);
        sats[i].style.opacity = String(f.alpha);
        if (f.alpha > 0.01) visible = true;
      });
      if (!visible) gsap.ticker.remove(tick);
    }

    const startOrbit = () => {
      setPhase('orbit');
      setBeat(CREW.length);
      setAnnouncement('The crew, in orbit.');
      const r = orbitRadius();
      if (ring) Object.assign(ring.style, { width: `${r * 2}px`, height: `${r * 2}px` });
      state.angle = 0;
      state.speed = SPIN_START;
      state.orbiting = true;
      sats.forEach((_, i) => {
        const a = (i * TAU) / sats.length;
        place(i, Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
      });
      gsap.set(sats, { autoAlpha: 1 });
      gsap.fromTo(tiles, { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(1.7)', stagger: 0.06 });
      gsap.fromTo(ring, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.out' });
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
      sakuga.shockwave(centre());
      const speed = Math.max(window.innerWidth, window.innerHeight) * 0.95;
      state.flings = sats.map((_, i) => {
        const a = state.angle + (i * TAU) / sats.length;
        const fling = a + 0.35;
        return {
          x: Math.cos(a) * state.radius,
          y: Math.sin(a) * state.radius,
          vx: Math.cos(fling) * speed,
          vy: Math.sin(fling) * speed,
          rot: 0,
          vrot: (i % 2 === 0 ? 1 : -1) * 520,
          alpha: 1,
        };
      });
      stage.focus({ preventScroll: true });
      gsap.to(tap, { scale: 1.5, autoAlpha: 0, duration: 0.3, ease: 'power2.out' });
      gsap.to([trailLayer, ring], { autoAlpha: 0, duration: 0.2 });
      gsap.to(backdrop, { autoAlpha: 0, duration: 0.55, ease: 'power2.inOut', delay: 0.05 });
      gsap.delayedCall(0.68, finish);
    };

    const tl = gsap.timeline();
    tl.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, 0);
    tl.call(() => {
      audio.playIgnite();
      sakuga.ignite(centre());
    }, [], 0);
    CREW.forEach((member, i) => {
      const act = acts[i];
      const tile = act.querySelector('[data-tile]');
      const lines = act.querySelectorAll('[data-line]');
      const at = FIRST_ACT + i * ACT;
      tl.set(act, { autoAlpha: 1 }, at)
        .call(() => {
          setBeat(i);
          setAnnouncement(`${member.name}, ${member.role}`);
          audio.playReveal(member.note);
        }, [], at)
        .fromTo(
          tile,
          { scale: 0.42, y: 22, autoAlpha: 0, filter: 'blur(8px)' },
          { scale: 1, y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.52, ease: 'back.out(1.6)' },
          at,
        )
        .call(() => {
          if (tile) sakuga.kira(tile);
        }, [], at + 0.3)
        .fromTo(lines, { yPercent: 105, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.48, ease: 'power3.out', stagger: 0.06 }, at + 0.14)
        .call(() => {
          audio.playWhoosh();
          if (tile) sakuga.whoosh(tile);
        }, [], at + WHOOSH_AT)
        .to(tile, {
          keyframes: [
            { x: -18, scaleX: 1.12, skewX: 8, duration: 0.12, ease: 'power1.out' },
            { x: 260, scaleX: 1.55, skewX: -18, autoAlpha: 0, filter: 'blur(8px)', duration: 0.26, ease: 'power2.in' },
          ],
        }, at + WHOOSH_AT)
        .to(lines, { x: 40, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, at + WHOOSH_AT)
        .set(act, { autoAlpha: 0 }, at + WHOOSH_AT + 0.4);
    });
    tl.call(startOrbit, [], ORBIT_AT);

    state.stop = () => {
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
      gsap.killTweensOf([stage, backdrop, ...acts, ...tiles, ring, tap, halo, trailLayer]);
      state.flings = null;
      state.orbiting = false;
      state.ready = false;
      scatterRef.current = () => {};
    };
  }, [calm, onClose, stage]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (!next) return;
    audioOutput();
    if (phase === 'orbit' || phase === 'ready') audio.startOrbitHum(0.4);
  };

  const content = calm ? (
    <div className="mx-auto w-full max-w-3xl text-center">
      <Dialog.Title className="font-mono text-xs uppercase tracking-[0.22em] text-signal">AI crew</Dialog.Title>
      <ul className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-6">
        {CREW.map(({ name, role, Mark }) => (
          <li key={name} className="flex flex-col items-center">
            <div className="grid h-24 w-24 place-items-center rounded-3xl border border-signal/40 bg-forest-dark/70">
              <Mark className="h-16 w-16" />
            </div>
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

      {CREW.map(({ name, role, Mark }, i) => (
        <div
          key={name}
          ref={(el) => {
            actRefs.current[i] = el;
          }}
          aria-hidden="true"
          className="invisible absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <div
            data-tile
            className="grid h-24 w-24 place-items-center rounded-3xl border border-signal/40 bg-forest-dark/70 shadow-[0_0_55px_rgba(200,245,59,0.22)] sm:h-28 sm:w-28"
          >
            <Mark className="h-16 w-16 sm:h-20 sm:w-20" />
          </div>
          <p className="mt-6 overflow-hidden pb-1">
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

      <svg ref={trailsRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-0" fill="none">
        {CREW.map(({ name }, i) => (
          <path
            key={name}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            stroke="#c8f53b"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        ))}
      </svg>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
        <div ref={ringRef} className="invisible rounded-full border border-dashed border-signal/25" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0">
        {CREW.map(({ name, Mark }, i) => (
          <div
            key={name}
            ref={(el) => {
              satRefs.current[i] = el;
            }}
            className="invisible absolute left-0 top-0"
          >
            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-signal/40 bg-forest-dark/80 shadow-[0_0_30px_rgba(200,245,59,0.25)]">
              <Mark className="h-12 w-12" />
            </div>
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
          aria-pressed={soundOn}
          onClick={toggleSound}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/15 bg-forest-dark/60 px-4 font-mono text-xs uppercase tracking-[0.16em] text-paper/80 transition-colors duration-200 hover:border-paper/30 hover:text-paper"
        >
          {soundOn ? (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
          Sound
        </button>
        <Dialog.Close className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/15 bg-forest-dark/60 px-4 font-mono text-xs uppercase tracking-[0.16em] text-paper/80 transition-colors duration-200 hover:border-paper/30 hover:text-paper">
          Skip
          <kbd aria-hidden="true" className="hidden rounded border border-paper/20 px-1.5 py-0.5 text-[10px] text-paper/60 [@media(hover:hover)]:inline">
            Esc
          </kbd>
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
