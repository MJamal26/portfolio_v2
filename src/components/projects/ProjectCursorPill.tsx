import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { subscribePointer } from '@/lib/pointer';

/** Offset from the cursor tip, in px, so the native cursor stays visible. */
const OFFSET = 18;

type PillState = 'idle' | 'active' | 'pressed';

/**
 * "Case study" pill that trails the mouse while it is over a project card's preview
 * stage (`[data-cursor-pill]` inside `[data-project-card]`). The native cursor stays.
 * Decorative: the card's own button is the control. Render it only for a fine
 * pointer without reduced motion.
 */
export function ProjectCursorPill() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    let card: Element | null = null;
    let state: PillState = 'idle';
    let pressed = false;
    let placed = false;
    const setState = (next: PillState) => {
      if (next === state) return;
      state = next;
      el.dataset.state = next;
    };

    // The card's full-size button overlay is the event target everywhere on a card,
    // so find the card from the target and test the stage by its rectangle.
    const over = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      card = event.target instanceof Element ? event.target.closest('[data-project-card]') : null;
      if (!card) setState('idle');
    };
    const down = () => {
      pressed = true;
      if (state === 'active') setState('pressed');
    };
    const up = () => {
      pressed = false;
      if (state === 'pressed') setState('active');
    };

    const unsubscribe = subscribePointer(({ x, y }) => {
      if (!placed) {
        placed = true;
        gsap.set(el, { x: x + OFFSET, y: y + OFFSET });
      }
      xTo(x + OFFSET);
      yTo(y + OFFSET);
      const stage = card?.querySelector('[data-cursor-pill]');
      const r = stage?.getBoundingClientRect();
      const inside = Boolean(r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
      setState(inside ? (pressed ? 'pressed' : 'active') : 'idle');
    });

    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('pointerup', up, { passive: true });
    // Scrolling moves cards under a still cursor; hide until the pointer moves again.
    const hide = () => setState('idle');
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      unsubscribe();
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up);
      window.removeEventListener('scroll', hide);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" data-state="idle" className="group/pill pointer-events-none fixed left-0 top-0 z-40">
      <span className="flex origin-top-left scale-0 items-center gap-1.5 rounded-full bg-signal py-2 pl-3.5 pr-3 text-xs font-semibold text-forest-dark shadow-[0_10px_30px_-8px_rgba(200,245,59,0.45)] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] group-data-[state=active]/pill:scale-100 group-data-[state=pressed]/pill:scale-[0.92]">
        Case study
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.25} />
      </span>
    </div>
  );
}
