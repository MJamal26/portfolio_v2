import { useRef, type RefObject } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

interface KineticWordmarkProps {
  text: string;
  /** Element whose passage through the bottom of the viewport drives the rise. Defaults to the wordmark. */
  zoneRef?: RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * Giant decorative name at the very bottom of the page, as a faint ghost watermark. Its letters rise out of a mask
 * as the last stretch of the page scrolls in (scrubbed, so scrolling back lowers them),
 * and each letter lifts on hover. Decorative only: hidden from assistive tech.
 * With reduced motion it is simply there.
 */
export function KineticWordmark({ text, zoneRef, className }: KineticWordmarkProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          el.querySelectorAll('[data-wordmark-char]'),
          { yPercent: 105 },
          {
            yPercent: 0,
            ease: 'none',
            stagger: 0.03,
            scrollTrigger: {
              trigger: zoneRef?.current ?? el,
              start: 'top bottom',
              // A few px before the zone's bottom meets the viewport's, so the end is always reachable.
              end: 'bottom bottom+=4',
              scrub: 0.6,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <p
      ref={ref}
      aria-hidden="true"
      className={cn(
        'flex select-none justify-center overflow-hidden whitespace-nowrap supports-[overflow:clip]:overflow-clip px-4 pt-[0.12em] text-[clamp(2rem,10.2vw,10.5rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.05em] text-ink/[0.08]',
        className,
      )}
    >
      {Array.from(text).map((char, i) =>
        char === ' ' ? (
          <span key={i} className="w-[0.28em]" />
        ) : (
          <span key={i} data-wordmark-char className="inline-block">
            <span className="inline-block transition-[transform,color] duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] [@media(hover:hover)]:hover:text-signal-deep/40 motion-safe:[@media(hover:hover)]:hover:-translate-y-[0.07em]">
              {char}
            </span>
          </span>
        ),
      )}
    </p>
  );
}
