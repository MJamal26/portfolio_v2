import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { HeroContours } from '@/components/hero/HeroContours';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { NOISE_TEXTURE } from '@/lib/textures';
import { cn } from '@/lib/utils';

/** Length of the travelling trail as a fraction of the outline (the path uses pathLength="1"). */
const TRAIL = 0.08;

/** Outline of the chamfered panel (notches top-right and bottom-left), inset so the stroke sits inside. */
function outlinePath(w: number, h: number, c: number, i: number) {
  return `M${i} ${i}H${w - c}L${w - i} ${c}V${h - i}H${c}L${i} ${h - c}Z`;
}

/** Dash offset that parks the trail across the top-right chamfer (used when it does not move). */
function parkedOffset(w: number, h: number, c: number) {
  const diagonal = c * Math.SQRT2;
  const perimeter = 2 * (w - c) + 2 * (h - c) + 2 * diagonal;
  const centre = (w - c + diagonal / 2) / perimeter;
  return -(centre - TRAIL / 2);
}

interface ContactStageProps {
  children: ReactNode;
  className?: string;
}

/** Diameter of the pointer spotlight, in px. */
const SPOT = 1120;

/**
 * Dark chamfered panel for the contact finale. It sits inside the light footer, so it
 * marks itself `data-surface="dark"` for accents and the nav tone. A lime trail runs
 * around the outline (paused off screen, parked under reduced motion) and, with a
 * mouse, a soft spotlight follows the pointer. The panel's size drives the outline.
 *
 * Both effects stay off the main paint path: the spotlight is a fixed gradient that
 * moves by transform, and the outline is its own layer, so neither repaints the content.
 */
export function ContactStage({ children, className }: ContactStageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [inView, setInView] = useState(false);
  const { canHover, reducedMotion } = useSafeMotion();

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => {
      const w = Math.round(frame.offsetWidth);
      const h = Math.round(frame.offsetHeight);
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const spotlight = canHover && !reducedMotion;
  useEffect(() => {
    const face = faceRef.current;
    const spot = spotRef.current;
    if (!face || !spot || !spotlight) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const r = face.getBoundingClientRect();
      x = event.clientX - r.left - SPOT / 2;
      y = event.clientY - r.top - SPOT / 2;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        spot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };
    face.addEventListener('pointermove', move);
    return () => {
      face.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, [spotlight]);

  const { w, h } = size;
  const c = w > 0 && w < 640 ? 18 : 32;
  const clipPath = `polygon(0 0, calc(100% - ${c}px) 0, 100% ${c}px, 100% 100%, ${c}px 100%, 0 calc(100% - ${c}px))`;
  const outline = w > 0 ? outlinePath(w, h, c, 0.75) : '';
  const moving = !reducedMotion;
  const trailClass = cn(moving && 'border-trail', moving && !inView && '[animation-play-state:paused]');

  return (
    <div ref={frameRef} className={cn('relative', className)}>
      {/* overflow: clip, not just hidden, so focus or find-in-page can never scroll the panel's contents. */}
      <div
        ref={faceRef}
        data-surface="dark"
        className="group/stage relative isolate overflow-hidden bg-forest-dark text-paper supports-[overflow:clip]:overflow-clip"
        style={{ clipPath }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_88%_0%,rgba(31,110,82,0.34),transparent_70%)]" />
          <HeroContours className="absolute inset-0 h-full w-full opacity-70" />
          <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: NOISE_TEXTURE }} />
          {spotlight && (
            <div
              ref={spotRef}
              className="absolute left-0 top-0 opacity-0 transition-opacity duration-500 will-change-transform group-hover/stage:opacity-100"
              style={{
                width: SPOT,
                height: SPOT,
                background: 'radial-gradient(circle closest-side, rgba(200,245,59,0.07), rgba(200,245,59,0.025) 45%, transparent)',
              }}
            />
          )}
        </div>
        {children}
      </div>

      {outline && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible will-change-transform"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
        >
          <path d={outline} fill="none" stroke="rgba(244,244,237,0.14)" strokeWidth="1" />
          {/* A wide faint stroke under a thin bright one reads as a glow without an SVG filter. */}
          {[
            { width: 6, opacity: 0.18 },
            { width: 1.5, opacity: 1 },
          ].map((layer) => (
            <path
              key={layer.width}
              d={outline}
              pathLength={1}
              fill="none"
              stroke="#c8f53b"
              strokeWidth={layer.width}
              strokeOpacity={layer.opacity}
              strokeLinecap="round"
              strokeDasharray={`${TRAIL} ${1 - TRAIL}`}
              strokeDashoffset={parkedOffset(w, h, c)}
              className={trailClass}
            />
          ))}
        </svg>
      )}
    </div>
  );
}
