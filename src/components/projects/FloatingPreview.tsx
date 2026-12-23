import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/data/projects';
import { gsap } from '@/lib/gsap';
import { bezier } from '@/lib/motion-tokens';
import { subscribePointer } from '@/lib/pointer';
import { ProjectPreview } from './ProjectPreview';

const OFFSET = 32;
const MARGIN = 16;
/** Lean limits from pointer velocity, in degrees. */
const MAX_ROTATE = 11;
const MAX_SKEW = 4;
/** Degrees per px/ms of pointer speed. */
const ROTATE_GAIN = 4;
const SKEW_GAIN = 1.6;
/** The card straightens up once the pointer has been still this long. */
const SETTLE_MS = 80;

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/** Next screen slides in from the direction of travel through the list. */
const reel = {
  enter: (dir: number) => ({ y: `${dir * 38}%`, opacity: 0 }),
  center: { y: '0%', opacity: 1 },
  exit: (dir: number) => ({ y: `${dir * -38}%`, opacity: 0 }),
};

interface FloatingPreviewProps {
  project: Project | null;
  /** Position of `project` in the list, so moving down the list rolls the reel down. */
  order: number;
}

/**
 * Desktop-only preview card that trails the cursor while a project row is hovered.
 * It opens and closes as an elliptical iris (closing faster), leans with the
 * pointer's speed and straightens when it stops, and rolls to the next screen in
 * the direction you move through the list. Render it only for a fine pointer
 * without reduced motion; it is decorative (the rows carry the content).
 */
export function FloatingPreview({ project, order }: FloatingPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const leanRef = useRef<HTMLDivElement>(null);
  // Keep the last project inside while the iris closes, and remember which way the list moved.
  const [shown, setShown] = useState({ project, order, dir: 1 });
  if (project && project !== shown.project) {
    setShown({ project, order, dir: order >= shown.order ? 1 : -1 });
  }
  // No position until the cursor first moves. A row can be "hovered" with no
  // pointermove yet (the page scrolls under a still cursor, keyboard scrolling),
  // and the card would otherwise open at the top-left corner.
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const lean = leanRef.current;
    if (!el || !lean) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    const rotateTo = gsap.quickTo(lean, 'rotation', { duration: 0.45, ease: 'power3' });
    const skewTo = gsap.quickTo(lean, 'skewY', { duration: 0.45, ease: 'power3' });
    let first = true;
    let last = { x: 0, y: 0, t: 0 };
    let settle = 0;
    const unsubscribe = subscribePointer(({ x, y }) => {
      const { offsetWidth: w, offsetHeight: h } = el;
      // Right of the cursor, flipping left near the edge; vertically centred, kept on screen.
      const left = x + OFFSET + w > window.innerWidth - MARGIN ? x - OFFSET - w : x + OFFSET;
      const top = Math.min(Math.max(y - h / 2, MARGIN), window.innerHeight - h - MARGIN);
      const now = performance.now();
      if (first) {
        // Start at the cursor rather than gliding in from the corner.
        first = false;
        last = { x, y, t: now };
        xTo(left, left);
        yTo(top, top);
        setPlaced(true);
        return;
      }
      xTo(left);
      yTo(top);
      const dt = Math.max(8, now - last.t);
      rotateTo(clamp(((x - last.x) / dt) * ROTATE_GAIN, MAX_ROTATE));
      skewTo(clamp(((y - last.y) / dt) * SKEW_GAIN, MAX_SKEW));
      last = { x, y, t: now };
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        rotateTo(0);
        skewTo(0);
      }, SETTLE_MS);
    });
    return () => {
      unsubscribe();
      window.clearTimeout(settle);
      gsap.killTweensOf([el, lean]);
    };
  }, []);

  const visible = project !== null && placed;
  const current = shown.project;
  const phone = current?.deviceType === 'phone';

  return (
    <div ref={ref} data-floating-preview aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-40 w-[18rem]">
      <div ref={leanRef}>
        <div
          className="relative h-[21rem] overflow-hidden rounded-3xl border border-signal/30 bg-forest-mid shadow-[0_30px_80px_-20px_rgba(13,19,16,0.8)] transition-[clip-path,opacity] [transition-timing-function:cubic-bezier(0.65,0.05,0,1)]"
          style={{
            clipPath: visible ? 'ellipse(80% 80% at 50% 50%)' : 'ellipse(0% 0% at 50% 50%)',
            opacity: visible ? 1 : 0,
            transitionDuration: visible ? '500ms' : '260ms',
          }}
        >
          <AnimatePresence initial={false} custom={shown.dir}>
            {current && (
              <motion.div
                key={current.id}
                custom={shown.dir}
                variants={reel}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: bezier.signature }}
                className="absolute inset-x-0 bottom-10 top-0 grid place-items-center p-5"
              >
                <ProjectPreview project={current} active={visible} className={phone ? 'h-[16rem] w-auto' : 'w-full'} />
              </motion.div>
            )}
          </AnimatePresence>
          {current && (
            <div className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-between gap-3 border-t border-paper/10 bg-forest-dark/85 px-4 font-mono text-[11px] text-paper/75">
              <span className="truncate">
                <span className="text-signal">[{current.index}]</span> {current.title}
              </span>
              <span className="flex shrink-0 items-center gap-1 text-paper">
                Open
                <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
