import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { useInView } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { categoryLabel, isTeamProject, type Project } from '@/data/projects';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { gsap } from '@/lib/gsap';
import { sakuga } from '@/lib/sakugaFx';
import { cn } from '@/lib/utils';
import { ProjectPreview } from './ProjectPreview';

interface ProjectCardProps {
  project: Project;
  onOpen: () => void;
  /** `wide` puts the preview beside the text from `lg` (for browser previews). */
  layout?: 'stacked' | 'wide';
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

/** Tilt limits in degrees. Wide cards tilt less so their far edge does not swing. */
const TILT = { stacked: { x: 4.5, y: 5.5 }, wide: { x: 3, y: 3 } };
/** How far the device drifts against the tilt, in px. */
const PARALLAX = 8;
/** Diameter of the glare, in px. */
const GLARE = 560;

/** 1px lime ring lit near the pointer: a radial gradient masked down to the border. */
const BORDER_LIGHT: CSSProperties = {
  padding: 1,
  background: 'radial-gradient(260px circle at var(--px, 50%) var(--py, 50%), rgba(200,245,59,0.8), transparent 70%)',
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  maskComposite: 'exclude',
};

const BRACKETS = [
  'left-3 top-3 border-l-2 border-t-2 [@media(hover:hover)]:group-hover:-translate-x-[3px] [@media(hover:hover)]:group-hover:-translate-y-[3px]',
  'right-3 top-3 border-r-2 border-t-2 [@media(hover:hover)]:group-hover:translate-x-[3px] [@media(hover:hover)]:group-hover:-translate-y-[3px]',
  'bottom-3 left-3 border-b-2 border-l-2 [@media(hover:hover)]:group-hover:-translate-x-[3px] [@media(hover:hover)]:group-hover:translate-y-[3px]',
  'bottom-3 right-3 border-b-2 border-r-2 [@media(hover:hover)]:group-hover:translate-x-[3px] [@media(hover:hover)]:group-hover:translate-y-[3px]',
];

/**
 * Mouse-driven depth for a card: the inner shell tilts toward the pointer, the device
 * drifts the other way, and the border light and glare follow it. The outer element
 * (the hit area) never moves. Everything is a transform or a small isolated layer.
 */
function useCardTilt(ref: RefObject<HTMLElement | null>, enabled: boolean, wide: boolean) {
  useEffect(() => {
    const card = ref.current;
    const shell = card?.querySelector<HTMLElement>('[data-card-shell]');
    const device = card?.querySelector<HTMLElement>('[data-card-device]');
    const light = card?.querySelector<HTMLElement>('[data-card-light]');
    const glare = card?.querySelector<HTMLElement>('[data-card-glare]');
    if (!enabled || !card || !shell || !device || !light || !glare) return;

    const limit = wide ? TILT.wide : TILT.stacked;
    gsap.set(shell, { transformPerspective: 1100 });
    const tilt = { duration: 0.6, ease: 'power3.out' };
    const rx = gsap.quickTo(shell, 'rotationX', tilt);
    const ry = gsap.quickTo(shell, 'rotationY', tilt);
    const dx = gsap.quickTo(device, 'x', tilt);
    const dy = gsap.quickTo(device, 'y', tilt);

    let frame = 0;
    let px = 0;
    let py = 0;
    let w = 1;
    let h = 1;
    const apply = () => {
      frame = 0;
      const nx = px / w - 0.5;
      const ny = py / h - 0.5;
      rx(-ny * 2 * limit.x);
      ry(nx * 2 * limit.y);
      dx(-nx * 2 * PARALLAX);
      dy(-ny * 2 * PARALLAX);
      light.style.setProperty('--px', `${px}px`);
      light.style.setProperty('--py', `${py}px`);
      glare.style.transform = `translate3d(${px - GLARE / 2}px, ${py - GLARE / 2}px, 0)`;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      w = r.width || 1;
      h = r.height || 1;
      px = event.clientX - r.left;
      py = event.clientY - r.top;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      rx(0);
      ry(0);
      dx(0);
      dy(0);
    };

    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    return () => {
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(frame);
      gsap.killTweensOf([shell, device]);
      gsap.set([shell, device], { clearProps: 'transform' });
    };
  }, [ref, enabled, wide]);
}

/**
 * Project card on a dark surface: device preview, meta, title, summary and a
 * "Case study" button that covers the whole card. With a mouse the inner shell
 * tilts toward the pointer with a lime border catch, a glare and corner brackets
 * that open out; the outer card (the hit area) stays put. The screen's idle loops
 * play on hover, or while the card is in view on touch screens.
 */
export function ProjectCard({ project, onOpen, layout = 'stacked', headingLevel = 'h3', className }: ProjectCardProps) {
  const ref = useRef<HTMLElement>(null);
  const { canHover, reducedMotion } = useSafeMotion();
  const inView = useInView(ref, { amount: 0.65 });
  const Heading = headingLevel;
  const wide = layout === 'wide';
  const phone = project.deviceType === 'phone';
  const pointerFx = canHover && !reducedMotion;
  useCardTilt(ref, pointerFx, wide);

  return (
    <article
      ref={ref}
      data-project-card
      className={cn(
        'group relative flex rounded-3xl',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal has-[:focus-visible]:ring-offset-4 has-[:focus-visible]:ring-offset-forest-dark',
        className,
      )}
    >
      <div
        data-card-shell
        className={cn(
          'relative flex w-full flex-col overflow-hidden rounded-3xl border border-paper/10 bg-forest-mid transition-colors duration-300 [@media(hover:hover)]:group-hover:border-paper/20',
          wide && 'lg:grid lg:grid-cols-2',
        )}
      >
        {pointerFx && (
          <>
            <span
              data-card-light
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-3xl opacity-0 transition-opacity duration-300 will-change-transform group-hover:opacity-100"
              style={BORDER_LIGHT}
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-3xl">
              <span
                data-card-glare
                className="absolute left-0 top-0 opacity-0 transition-opacity duration-300 will-change-transform group-hover:opacity-100"
                style={{
                  width: GLARE,
                  height: GLARE,
                  background: 'radial-gradient(circle closest-side, rgba(244,244,237,0.07), transparent)',
                }}
              />
            </span>
          </>
        )}

        <div
          data-cursor-pill
          className={cn(
            'relative overflow-hidden bg-gradient-to-b from-forest-light/50 to-forest-mid',
            wide ? 'aspect-[16/11] lg:order-2 lg:aspect-auto lg:min-h-[26rem]' : 'aspect-square sm:aspect-[5/4] lg:aspect-auto lg:h-[26rem]',
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(rgba(244,244,237,0.06)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]"
          />
          {BRACKETS.map((place) => (
            <span
              key={place}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute z-[1] h-4 w-4 border-signal/0 transition-[transform,border-color] duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] [@media(hover:hover)]:group-hover:border-signal/70',
                place,
              )}
            />
          ))}
          <div className="absolute inset-0 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:-translate-y-2">
            <div data-card-device className="absolute inset-0">
              {phone ? (
                <div className="absolute left-1/2 top-[9%] h-[112%] -translate-x-1/2">
                  <ProjectPreview project={project} active={!canHover && inView} className="h-full w-auto" />
                </div>
              ) : (
                <div className="absolute left-[8%] top-[12%] w-[118%]">
                  <ProjectPreview project={project} active={!canHover && inView} />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6 md:p-8">
          <p className="font-mono text-xs text-paper/60">
            <span className="text-signal">[{project.index}]</span> {categoryLabel(project.category)}
            {project.year && <span className="tabular-nums"> · {project.year}</span>}
            {isTeamProject(project) && <span> · Team project</span>}
          </p>
          <Heading className="mt-3 text-2xl font-bold tracking-[-0.025em] md:text-3xl">{project.title}</Heading>
          <p className="mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-paper/70 md:text-base">
            {project.summary}
          </p>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-6">
            <p className="font-mono text-xs text-paper/60">{project.tech.join(' · ')}</p>
            <button
              type="button"
              onClick={(event) => {
                sakuga.kira(event.currentTarget);
                onOpen();
              }}
              aria-haspopup="dialog"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-paper/20 px-4 text-sm font-semibold transition-colors duration-300 after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none [@media(hover:hover)]:group-hover:border-signal [@media(hover:hover)]:group-hover:bg-signal [@media(hover:hover)]:group-hover:text-forest-dark"
            >
              <span className="slot-roll">
                <span>Case study</span>
              </span>
              <span className="sr-only">: {project.title}</span>
              <span aria-hidden="true" className="relative h-4 w-4 overflow-hidden">
                <ArrowUpRight
                  className="absolute inset-0 h-4 w-4 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] [@media(hover:hover)]:group-hover:-translate-y-4 [@media(hover:hover)]:group-hover:translate-x-4"
                  strokeWidth={1.75}
                />
                <ArrowUpRight
                  className="absolute inset-0 h-4 w-4 -translate-x-4 translate-y-4 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:translate-y-0"
                  strokeWidth={1.75}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
