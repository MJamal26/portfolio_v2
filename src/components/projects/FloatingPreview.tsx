import { useEffect, useRef, useState } from 'react';
import type { Project } from '@/data/projects';
import { gsap } from '@/lib/gsap';
import { subscribePointer } from '@/lib/pointer';
import { ProjectPreview } from './ProjectPreview';

const OFFSET = 32;
const MARGIN = 16;

/**
 * Desktop-only preview card that trails the cursor while a project row is
 * hovered, opening and closing as an elliptical iris. Render it only for a fine
 * pointer without reduced motion; it is decorative (the rows carry the content).
 */
export function FloatingPreview({ project }: { project: Project | null }) {
  const ref = useRef<HTMLDivElement>(null);
  // Keep the last project inside while the iris closes.
  const [shown, setShown] = useState(project);
  if (project && project !== shown) setShown(project);
  // No position until the cursor first moves. A row can be "hovered" with no
  // pointermove yet (the page scrolls under a still cursor, keyboard scrolling),
  // and the card would otherwise open at the top-left corner.
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    let first = true;
    return subscribePointer(({ x, y }) => {
      const { offsetWidth: w, offsetHeight: h } = el;
      // Right of the cursor, flipping left near the edge; vertically centred, kept on screen.
      const left = x + OFFSET + w > window.innerWidth - MARGIN ? x - OFFSET - w : x + OFFSET;
      const top = Math.min(Math.max(y - h / 2, MARGIN), window.innerHeight - h - MARGIN);
      if (first) {
        // Start at the cursor rather than gliding in from the corner.
        first = false;
        xTo(left, left);
        yTo(top, top);
        setPlaced(true);
        return;
      }
      xTo(left);
      yTo(top);
    });
  }, []);

  const visible = project !== null && placed;
  const phone = shown?.deviceType === 'phone';

  return (
    <div ref={ref} data-floating-preview aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-40 w-[18rem]">
      <div
        className="grid h-[20rem] place-items-center overflow-hidden rounded-3xl border border-paper/10 bg-forest-mid p-5 shadow-[0_30px_80px_-20px_rgba(13,19,16,0.8)] transition-[clip-path,opacity] duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)]"
        style={{
          clipPath: visible ? 'ellipse(80% 80% at 50% 50%)' : 'ellipse(0% 0% at 50% 50%)',
          opacity: visible ? 1 : 0,
        }}
      >
        {shown && <ProjectPreview project={shown} className={phone ? 'h-[17.5rem] w-auto' : 'w-full'} />}
      </div>
    </div>
  );
}
