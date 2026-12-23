import { useRef } from 'react';
import { principlesConfig } from '@/config';
import { SectionHeader } from '@/components/SectionHeader';
import { PrincipleCard } from '@/components/ui/PrincipleCard';
import { useReveal } from '@/hooks/useReveal';

export function EngineeringPrinciples() {
  if (principlesConfig.principles.length === 0) return null;
  return <PrinciplesSection />;
}

/**
 * "How I ship" (light surface): three working principles, each tied to where it
 * shows up in real work. Real testimonials render below once there are any.
 */
function PrinciplesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);
  const { principles, testimonials } = principlesConfig;

  return (
    <section
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="principles-title"
      className="relative bg-paper py-24 text-ink md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <SectionHeader heading={principlesConfig} titleId="principles-title" tone="light" />

        {/* With a mouse, the cards that are not hovered step back (no blur). Only the decorative
            code header dims and greys, so every card's text keeps AA contrast. */}
        <ol
          data-reveal-stagger
          className="mt-14 grid gap-4 md:grid-cols-3 [@media(hover:hover)]:[&:has(>li:hover)>li:not(:hover)_[data-principle-matrix]]:opacity-40 [@media(hover:hover)]:[&:has(>li:hover)>li:not(:hover)_[data-principle-matrix]]:grayscale"
        >
          {principles.map((principle, i) => (
            <li key={principle.title}>
              <PrincipleCard principle={principle} index={i} />
            </li>
          ))}
        </ol>

        {testimonials.length > 0 && (
          <ul data-reveal-stagger className="mt-16 grid gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <li key={t.name}>
                <figure className="h-full rounded-3xl border border-ink/10 p-6 md:p-8">
                  <blockquote className="text-pretty text-lg leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-6 text-sm text-ink/70">
                    <span className="font-semibold text-ink">{t.name}</span> · {t.role}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
