import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { sakuga } from '@/lib/sakugaFx';
import { springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { SquashLink } from '@/components/fx/SquashLink';
import { cn } from '@/lib/utils';

/** Thumb size and its inset from the track edge, in px (h-11 thumb inside an h-14 track). */
const THUMB = 44;
const INSET = 6;
/** Fraction of the track the thumb must travel before letting go opens mail. */
const UNLOCK_AT = 0.82;
/** A press that moves less than this is a tap, not a drag. */
const TAP_SLOP = 6;
const OPEN_DELAY_MS = 380;
const RESET_MS = 2400;

interface SlideToEmailProps {
  email: string;
  className?: string;
}

/**
 * "Slide to email": drag the lime thumb across the dark track to open the mail app.
 * A tap or click on the thumb, Enter, Space or ArrowRight do the same, so the slide
 * is never required. The track carries its own dark surface, so it reads as a piece
 * of hardware on paper. With reduced motion it is a plain "Send email" button.
 */
export function SlideToEmail({ email, className }: SlideToEmailProps) {
  const { reducedMotion } = useSafeMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLButtonElement>(null);
  const downX = useRef(0);
  const timers = useRef<number[]>([]);
  const [maxDrag, setMaxDrag] = useState(0);
  const [opening, setOpening] = useState(false);

  const x = useMotionValue(0);
  // The travel lives in a motion value too: transforms subscribe once and would keep a stale number.
  const travel = useMotionValue(0);
  // The fill is a full-width pill slid left so its right end trails the thumb: a transform, not a width.
  const fillX = useTransform([x, travel], ([v, max]: number[]) => v - max);
  const labelOpacity = useTransform([x, travel], ([v, max]: number[]) => 1 - Math.min(1, v / Math.max(1, max * 0.55)));

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const next = Math.max(0, track.clientWidth - THUMB - INSET * 2);
      travel.set(next);
      setMaxDrag(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [reducedMotion, travel]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const unlock = () => {
    if (opening) return;
    setOpening(true);
    animate(x, maxDrag, springs.snappy);
    if (thumbRef.current) sakuga.impactCopy(thumbRef.current);
    later(() => {
      window.location.href = `mailto:${email}`;
    }, OPEN_DELAY_MS);
    later(() => {
      setOpening(false);
      animate(x, 0, springs.gentle);
    }, RESET_MS);
  };

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    // detail 0: activated from the keyboard. Otherwise only a press that barely moved counts.
    if (event.detail === 0 || Math.abs(event.clientX - downX.current) < TAP_SLOP) unlock();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      unlock();
    }
  };

  if (reducedMotion) {
    return (
      <SquashLink href={`mailto:${email}`} icon={ArrowUpRight} tone="light" className={className}>
        Send email
      </SquashLink>
    );
  }

  return (
    // The track is its own dark surface: the focus ring and accents switch to lime on it.
    <div
      ref={trackRef}
      data-surface="dark"
      className={cn(
        'relative h-14 w-full max-w-[320px] select-none overflow-hidden rounded-full border border-forest-dark bg-forest-dark shadow-[0_12px_28px_-14px_rgba(13,19,16,0.55)]',
        className,
      )}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-gradient-to-r from-signal/[0.08] to-signal/35"
        style={{ x: fillX }}
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-14 right-4 flex items-center justify-center gap-2 text-[15px] font-semibold text-paper/85"
        style={{ opacity: opening ? 1 : labelOpacity }}
      >
        {opening ? (
          <>
            <Mail className="h-4 w-4 text-signal" strokeWidth={1.75} />
            Opening mail…
          </>
        ) : (
          'Slide to email'
        )}
      </motion.span>
      <motion.button
        ref={thumbRef}
        type="button"
        aria-label="Slide to email, opens your mail app"
        drag={opening ? false : 'x'}
        dragConstraints={{ left: 0, right: maxDrag }}
        dragElastic={0.04}
        dragMomentum={false}
        onPointerDown={(event) => {
          downX.current = event.clientX;
        }}
        onDragEnd={() => {
          if (x.get() >= maxDrag * UNLOCK_AT) unlock();
          else animate(x, 0, springs.snappy);
        }}
        onClick={onClick}
        onKeyDown={onKeyDown}
        whileTap={{ scale: 0.94 }}
        style={{ x }}
        className="absolute left-1.5 top-1.5 grid h-11 w-11 touch-pan-y cursor-grab place-items-center rounded-full bg-signal text-forest-dark shadow-[0_6px_18px_rgba(200,245,59,0.22)] active:cursor-grabbing"
      >
        <ArrowRight className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
      </motion.button>
      <span className="sr-only" role="status" aria-live="polite">
        {opening ? 'Opening mail' : ''}
      </span>
    </div>
  );
}
