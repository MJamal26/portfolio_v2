import { useEffect } from 'react';
import { useLenis } from 'lenis/react';

/** Components currently holding the page lock. */
let holders = 0;

/**
 * Locks page scrolling while `active` is true. Use it for every overlay (loader,
 * menu, modals, sheets) instead of calling `lenis.stop()` directly.
 *
 * The lock is reference-counted, so stacked overlays only release the page when
 * the last one closes. It works through Lenis: `stop()` adds `lenis-stopped`, which
 * clips `<html>` and so blocks wheel, touch and keyboard scrolling. Programmatic
 * scrolling still works by design (menu links call `lenis.scrollTo(..., { force: true })`).
 */
export function useScrollLock(active: boolean) {
  const lenis = useLenis();

  useEffect(() => {
    if (!active || !lenis) return;
    holders += 1;
    lenis.stop();
    return () => {
      holders -= 1;
      if (holders === 0) lenis.start();
    };
  }, [active, lenis]);
}
