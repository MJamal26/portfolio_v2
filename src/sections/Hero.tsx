import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { distance, duration, ease, stagger } from '@/lib/motion-tokens';
import { heroConfig, profile } from '@/config';
import { MEDIA, useMediaQuery, useSafeMotion } from '@/hooks/useSafeMotion';
import { useFxMode } from '@/hooks/useFxMode';
import { onIntroDone, onIntroReplay } from '@/lib/intro';
import { whenIdle } from '@/lib/idle';
import { NOISE_TEXTURE } from '@/lib/textures';
import { cn } from '@/lib/utils';
import { SquashLink } from '@/components/fx/SquashLink';
import { CopyEmailPill } from '@/components/fx/CopyEmailPill';
import { HeroContours } from '@/components/hero/HeroContours';
import { HeroCrewTrigger } from '@/components/hero/HeroCrewTrigger';
import { HeroTelemetryCard } from '@/components/hero/HeroTelemetryCard';

// The WebGL layer is its own chunk, loaded only where it will run.
const HeroPortraitCanvas = lazy(() => import('@/components/hero/HeroPortraitCanvas'));

const prefersSaveData = () =>
  typeof navigator !== 'undefined' &&
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

type CanvasState = 'loading' | 'ready' | 'lost';

/**
 * Hero: four layers on a dark stage.
 * L0 glow, grain and static contour rings · L1 the name, set huge behind the figure ·
 * L2 the portrait (a plain <img>, then the WebGL canvas once it is ready) · L3 copy and
 * CTAs bottom-left, recent work and the alter-ego toggle bottom-right · the thunder button
 * for the AI-crew sequence top-right (D-23).
 *
 * The canvas starts after the intro, when the browser is idle, and only without reduced
 * motion, low power or Save-Data, and never on phones (there the hero keeps the plain
 * portrait and the static contour rings, and the alter-ego toggle is not shown). It takes
 * over drawing the portrait only after the entrance has finished, so the two never disagree
 * on where the figure is.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const { reducedMotion, lowPower, canHover } = useSafeMotion();
  const phone = useMediaQuery(MEDIA.phone);
  const [fxMode] = useFxMode();
  const { name, availability, roleBefore, roleItalic, roleAfter, intro, milestones, primaryCta, heroImage } = heroConfig;
  const [firstName, ...rest] = name.split(' ');
  const lastName = rest.join(' ');

  const canvasAllowed = !reducedMotion && !lowPower && !phone && !prefersSaveData();
  const [canvasWanted, setCanvasWanted] = useState(false);
  const [canvas, setCanvas] = useState<CanvasState>('loading');
  const [allowedBefore, setAllowedBefore] = useState(canvasAllowed);
  const [entranceDone, setEntranceDone] = useState(false);
  const [alter, setAlter] = useState(false);

  // A canvas that is turned off and on again must report ready again before it takes over.
  if (allowedBefore !== canvasAllowed) {
    setAllowedBefore(canvasAllowed);
    setCanvas('loading');
    setAlter(false);
  }

  const live = canvasAllowed && canvasWanted && canvas === 'ready';
  const handoff = live && entranceDone;

  useEffect(() => {
    if (!canvasAllowed) return;
    let cancelIdle = () => {};
    const cancelDone = onIntroDone(() => {
      cancelIdle = whenIdle(() => setCanvasWanted(true));
    });
    return () => {
      cancelDone();
      cancelIdle();
    };
  }, [canvasAllowed]);

  const onCanvasReady = useCallback(() => setCanvas('ready'), []);
  const onCanvasLost = useCallback(() => {
    setCanvas('lost');
    setAlter(false);
  }, []);
  const toggleAlter = useCallback(() => setAlter((on) => !on), []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Signal blocks wipe across each line of the name while its words rise out of masks.
        const split = SplitText.create(q('[data-hero-name]'), { type: 'words', mask: 'words', aria: 'auto' });
        const wipes = q('[data-hero-wipe]');
        const tl = gsap.timeline({ paused: true, onComplete: () => setEntranceDone(true) });
        tl.fromTo(
          wipes,
          { scaleX: 0, transformOrigin: '0% 50%' },
          { scaleX: 1, duration: duration.base, ease: ease.signature, stagger: 0.08 },
        )
          .set(wipes, { transformOrigin: '100% 50%' })
          .from(split.words, { yPercent: 110, duration: duration.reveal, ease: ease.out, stagger: stagger.base })
          .to(wipes, { scaleX: 0, duration: duration.base, ease: ease.signature, stagger: 0.08 }, '<')
          .from(
            q('[data-hero-rise]'),
            { autoAlpha: 0, y: distance.md, duration: duration.slow, ease: ease.out, stagger: stagger.tight },
            '-=0.55',
          )
          .from(q('[data-hero-portrait]'), { autoAlpha: 0, y: distance.lg, duration: duration.hero, ease: ease.out }, 0.1);

        // Wait for the intro (if any) so the entrance is actually seen; reset under a replay.
        let cancelWait = onIntroDone(() => tl.play());
        const offReplay = onIntroReplay(() => {
          cancelWait();
          tl.pause(0);
          setEntranceDone(false);
          cancelWait = onIntroDone(() => tl.play());
        });

        // Scroll depth: the name drifts up and dims; the copy lifts away a little faster.
        const scrub = { trigger: section, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(q('[data-hero-name-wrap]'), { yPercent: -14, opacity: 0.35, ease: 'none', scrollTrigger: scrub });
        gsap.to(q('[data-hero-copy]'), { yPercent: -10, ease: 'none', scrollTrigger: { ...scrub } });

        return () => {
          cancelWait();
          offReplay();
          split.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-name"
      data-intro-focus
      tabIndex={-1}
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-forest-dark text-paper outline-none"
    >
      {/* L0: glow, contour rings (until the canvas draws its own), grain. */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_48%_at_50%_45%,rgba(31,110,82,0.3),transparent_72%)]" />
        <HeroContours className={cn('absolute inset-0 h-full w-full transition-opacity duration-700', live && 'opacity-0')} />
        <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: NOISE_TEXTURE }} />
      </div>

      {/* L1 + L2: the name behind the figure. Stacked on phones, full-bleed from md. */}
      <div className="relative z-10 h-[calc(56svh+6.5rem)] shrink-0 sm:h-[calc(68svh+6.5rem)] md:absolute md:inset-0 md:h-auto">
        <div data-hero-name-wrap className="absolute inset-x-0 top-24 z-10 flex justify-center px-4 md:top-[10svh]">
          <h1
            id="hero-name"
            data-hero-name
            className="flex flex-col items-center text-center font-sans text-[clamp(3.1rem,15.5vw,5.2rem)] font-extrabold uppercase leading-[0.84] tracking-[-0.055em] text-paper/[0.92] md:text-[clamp(4.5rem,14vw,13rem)]"
          >
            <span className="relative block">
              {firstName}
              <span data-hero-wipe aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-signal" />
            </span>{' '}
            <span className="relative block">
              {lastName}
              <span data-hero-wipe aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-signal" />
            </span>
          </h1>
        </div>

        <div
          ref={slotRef}
          data-hero-portrait-slot
          className="absolute bottom-0 left-1/2 z-20 aspect-[1365/2048] h-[56svh] -translate-x-1/2 sm:h-[68svh] md:h-[86svh]"
        >
          <div data-hero-portrait className="h-full w-full">
            <img
              ref={imgRef}
              data-hero-img
              src={heroImage.src}
              srcSet={heroImage.srcSet}
              sizes={heroImage.sizes}
              alt={heroConfig.heroImageAlt}
              width={heroImage.width}
              height={heroImage.height}
              fetchPriority="high"
              className={cn(
                'h-full w-full object-contain object-bottom transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,#000_78%,transparent)]',
                handoff && 'opacity-0',
              )}
            />
          </div>
        </div>
      </div>

      {canvasAllowed && canvasWanted && canvas !== 'lost' && (
        <Suspense fallback={null}>
          <HeroPortraitCanvas
            slotRef={slotRef}
            imgRef={imgRef}
            portraitOn={handoff}
            alter={alter}
            halftone={fxMode === 'sakuga'}
            coarse={!canHover}
            onReady={onCanvasReady}
            onLost={onCanvasLost}
          />
        </Suspense>
      )}

      {/* L3: copy and CTAs bottom-left, recent work bottom-right, over a legibility scrim. */}
      <div className="relative z-30 mt-auto w-full md:absolute md:inset-x-0 md:bottom-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[44svh] bg-gradient-to-t from-forest-dark/95 via-forest-dark/55 to-transparent md:block"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-6 pb-10 pt-6 md:flex-row md:items-end md:justify-between md:px-12 md:pb-12">
          <div data-hero-copy className="md:max-w-[21rem] lg:max-w-sm xl:max-w-md">
            <p
              data-hero-rise
              className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-forest-dark/60 px-3 py-1.5 text-xs font-medium text-paper/85"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-signal" />
              </span>
              {availability}
            </p>

            <p
              data-hero-rise
              className="mt-4 text-balance text-[clamp(1.5rem,2.6vw,2.125rem)] font-semibold leading-tight tracking-[-0.025em]"
            >
              {roleBefore}
              <em className="font-serif font-normal italic tracking-[-0.01em] text-signal">{roleItalic}</em>
              {roleAfter}
            </p>

            <p data-hero-rise className="mt-3 text-pretty text-base leading-relaxed text-paper/70">
              {intro}
            </p>

            <div data-hero-rise className="mt-6 flex flex-wrap items-center gap-3">
              <SquashLink href={primaryCta.href}>{primaryCta.label}</SquashLink>
              <CopyEmailPill email={profile.email} />
            </div>
          </div>

          <div data-hero-rise className="w-full md:w-[18rem] lg:w-[19rem]">
            {/* The toggle shows wherever the canvas may run (not only once it is ready), so the
                card never grows after first paint. A press before then applies when it arrives. */}
            <HeroTelemetryCard
              items={milestones}
              alter={canvasAllowed && canvas !== 'lost' ? { on: alter, toggle: toggleAlter } : undefined}
            />
          </div>
        </div>
      </div>

      {/* Top-right, under the nav. On phones it sits just below the name's first line. */}
      <div className="pointer-events-none absolute inset-x-0 top-[9.5rem] z-40 md:top-24">
        <div className="mx-auto flex max-w-7xl justify-end px-6 md:px-12">
          <div data-hero-rise className="pointer-events-auto">
            <HeroCrewTrigger />
          </div>
        </div>
      </div>
    </section>
  );
}
