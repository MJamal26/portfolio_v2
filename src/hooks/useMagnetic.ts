import { useEffect, type RefObject } from 'react';
import { gsap } from '@/lib/gsap';
import { useSafeMotion } from '@/hooks/useSafeMotion';

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/**
 * Magnetic hover: while a mouse is over `ref`, the child matching `innerSelector` leans
 * up to `max` px toward the pointer. The element itself never moves, so its hit area
 * stays put. Also writes `--mx` / `--my` (pointer position in px) on the element for
 * local spotlights. Mouse only; off under reduced motion.
 */
export function useMagnetic(ref: RefObject<HTMLElement | null>, innerSelector: string, max: number) {
  const { canHover, reducedMotion } = useSafeMotion();

  useEffect(() => {
    const el = ref.current;
    const inner = el?.querySelector<HTMLElement>(innerSelector);
    if (!el || !inner || !canHover || reducedMotion) return;

    const xTo = gsap.quickTo(inner, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(inner, 'y', { duration: 0.5, ease: 'power3.out' });

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      xTo(clamp((event.clientX - (r.left + r.width / 2)) / (r.width / 2)) * max);
      yTo(clamp((event.clientY - (r.top + r.height / 2)) / (r.height / 2)) * max);
      el.style.setProperty('--mx', `${event.clientX - r.left}px`);
      el.style.setProperty('--my', `${event.clientY - r.top}px`);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.killTweensOf(inner);
      gsap.set(inner, { clearProps: 'transform' });
    };
  }, [ref, innerSelector, max, canHover, reducedMotion]);
}
