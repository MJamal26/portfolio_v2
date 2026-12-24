import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { useScrollLock } from '@/hooks/useScrollLock';
import { gsap, useGSAP } from '@/lib/gsap';
import { ease } from '@/lib/motion-tokens';
import { beginIntro, finishIntro, introPlaysOnLoad, onReplayRequest } from '@/lib/intro';
import { sakuga } from '@/lib/sakugaFx';
import { NOISE_TEXTURE } from '@/lib/textures';
import { heroConfig } from '@/config';
import { LiveClock } from '@/components/nav/LiveClock';

type Run = 'load' | 'replay';

/** Longest the loader waits (after its first beat) for fonts and the hero portrait. */
const GATE_CAP_MS = 500;
/** Normal exit, and the fast one used when the visitor skips. */
const EXIT_SECONDS = 0.55;
const SKIP_EXIT_SECONDS = 0.26;
/** Entrances start this long before the shutters finish opening, so the two overlap. */
const HANDOFF_LEAD = 0.25;

/* MJ monogram on a 132 × 68 grid: the M, the J's top bar, then the J's stem and hook. */
const MONOGRAM = ['M6 62V6l29 36L64 6v56', 'M84 6h42', 'M112 6v38a18 18 0 0 1-36 0'];
const DRAW_SECONDS = [0.3, 0.1, 0.2];

/* Topographic lines drawn across each shutter (1440 × 450 each). */
const CONTOURS = {
  top: [
    'M-20 292C236 214 430 376 724 296s466-96 736-14',
    'M-20 372C302 326 520 438 822 368s404-66 638-6',
  ],
  bottom: [
    'M-20 84c268 70 496-66 780 14s438 82 700-24',
    'M-20 168c330 52 584-62 880 10s384 64 600-22',
  ],
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Resolves once the hero portrait (if this page has one) is decoded and ready to paint. */
function portraitReady(): Promise<unknown> {
  const img = document.querySelector<HTMLImageElement>('img[data-hero-img]');
  return img ? img.decode().catch(() => undefined) : Promise.resolve();
}

function Shutter({ side }: { side: 'top' | 'bottom' }) {
  const isTop = side === 'top';
  // The arch hangs off the shutter's inner edge and only shows while the shutters move.
  const arch = isTop ? 'M0 0h1440Q720 96 0 0Z' : 'M0 48h1440Q720-48 0 48Z';
  // A crescent just below the arch's curve (no straight edge, so no hairline at the seam).
  const band = isTop ? 'M0 0Q720 96 1440 0Q720 112 0 0Z' : 'M0 48Q720-48 1440 48Q720-64 0 48Z';
  const edge = isTop ? 'top-full origin-top' : 'bottom-full origin-bottom';

  return (
    <div data-shutter={side} className={`absolute inset-x-0 h-[50.5dvh] bg-forest-dark ${isTop ? 'top-0' : 'bottom-0'}`}>
      <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: NOISE_TEXTURE }} />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 450" preserveAspectRatio="xMidYMid slice" fill="none">
        {CONTOURS[side].map((d) => (
          <path key={d} data-contour d={d} pathLength={1} stroke="#2a3a34" strokeWidth={1.5} strokeDasharray={1} strokeDashoffset={1} />
        ))}
      </svg>
      <svg data-arch-band className={`absolute inset-x-0 h-12 w-full scale-y-0 ${edge}`} viewBox="0 0 1440 48" preserveAspectRatio="none">
        <path d={band} fill="#c8f53b" />
      </svg>
      <svg data-arch className={`absolute inset-x-0 h-12 w-full scale-y-0 ${edge}`} viewBox="0 0 1440 48" preserveAspectRatio="none">
        <path d={arch} fill="#0d1310" />
      </svg>
    </div>
  );
}

/**
 * Intro loader (~1.75 s) on every full load of the home page, never under reduced motion.
 *
 * Four beats: the MJ monogram draws while a counter runs to 78 and waits (capped) for
 * fonts and the hero portrait; the counter snaps to 100; the monogram punches with a
 * cel spark while a signal seam splits the screen; the shutters part. Entrances are
 * released `HANDOFF_LEAD` before the shutters finish. Click, tap, Esc, Enter or Space
 * skips. `replayIntro()` (footer) closes the shutters over the page and plays it again
 * from the top of the page.
 *
 * Sits at z-75: above the nav (z-50) and menu (z-70), below the Sakuga canvas (z-80) so
 * the boot spark draws on top of it.
 */
