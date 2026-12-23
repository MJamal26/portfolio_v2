import { lazy, Suspense, useEffect, useState, type ComponentProps } from 'react';

const load = () => import('./CaseStudySheet');
const CaseStudySheet = lazy(() => load().then((m) => ({ default: m.CaseStudySheet })));

/**
 * The case-study sheet (Radix dialog + vaul) loaded as its own chunk. The chunk is
 * fetched when the browser is idle, so the first open is instant, and the sheet
 * mounts on first open and stays mounted for its close animation.
 */
export function LazyCaseStudySheet(props: ComponentProps<typeof CaseStudySheet>) {
  const [mounted, setMounted] = useState(false);
  if (props.index !== null && !mounted) setMounted(true);

  useEffect(() => {
    if (typeof window.requestIdleCallback !== 'function') {
      const timer = window.setTimeout(load, 2500);
      return () => window.clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(() => void load(), { timeout: 4000 });
    return () => window.cancelIdleCallback(idle);
  }, []);

  if (!mounted) return null;
  return (
    <Suspense fallback={null}>
      <CaseStudySheet {...props} />
    </Suspense>
  );
}
