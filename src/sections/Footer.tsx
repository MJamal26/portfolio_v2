import { useRef } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowUp, ArrowUpRight, Github, Linkedin, Mail, type LucideIcon } from 'lucide-react';
import { footerConfig, type SocialLink } from '@/config';
import { CopyEmailPill } from '@/components/fx/CopyEmailPill';
import { SquashLink } from '@/components/fx/SquashLink';
import { LiveClock } from '@/components/nav/LiveClock';
import { useReveal } from '@/hooks/useReveal';
import { useSafeMotion } from '@/hooks/useSafeMotion';

const SOCIAL_ICONS: Record<SocialLink['iconName'], LucideIcon> = { Github, Linkedin, Mail };

/** Contact finale and site footer (light surface). `id="contact"` is the nav's Contact target. */
export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const { reducedMotion } = useSafeMotion();
  useReveal(footerRef);
  const f = footerConfig;

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-surface="light"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-paper pt-24 text-ink md:pt-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div data-reveal className="max-w-4xl">
          <h2
            id="contact-title"
            className="text-balance text-[clamp(2.5rem,7vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.04em]"
          >
            {f.titleRegular} <em className="font-serif font-normal italic tracking-[-0.02em]">{f.titleItalic}</em>
          </h2>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-ink/70">{f.description}</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <SquashLink href={`mailto:${f.email}`} icon={ArrowUpRight} tone="light">
              Send email
            </SquashLink>
            <CopyEmailPill email={f.email} tone="light" />
          </div>
        </div>

        <div data-reveal-stagger className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-ink/10 pt-10 md:grid-cols-3">
          <div>
            <h3 className="font-mono text-xs text-ink/60">Based in</h3>
            <p className="mt-4 text-[15px] leading-relaxed">
              {f.location.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p className="mt-2 font-mono text-xs text-ink/65">
              <LiveClock /> IST
            </p>
          </div>

          <nav aria-labelledby="footer-sections">
            <h3 id="footer-sections" className="font-mono text-xs text-ink/60">
              {f.navigationLabel}
            </h3>
            <ul className="mt-3">
              {f.navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-[15px] underline-offset-4 hover:underline md:min-h-9"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-mono text-xs text-ink/60">{f.socialLabel}</h3>
            <ul className="mt-3">
              {f.socialLinks.map((link) => {
                const Icon = SOCIAL_ICONS[link.iconName];
                const external = link.href.startsWith('http');
                return (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                      className="group inline-flex min-h-11 items-center gap-2.5 text-[15px] md:min-h-9"
                    >
                      <Icon className="h-4 w-4 text-ink/65 group-hover:text-signal-deep" strokeWidth={1.75} aria-hidden="true" />
                      <span className="underline-offset-4 group-hover:underline">{link.label}</span>
                      {external && <span className="sr-only">(opens in a new tab)</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-ink/10 py-6 text-sm text-ink/70">
          <p>{f.copyright}</p>
          <p className="font-mono text-xs">React · GSAP · Motion · Lenis</p>
          <button
            type="button"
            onClick={() => lenis?.scrollTo(0, { immediate: reducedMotion })}
            className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-ink/15 px-4 font-semibold text-ink transition-colors duration-200 hover:border-ink/35"
          >
            Back to top
            <ArrowUp className="h-4 w-4 transition-transform duration-200 [@media(hover:hover)]:group-hover:-translate-y-0.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="select-none whitespace-nowrap px-4 text-center text-[clamp(2.5rem,10.5vw,11rem)] font-extrabold leading-[0.8] tracking-[-0.05em] text-ink/[0.07]"
      >
        {f.wordmark}
      </p>
    </footer>
  );
}
