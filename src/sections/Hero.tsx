import { lazy, Suspense, useRef } from 'react';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { distance, duration, ease, stagger } from '@/lib/motion-tokens';
import { heroConfig, profile } from '@/config';
import { MEDIA, useSafeMotion } from '@/hooks/useSafeMotion';
import { deadZone, subscribePointer } from '@/lib/pointer';
import { onIntroDone } from '@/lib/intro';
import { SquashLink } from '@/components/fx/SquashLink';
import { CopyEmailPill } from '@/components/fx/CopyEmailPill';

// WebGL rays (OGL) load as their own chunk, and only when they will run (not under
// reduced motion or low power). The static glow shows until then and instead.
const LightRays = lazy(() => import('@/components/LightRays'));
const raysFallback = (
  <div className="h-full w-full bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,rgba(228,236,214,0.14),transparent_70%)]" />
);

const NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** Max pointer shift of the portrait, in px (desktop only). */
const DEPTH = { x: 16, y: 10 };

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion, lowPower } = useSafeMotion();
  const showRays = !reducedMotion && !lowPower;
  const { name, availability, roleBefore, roleItalic, roleAfter, intro, milestones, primaryCta } = heroConfig;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Accent block wipes across the name while its words rise out of their masks.
        const split = SplitText.create(q('[data-hero-name]'), { type: 'words', mask: 'words', aria: 'auto' });
        const wipe = q('[data-hero-wipe]');
        const tl = gsap.timeline({ paused: true });
        tl.fromTo(wipe, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: duration.base, ease: ease.signature })
          .set(wipe, { transformOrigin: '100% 50%' })
          .from(split.words, { yPercent: 110, duration: duration.reveal, ease: ease.out, stagger: stagger.tight })
          .to(wipe, { scaleX: 0, duration: duration.base, ease: ease.signature }, '<')
          .from(
            q('[data-hero-rise]'),
            { autoAlpha: 0, y: distance.md, duration: duration.slow, ease: ease.out, stagger: stagger.tight },
            '-=0.55',
          )
          .from(q('[data-hero-portrait]'), { autoAlpha: 0, y: distance.lg, duration: duration.hero, ease: ease.out }, 0.15);
        // Wait for the intro wipe (if any) so the entrance is actually seen.
        const cancelWait = onIntroDone(() => tl.play());

        // Scroll depth: the copy lifts away faster than the portrait sinks.
        const scrub = { trigger: section, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(q('[data-hero-copy]'), { yPercent: -10, ease: 'none', scrollTrigger: scrub });
        gsap.to(q('[data-hero-sink]'), { yPercent: 6, ease: 'none', scrollTrigger: { ...scrub } });

        return () => {
          cancelWait();
          split.revert();
        };
      });

      mm.add(`(prefers-reduced-motion: no-preference) and ${MEDIA.finePointer}`, () => {
        const depth = q('[data-hero-depth]');
        const xTo = gsap.quickTo(depth, 'x', { duration: 0.9, ease: ease.out });
        const yTo = gsap.quickTo(depth, 'y', { duration: 0.9, ease: ease.out });
        return subscribePointer(({ nx, ny }) => {
          xTo(deadZone(nx) * DEPTH.x);
          yTo(deadZone(ny) * DEPTH.y);
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-name"
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-forest-dark text-paper"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {showRays ? (
          <Suspense fallback={raysFallback}>
            <LightRays
              raysOrigin="top-center"
              raysColor="#e4ecd6"
              raysSpeed={0.8}
              lightSpread={0.2}
              rayLength={1.5}
              followMouse
              mouseInfluence={0.08}
              fadeDistance={0.6}
              saturation={0}
            />
          </Suspense>
        ) : (
          raysFallback
        )}
        <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: NOISE }} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-forest-dark" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-10 px-6 pb-0 pt-28 md:grid-cols-12 md:gap-6 md:px-12 md:pt-32">
        <div data-hero-copy className="self-center md:col-span-7 md:pb-16">
          <p
            data-hero-rise
            className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/[0.04] px-3 py-1.5 text-xs font-medium text-paper/85"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
              <span className="relative h-2 w-2 rounded-full bg-signal" />
            </span>
            {availability}
          </p>

          <div className="relative mt-6 w-fit">
            <h1
              id="hero-name"
              data-hero-name
              className="font-sans text-[clamp(3.25rem,10vw,8rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-balance"
            >
              {name}
            </h1>
            <span
              data-hero-wipe
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-signal"
            />
          </div>

          <p
            data-hero-rise
            className="mt-5 text-balance text-[clamp(1.5rem,3.2vw,2.5rem)] font-semibold leading-tight tracking-[-0.025em]"
          >
            {roleBefore}
            <em className="font-serif font-normal italic tracking-[-0.01em]">{roleItalic}</em>
            {roleAfter}
          </p>

          <p data-hero-rise className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-paper/70 md:text-lg">
            {intro}
          </p>

          <ul data-hero-rise className="mt-6 flex flex-wrap gap-2" aria-label="Recent work">
            {milestones.map((milestone) => (
              <li
                key={milestone.label}
                className="inline-flex items-center gap-2 rounded-lg border border-paper/10 bg-forest-mid px-3 py-2 font-mono text-xs text-paper/80"
              >
                <span className="text-paper">{milestone.label}</span>
                <span aria-hidden="true" className="text-paper/30">·</span>
                {milestone.detail}
              </li>
            ))}
          </ul>

          <div data-hero-rise className="mt-8 flex flex-wrap items-center gap-3">
            <SquashLink href={primaryCta.href}>{primaryCta.label}</SquashLink>
            <CopyEmailPill email={profile.email} />
          </div>
        </div>

        <div
          data-hero-portrait
          className="relative mx-auto flex w-full max-w-[340px] items-end self-end md:col-span-5 md:mx-0 md:max-w-none md:justify-end"
        >
          <div data-hero-depth className="w-full">
            <div data-hero-sink>
              <img
                src={heroConfig.heroImage.src}
                srcSet={heroConfig.heroImage.srcSet}
                sizes={heroConfig.heroImage.sizes}
                alt={heroConfig.heroImageAlt}
                width={heroConfig.heroImage.width}
                height={heroConfig.heroImage.height}
                fetchPriority="high"
                className="mx-auto h-[46svh] w-auto max-w-full object-contain object-bottom [mask-image:linear-gradient(to_bottom,#000_78%,transparent)] md:ml-auto md:mr-0 md:h-[80svh]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