export default function PageLoader() {
  const [run, setRun] = useState<Run | null>(introPlaysOnLoad ? 'load' : null);
  const rootRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  useScrollLock(run !== null);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useEffect(() => onReplayRequest(() => setRun((current) => current ?? 'replay')), []);

  useEffect(() => {
    if (!run) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' && event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      skipRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run]);

  useGSAP(
    (_, contextSafe) => {
      const root = rootRef.current;
      if (!run || !root || !contextSafe) return;
      const q = gsap.utils.selector(root);
      const [top] = q('[data-shutter="top"]');
      const [bottom] = q('[data-shutter="bottom"]');
      const stage = q('[data-stage]');
      const seam = q('[data-seam]');
      const mono = root.querySelector<SVGSVGElement>('[data-mono]');
      const tip = root.querySelector<SVGCircleElement>('[data-mono-tip]');
      const strokes = Array.from(root.querySelectorAll<SVGPathElement>('[data-mono-path]'));
      const countEl = root.querySelector('[data-count]');
      const leadEl = root.querySelector('[data-count-lead]');
      const phaseEl = root.querySelector('[data-phase]');
      if (!mono || !tip || !countEl || !leadEl || !phaseEl) return;
      const bar = q('[data-bar]');

      const gate = Promise.all([document.fonts?.ready, portraitReady()]);
      let covered = run === 'load';
      let exiting = false;

      const finish = () => {
        setRun(null);
        if (run === 'replay') {
          // Start keyboard navigation from the top of the page the visitor now sees.
          document.querySelector<HTMLElement>('[data-intro-focus]')?.focus({ preventScroll: true });
        }
      };

      const exit = (seconds: number) =>
        gsap
          .timeline({ onComplete: finish })
          .to(top, { yPercent: -104, duration: seconds, ease: ease.signature }, 0)
          .to(bottom, { yPercent: 104, duration: seconds, ease: ease.signature }, 0)
          .to(seam, { autoAlpha: 0, duration: seconds * 0.4 }, 0)
          // The arches flex out and back while the shutters travel; the signal band trails them.
          .to(q('[data-arch]'), { scaleY: 1, duration: seconds / 2, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
          .to(q('[data-arch-band]'), { scaleY: 1, duration: seconds / 2, ease: 'power2.out', yoyo: true, repeat: 1 }, 0.06)
          .call(finishIntro, [], Math.max(0, seconds - HANDOFF_LEAD));

      const tl = gsap.timeline();

      if (run === 'replay') {
        gsap.set(top, { yPercent: -104 });
        gsap.set(bottom, { yPercent: 104 });
        gsap.set(stage, { autoAlpha: 0 });
        tl.to([top, bottom], { yPercent: 0, duration: 0.5, ease: ease.inOut })
          .call(() => {
            covered = true;
            lenisRef.current?.scrollTo(0, { immediate: true, force: true });
            beginIntro();
          })
          .to(stage, { autoAlpha: 1, duration: 0.2 });
      }

      // Beat 1: draw the monogram and run the counter to 78.
      const count = { value: 0 };
      const showCount = () => {
        const digits = String(Math.round(count.value)).padStart(3, '0');
        const lead = digits.match(/^0+(?=\d)/)?.[0] ?? '';
        leadEl.textContent = lead;
        countEl.textContent = digits.slice(lead.length);
      };
      const phase = (text: string) => () => {
        phaseEl.textContent = text;
      };

      tl.addLabel('beat1')
        .to(q('[data-contour]'), { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out', stagger: 0.12 }, 'beat1')
        .to(count, { value: 78, duration: 0.6, ease: 'power1.inOut', onUpdate: showCount }, 'beat1')
        .to(bar, { scaleX: 0.78, duration: 0.6, ease: 'power1.inOut' }, 'beat1')
        .call(phase('INIT // CORE'), [], 'beat1')
        .call(phase('MOUNT // MOTION'), [], 'beat1+=0.25')
        .call(phase('SYNC // FONTS'), [], 'beat1+=0.5')
        .to(q('[data-skip]'), { autoAlpha: 1, duration: 0.3 }, 'beat1+=0.35');

      let at = 0;
      strokes.forEach((path, i) => {
        const length = path.getTotalLength();
        const draw = { progress: 0 };
        tl.to(
          draw,
          {
            progress: 1,
            duration: DRAW_SECONDS[i],
            ease: 'none',
            onUpdate: () => {
              path.style.strokeDashoffset = String(1 - draw.progress);
              const point = path.getPointAtLength(draw.progress * length);
              tip.setAttribute('cx', String(point.x));
              tip.setAttribute('cy', String(point.y));
            },
          },
          `beat1+=${at}`,
        );
        at += DRAW_SECONDS[i];
      });

      // Hold until fonts and the portrait are ready, but never longer than the cap.
      tl.addPause('beat1+=0.6', () => {
        Promise.race([gate, wait(GATE_CAP_MS)]).then(() => {
          if (!exiting) tl.play();
        });
      });

      // Snap to 100.
      tl.addLabel('snap', 'beat1+=0.6')
        .to(count, { value: 100, duration: 0.28, ease: 'power2.out', onUpdate: showCount }, 'snap')
        .to(bar, { scaleX: 1, duration: 0.28, ease: 'power2.out' }, 'snap')
        .call(phase('READY'), [], 'snap');

      // Beat 2: punch, spark and split.
      tl.addLabel('beat2', 'snap+=0.28')
        .to(mono, { scale: 1.07, duration: 0.09, ease: 'power2.out', yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, 'beat2')
        .to(mono, { color: '#c8f53b', duration: 0.06, yoyo: true, repeat: 1 }, 'beat2')
        .to(tip, { autoAlpha: 0, duration: 0.15 }, 'beat2')
        .call(() => sakuga.bootSpark(mono), [], 'beat2')
        .to(seam, { scaleX: 1, duration: 0.22, ease: 'power3.out' }, 'beat2');

      // Beat 3: the stage fades and the shutters part.
      tl.addLabel('beat3', 'beat2+=0.22')
        .call(() => {
          exiting = true;
        }, [], 'beat3')
        .to(stage, { autoAlpha: 0, duration: 0.2, ease: 'power1.in' }, 'beat3')
        .add(exit(EXIT_SECONDS), 'beat3+=0.08');

      skipRef.current = contextSafe(() => {
        if (exiting) return;
        exiting = true;
        tl.kill();
        if (!covered) {
          // A replay skipped before the shutters closed: open them again, nothing replays.
          gsap.to(top, { yPercent: -104, duration: SKIP_EXIT_SECONDS, ease: ease.inOut });
          gsap.to(bottom, { yPercent: 104, duration: SKIP_EXIT_SECONDS, ease: ease.inOut, onComplete: () => setRun(null) });
          return;
        }
        gsap.to(stage, { autoAlpha: 0, duration: 0.12 });
        exit(SKIP_EXIT_SECONDS);
      });
    },
    { scope: rootRef, dependencies: [run] },
  );

  if (!run) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      onClick={() => skipRef.current()}
      className="fixed inset-0 z-[75] h-[100dvh] w-full cursor-pointer select-none overflow-hidden"
    >
      <Shutter side="top" />
      <Shutter side="bottom" />

      <div data-seam className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 scale-x-0 bg-signal" />

      <div data-stage className="absolute inset-0 flex flex-col justify-between px-6 py-6 text-paper md:px-12 md:py-8">
        <div className="flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/60">
          <span>
            <span className="text-signal">[00]</span> {heroConfig.name}
          </span>
          <span>
            Chennai · <LiveClock /> IST
          </span>
        </div>

        {/* The seam runs through the gap: monogram above it, counter below. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-1/2 flex justify-center pb-7">
          <svg data-mono viewBox="0 0 132 68" className="w-[clamp(132px,18vw,200px)] overflow-visible text-paper" fill="none">
            {MONOGRAM.map((d) => (
              <path key={`ghost-${d}`} d={d} stroke="#f4f4ed" strokeOpacity={0.12} strokeWidth={4} />
            ))}
            {MONOGRAM.map((d) => (
              <path
                key={d}
                data-mono-path
                d={d}
                pathLength={1}
                stroke="currentColor"
                strokeWidth={4}
                strokeDasharray={1}
                strokeDashoffset={1}
              />
            ))}
            <circle data-mono-tip cx={6} cy={62} r={3} fill="#c8f53b" className="[filter:drop-shadow(0_0_6px_#c8f53b)]" />
          </svg>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-1/2 flex flex-col items-center pt-6">
          <p
            className="relative font-sans font-extrabold leading-none tracking-[-0.04em] tabular-nums"
            style={{ fontSize: 'clamp(3rem, 11vw, 6.5rem)' }}
          >
            {/* Always three tabular digits (leading zeros dimmed), so the width never changes. */}
            <span data-count-lead className="text-paper/20">
              00
            </span>
            <span data-count>0</span>
            {/* Out of the line box, so the font swap cannot change the counter's height. */}
            <span className="absolute left-full top-[0.02em] ml-1 text-[0.36em] leading-none text-signal">%</span>
          </p>
          <div className="mt-5 h-px w-[min(70vw,320px)] bg-paper/15">
            <div data-bar className="h-full origin-left scale-x-0 bg-signal" />
          </div>
          <p data-phase className="mt-4 w-[20ch] text-center font-mono text-[11px] tracking-[0.2em] text-paper/60">
            INIT // CORE
          </p>
        </div>

        <p data-skip className="invisible text-center font-mono text-[11px] uppercase tracking-[0.18em] text-paper/55 opacity-0">
          <span className="md:hidden">Tap to skip</span>
          <span className="hidden md:inline">Click or press Esc to skip</span>
        </p>
      </div>
    </div>
  );
}
