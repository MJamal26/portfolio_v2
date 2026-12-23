import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { cn } from '@/lib/utils';

/** Diameters of the moving lights, in px. */
const RING = 640;
const WASH = 560;

/** Masks a 1px-padded box down to its border, so whatever moves inside lights only the edge. */
const RING_MASK: CSSProperties = {
  padding: 1,
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  maskComposite: 'exclude',
};

interface BentoGridProps {
  children: ReactNode;
  className?: string;
}

/**
 * Bento grid on a light surface. With a mouse, one pointer listener moves a forest
 * green light inside every card at once, each relative to its own box, so where two
 * cards meet both borders light up across the seam. The lights move by transform
 * under a fixed border mask: no repaint per frame. Off for touch and reduced motion.
 */
export function BentoGrid({ children, className }: BentoGridProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { canHover, reducedMotion } = useSafeMotion();
  const enabled = canHover && !reducedMotion;

  useEffect(() => {
    const grid = ref.current;
    if (!grid || !enabled) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      grid.querySelectorAll<HTMLElement>('[data-bento-card]').forEach((card) => {
        const r = card.getBoundingClientRect();
        const lx = x - r.left;
        const ly = y - r.top;
        const ring = card.querySelector<HTMLElement>('[data-bento-ring]');
        const wash = card.querySelector<HTMLElement>('[data-bento-wash]');
        if (ring) ring.style.transform = `translate3d(${lx - RING / 2}px, ${ly - RING / 2}px, 0)`;
        if (wash) wash.style.transform = `translate3d(${lx - WASH / 2}px, ${ly - WASH / 2}px, 0)`;
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    grid.addEventListener('pointermove', move);
    return () => {
      grid.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return (
    <div ref={ref} data-reveal-stagger className={cn('group/bento', className)}>
      {children}
    </div>
  );
}

interface BentoCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * One bento cell: paper-raised card with a corner tick, plus the border light and
 * wash that `BentoGrid` moves. A `group/card`, so content can react to hovering it.
 */
export function BentoCard({ children, className }: BentoCardProps) {
  const { canHover, reducedMotion } = useSafeMotion();
  const lit = canHover && !reducedMotion;

  return (
    <article
      data-bento-card
      className={cn('group/card relative isolate rounded-3xl border border-ink/10 bg-paper-raised', className)}
    >
      {lit && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100"
          >
            <span
              data-bento-wash
              className="absolute left-0 top-0 will-change-transform"
              style={{ width: WASH, height: WASH, background: 'radial-gradient(circle closest-side, rgba(31,110,82,0.075), transparent)' }}
            />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100"
            style={RING_MASK}
          >
            <span
              data-bento-ring
              className="absolute left-0 top-0 will-change-transform"
              style={{ width: RING, height: RING, background: 'radial-gradient(circle closest-side, rgba(31,110,82,0.7), transparent)' }}
            />
          </span>
        </>
      )}
      <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-3 w-3 border-r border-t border-ink/25" />
      {children}
    </article>
  );
}

/** Mono index badge used on bento and principle cards: `[01]` in a pill. */
export function IndexPill({ index, className }: { index: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-ink/10 bg-paper px-2 py-0.5 font-mono text-xs text-signal-deep',
        className,
      )}
    >
      [{index}]
    </span>
  );
}
