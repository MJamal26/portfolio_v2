import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Zap } from 'lucide-react';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { audioOutput, closeAudio, releaseAudio } from '@/lib/crewSound';
import { sakuga } from '@/lib/sakugaFx';
import { preloadCrew } from '@/components/hero/crew';
import { cn } from '@/lib/utils';

type Sequence = (typeof import('@/components/hero/HeroCrewSequence'))['default'];
/**
 * Loaded on the first tap and rendered directly, not through React.lazy: a lazy component
 * suspends on its first render even when its chunk is already here, and React then holds
 * the reveal back for about 300 ms, a dead pause right after the fifth tap.
 */
let loadedSequence: Sequence | null = null;
const loadSequence = () =>
  import('@/components/hero/HeroCrewSequence').then((module) => (loadedSequence = module.default));
const loadAudio = () => import('@/lib/crewAudio');

const TAPS = 5;
/** A paused charge loses one step this often. */
const DECAY_MS = 1250;
/** Holding the button fills the ring in this long (from empty). */
const HOLD_MS = 1100;
/** A press shorter than this is a tap, so quick taps never show the hold fill. */
const HOLD_DELAY_MS = 220;
/** A click this soon after a hold ends belongs to that press (touch sends it a little later). */
const HOLD_CLICK_MS = 450;

type Run = { kind: 'cinema' | 'calm'; origin: { x: number; y: number } | null };

/**
 * The hero's thunder button (D-23). Five quick taps fill its ring and start the AI-crew
 * sequence; a paused charge drains a step at a time. Holding the button (or holding Enter)
 * fills it too. With reduced motion one press opens a still version of the crew instead.
 *
 * The sequence, its sounds and the crew's images are fetched on the first tap, so the
 * page pays nothing for them until someone presses the button.
 */
