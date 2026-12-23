import { useEffect, useRef } from 'react';
import { useLenis } from 'lenis/react';

const IDLE_MS = 500;

/**
 * Thin page-progress rail on the right edge (desktop). Shows while scrolling and
 * fades out after half a second of stillness. `mix-blend-mode: difference` keeps
 * it visible on both dark and light sections. Purely decorative.
 */
export function ScrollRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef(0);

  useLenis((lenis) => {
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!rail || !thumb) return;
    thumb.style.transform = `scaleY(${lenis.progress})`;
    if (!lenis.isScrolling) return;
    rail.style.opacity = '1';
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      rail.style.opacity = '0';
    }, IDLE_MS);
  });

  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  return (
    <div
      ref={railRef}
      aria-hidden="true"
      className="pointer-events-none fixed right-3 top-[20vh] z-40 hidden h-[60vh] w-1 overflow-hidden rounded-full bg-paper/25 opacity-0 mix-blend-difference transition-opacity duration-300 md:block"
    >
      <div
        ref={thumbRef}
        className="h-full w-full origin-top rounded-full bg-paper"
        style={{ transform: 'scaleY(0)' }}
      />
    </div>
  );
}
