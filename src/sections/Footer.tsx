import { useRef } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowUp, RotateCcw } from 'lucide-react';
import { footerConfig, heroConfig } from '@/config';
import { KineticWordmark } from '@/components/contact/KineticWordmark';
import { SocialTile } from '@/components/contact/SocialTile';
import { CopyEmailPill } from '@/components/fx/CopyEmailPill';
import { SlideToEmail } from '@/components/fx/SlideToEmail';
import { LiveClock } from '@/components/nav/LiveClock';
import { useMagnetic } from '@/hooks/useMagnetic';
import { useReveal } from '@/hooks/useReveal';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { replayIntro } from '@/lib/intro';
import { duration, ease, scrollStart, stagger } from '@/lib/motion-tokens';
import { sakuga } from '@/lib/sakugaFx';

/** Section index for contact; About to FAQ use 01–06. */
const CONTACT_INDEX = '07';

/**
 * Contact finale and site footer, all on one full-bleed paper surface: a top bar with the
 * live status, then a 12-column split (heading, slide-to-email and copyable address on the
 * left; profile tiles behind a hairline on the right), the utility bar, and the kinetic
 * wordmark. Hairlines, not boxes, divide it. `id="contact"` is the nav's Contact target.
 */
export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useSafeMotion();
  useReveal(footerRef);
  const f = footerConfig;
  const [city, remote] = f.location;

  // The heading's words rise out of masks as it scrolls in.
  useGSAP(
    () => {
      const title = footerRef.current?.querySelector<HTMLElement>('[data-contact-title]');
      if (!title) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const split = SplitText.create(title, { type: 'words', mask: 'words', aria: 'auto' });
        // Room inside each mask for the italic overhang and the descenders.
        gsap.set(split.masks, { paddingBottom: '0.1em', marginBottom: '-0.1em', paddingRight: '0.08em', marginRight: '-0.08em' });
        gsap.from(split.words, {
          yPercent: 115,
          duration: duration.reveal,
          ease: ease.out,
          stagger: stagger.tight,
          scrollTrigger: { trigger: title, start: scrollStart.reveal, once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: footerRef },
  );

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-surface="light"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-paper pt-20 text-ink md:pt-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-ink/[0.12] pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/65">
            <span className="text-signal-deep">[{CONTACT_INDEX}]</span> Contact
          </p>
          <p className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-ink/[0.12] bg-paper-raised px-3.5 py-1.5 font-mono text-xs text-ink/80">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-deep opacity-50" />
              <span className="relative h-2 w-2 rounded-full bg-signal-deep" />
            </span>
            {heroConfig.availability}
            <span aria-hidden="true" className="text-ink/30">
              ·
            </span>
            <span>
              Chennai <LiveClock /> IST
            </span>
          </p>
        </div>

        <div className="mt-12 grid gap-12 pb-16 md:mt-16 md:pb-20 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <h2
              id="contact-title"
              data-contact-title
              className="text-balance text-[clamp(2.4rem,6.6vw,5.75rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-ink"
            >
              {f.titleRegular}{' '}
              <em className="font-serif font-normal italic tracking-[-0.02em] text-signal-deep">{f.titleItalic}</em>
            </h2>
            <p data-reveal className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-ink/70">
              {f.description}
            </p>
            <div data-reveal className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <SlideToEmail email={f.email} className="sm:w-[300px]" />
              <CopyEmailPill email={f.email} tone="light" />
            </div>
          </div>

          {/* On wide screens a hairline anchors the right column to the same baseline. */}
          <div className="lg:col-span-5 lg:border-l lg:border-ink/10 lg:pl-10">
            <h3 id="contact-elsewhere" className="font-mono text-xs text-ink/65">
              {f.socialLabel}
            </h3>
            <ul data-reveal-stagger aria-labelledby="contact-elsewhere" className="mt-4 grid gap-3">
              {f.socialLinks.map((link) => (
                <li key={link.label}>
                  <SocialTile link={link} />
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-ink/65">
              Based in {city}. {remote}.
            </p>
          </div>
        </div>
      </div>

      <div ref={zoneRef}>
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <div className="flex flex-col gap-y-5 border-y border-ink/[0.12] py-6 md:flex-row md:items-center md:justify-between">
            <nav aria-label={f.navigationLabel}>
              <ul className="flex flex-wrap gap-x-6 gap-y-1">
                {f.navLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="group inline-flex min-h-11 items-center text-[15px] font-medium">
                      <span className="slot-roll">
                        <span>{link.label}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-wrap items-center gap-2">
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={replayIntro}
                  className="group inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink/70 transition-colors duration-200 hover:text-ink"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5 transition-transform duration-500 [@media(hover:hover)]:group-hover:-rotate-180"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="slot-roll">
                    <span>Replay intro</span>
                  </span>
                </button>
              )}
              <BackToTop />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 text-sm text-ink/70">
            <p>{f.copyright}</p>
            <p className="font-mono text-xs">React · GSAP · Motion · Lenis · WebGL</p>
          </div>
        </div>
        <KineticWordmark text={f.wordmark} zoneRef={zoneRef} />
      </div>
    </footer>
  );
}

/** Magnetic "Back to top" pill: one arrow launches up while the next rises in behind it. */
function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();
  const { reducedMotion } = useSafeMotion();
  useMagnetic(ref, '[data-magnetic]', 7);

  const toTop = (button: HTMLButtonElement) => {
    sakuga.squash(button);
    if (lenis) lenis.scrollTo(0, { immediate: reducedMotion });
    else window.scrollTo({ top: 0 });
    // Keyboard users land at the top too, not back in the footer.
    document.querySelector<HTMLElement>('[data-intro-focus]')?.focus({ preventScroll: true });
  };

  const arrow = 'h-4 w-4 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)]';
  return (
    <button ref={ref} type="button" onClick={(event) => toTop(event.currentTarget)} className="group inline-flex rounded-full">
      <span
        data-magnetic
        className="inline-flex h-11 items-center gap-3 whitespace-nowrap rounded-full bg-ink pl-5 pr-1.5 text-sm font-semibold text-paper"
      >
        <span className="slot-roll">
          <span>Back to top</span>
        </span>
        <span
          aria-hidden="true"
          className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-signal text-forest-dark"
        >
          <ArrowUp
            className={`${arrow} group-focus-visible:-translate-y-7 [@media(hover:hover)]:group-hover:-translate-y-7`}
            strokeWidth={2.25}
          />
          <ArrowUp
            className={`${arrow} absolute translate-y-7 group-focus-visible:translate-y-0 [@media(hover:hover)]:group-hover:translate-y-0`}
            strokeWidth={2.25}
          />
        </span>
      </span>
    </button>
  );
}