export function HeroCrewTrigger({ className }: { className?: string }) {
  const { reducedMotion } = useSafeMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [taps, setTaps] = useState(0);
  const [held, setHeld] = useState(0);
  const [run, setRun] = useState<Run | null>(null);
  const [HeroCrewSequence, setSequence] = useState<Sequence | null>(() => loadedSequence);
  const tapsRef = useRef(0);
  /**
   * `active`: the hold fill is running. `reached`: the step it got to. `done` and `until`:
   * the click that ends a hold (before `until`) is part of it, not a tap.
   */
  const hold = useRef({ timer: 0, frame: 0, active: false, reached: 0, done: false, until: 0 });

  const setCharge = useCallback((next: number) => {
    tapsRef.current = next;
    setTaps(next);
  }, []);

  // A paused charge drains one step at a time.
  useEffect(() => {
    if (taps === 0 || taps >= TAPS || run) return;
    const timer = window.setTimeout(() => {
      tapsRef.current -= 1;
      setTaps(tapsRef.current);
    }, DECAY_MS);
    return () => window.clearTimeout(timer);
  }, [taps, run]);

  const cancelHold = useCallback(() => {
    window.clearTimeout(hold.current.timer);
    cancelAnimationFrame(hold.current.frame);
    hold.current.active = false;
    setHeld(0);
  }, []);

  useEffect(
    () => () => {
      cancelHold();
      closeAudio();
    },
    [cancelHold],
  );

  /** Fetches the sequence and the crew's images (once) for the press that is under way. */
  const prefetch = () => {
    loadSequence().then(
      (sequence) => setSequence(() => sequence),
      // Offline or a failed deploy: drop the charge so the button works again on the next press.
      () => {
        setRun(null);
        setCharge(0);
      },
    );
    preloadCrew();
  };

  /** One charge step: sound, sparks and a squash. Runs inside the gesture that caused it. */
  const step = (level: number) => {
    audioOutput();
    void loadAudio().then((audio) => audio.playChargeTick(level, TAPS));
    prefetch();
    const button = buttonRef.current;
    if (!button) return;
    sakuga.charge(button, level, TAPS);
    button.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.14, 0.86)', offset: 0.3 },
        { transform: 'scale(0.95, 1.05)', offset: 0.65 },
        { transform: 'scale(1)' },
      ],
      { duration: 240, easing: 'ease-out' },
    );
  };

  const start = (kind: Run['kind']) => {
    cancelHold();
    setCharge(TAPS);
    // The emblems fly out of the button, so the sequence needs where it is on screen.
    const r = buttonRef.current?.getBoundingClientRect();
    setRun({ kind, origin: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null });
  };

  const onClick = () => {
    const fromHold = hold.current.done && performance.now() < hold.current.until;
    hold.current.done = false;
    if (fromHold) return;
    if (run) return;
    if (reducedMotion) {
      prefetch();
      start('calm');
      return;
    }
    const next = Math.min(TAPS, tapsRef.current + 1);
    setCharge(next);
    step(next);
    if (next >= TAPS) start('cinema');
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    hold.current.done = false;
    if (reducedMotion || run || event.button !== 0) return;
    audioOutput();
    window.clearTimeout(hold.current.timer);
    hold.current.timer = window.setTimeout(() => {
      const from = tapsRef.current / TAPS;
      const began = performance.now();
      hold.current.active = true;
      hold.current.reached = tapsRef.current;
      const tick = (now: number) => {
        const value = Math.min(1, from + (now - began) / HOLD_MS);
        setHeld(value);
        const level = Math.floor(value * TAPS + 1e-6);
        if (level > hold.current.reached) {
          hold.current.reached = level;
          step(level);
        }
        if (value >= 1) {
          hold.current.done = true;
          hold.current.until = Infinity;
          start('cinema');
          return;
        }
        hold.current.frame = requestAnimationFrame(tick);
      };
      hold.current.frame = requestAnimationFrame(tick);
    }, HOLD_DELAY_MS);
  };

  /** Releasing early keeps the steps the hold reached; the click that follows is not a tap. */
  const endHold = () => {
    if (hold.current.active && !run) {
      hold.current.done = true;
      setCharge(Math.max(tapsRef.current, hold.current.reached));
    }
    cancelHold();
    if (hold.current.done) hold.current.until = performance.now() + HOLD_CLICK_MS;
  };

  const onClose = useCallback(() => {
    setRun(null);
    setCharge(0);
    releaseAudio();
  }, [setCharge]);

  const returnFocus = useCallback(() => buttonRef.current?.focus({ preventScroll: true }), []);

  const progress = Math.max(taps / TAPS, held);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={reducedMotion ? 'Show the AI crew' : 'Tap rapidly to reveal the AI crew'}
        title="AI Crew"
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerUp={endHold}
        onPointerLeave={endHold}
        onPointerCancel={endHold}
        onContextMenu={(event) => event.preventDefault()}
        className={cn(
          'group/crew relative grid h-12 w-12 touch-manipulation select-none place-items-center rounded-full bg-forest-dark/55 text-paper/85 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)] backdrop-blur-md transition-colors duration-200 [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent] hover:text-signal',
          progress > 0 && 'text-signal',
          className,
        )}
      >
        <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90">
          <circle
            cx="24"
            cy="24"
            r="22"
            fill="none"
            strokeWidth={1.5}
            className="stroke-paper/20 transition-colors duration-200 group-hover/crew:stroke-paper/35"
          />
          <circle
            cx="24"
            cy="24"
            r="22"
            fill="none"
            stroke="#c8f53b"
            strokeWidth={2.5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - progress}
            className={cn('transition-[stroke-dashoffset] duration-150 ease-out', progress === 0 && 'opacity-0')}
          />
        </svg>
        <Zap className="relative h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </button>
      <span className="sr-only" aria-live="polite">
        {taps > 0 && taps < TAPS && !run ? `Charge ${taps} of ${TAPS}` : ''}
      </span>

      {/* If the chunk is still on its way when the charge completes, the sequence opens as it lands. */}
      {run && HeroCrewSequence && (
        <HeroCrewSequence calm={run.kind === 'calm'} origin={run.origin} onClose={onClose} returnFocus={returnFocus} />
      )}
    </>
  );
}
