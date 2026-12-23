import type { RefObject } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { distance, duration, ease, scrollStart, stagger } from '@/lib/motion-tokens';

/**
 * Scroll reveals for everything marked inside `scope`:
 *
 *   <h2 data-reveal>…</h2>              rises and fades in as it enters the viewport
 *   <ul data-reveal-stagger>…</ul>      its direct children reveal one after another
 *
 * Nothing is hidden by CSS, so content stays visible if JavaScript fails. With
 * `prefers-reduced-motion: reduce` nothing is hidden or moved, and switching the OS
 * setting while the page is open reverts cleanly (gsap.matchMedia).
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            autoAlpha: 0,
            y: distance.lg,
            duration: duration.reveal,
            ease: ease.out,
            scrollTrigger: { trigger: el, start: scrollStart.reveal, once: true },
          });
        });

        root.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
          const items = Array.from(group.children);
          if (items.length === 0) return;
          gsap.from(items, {
            autoAlpha: 0,
            y: distance.lg,
            duration: duration.reveal,
            ease: ease.out,
            stagger: stagger.base,
            scrollTrigger: { trigger: group, start: scrollStart.group, once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope },
  );
}
