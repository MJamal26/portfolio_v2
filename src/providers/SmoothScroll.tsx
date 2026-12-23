import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useSafeMotion } from '@/hooks/useSafeMotion';

/** Height of the fixed nav, so anchor jumps don't land underneath it. */
const NAV_OFFSET = -80;

const expoOut = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));
const syncScrollTrigger = () => ScrollTrigger.update();

/**
 * The one Lenis instance for the whole app, driven by GSAP's ticker so scrolling and
 * animations share a single clock. Anywhere below, `useLenis()` returns the instance
 * for `scrollTo()`, `stop()` and `start()`. Never call `window.scrollTo` directly.
 *
 * With reduced motion, wheel scrolling is native and anchor jumps are instant.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const { reducedMotion } = useSafeMotion();

  useEffect(() => {
    const tick = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33); // GSAP's default
    };
  }, []);

  // Web fonts change text metrics, so re-measure trigger positions once they have loaded.
  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        duration: 1.2,
        easing: expoOut,
        smoothWheel: !reducedMotion,
        anchors: { offset: NAV_OFFSET, immediate: reducedMotion },
      }}
    >
      <ScrollSync />
      {children}
    </ReactLenis>
  );
}

/** Keeps ScrollTrigger in step with Lenis, and starts each new route at the top. */
function ScrollSync() {
  const lenis = useLenis(syncScrollTrigger);
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);

  return null;
}
