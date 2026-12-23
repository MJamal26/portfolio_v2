import { useRef } from 'react';
import { aboutConfig } from '@/config';
import { useReveal } from '@/hooks/useReveal';
import { TechMarquee } from '@/components/TechMarquee';
import { StackDiagram } from '@/components/StackDiagram';
import { cn } from '@/lib/utils';

/** Bento placement on large screens (12 columns), matched to `aboutConfig.cards` order. */
const CARD_SPANS = ['lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-8'];

/** About (warm paper surface): tech strip, intro, and an engineering bento with the stack diagram. */
export function AboutAndStack() {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);
  const { index, eyebrow, titleRegular, titleItalic, description, diagramTitle, diagramBody, cards } = aboutConfig;

  return (
    <section
      ref={sectionRef}
      id="about"
      data-surface="light"
      aria-labelledby="about-title"
      className="relative bg-paper pb-24 pt-8 text-ink md:pb-32 md:pt-12"
    >
      <TechMarquee />

      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <header data-reveal className="mt-14 max-w-3xl md:mt-20">
          <p className="font-mono text-sm text-ink/65">
            <span className="text-signal-deep">[{index}]</span> {eyebrow}
          </p>
          <h2
            id="about-title"
            className="mt-4 text-balance text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.035em]"
          >
            {titleRegular} <em className="font-serif font-normal italic tracking-[-0.02em]">{titleItalic}</em>
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-ink/70">{description}</p>
        </header>

        <div data-reveal-stagger className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          <article className="flex flex-col rounded-3xl border border-ink/10 bg-paper-raised p-6 md:col-span-2 md:p-8 lg:col-span-8 lg:row-span-2">
            <h3 className="text-xl font-bold tracking-[-0.02em]">{diagramTitle}</h3>
            <p className="mt-2 max-w-lg text-pretty text-[15px] leading-relaxed text-ink/70">{diagramBody}</p>
            {/* Centred in whatever height the bento row gives the card. */}
            <div className="flex flex-1 items-center pt-8 md:pt-10">
              <StackDiagram className="w-full" />
            </div>
          </article>

          {cards.map((card, i) => (
            <article
              key={card.title}
              className={cn(
                'flex flex-col justify-between gap-8 rounded-3xl border border-ink/10 bg-paper-raised p-6 md:p-8',
                CARD_SPANS[i],
              )}
            >
              <div>
                <p className="font-mono text-xs text-ink/60">
                  <span className="text-signal-deep">[{String(i + 1).padStart(2, '0')}]</span>
                </p>
                <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]">{card.title}</h3>
                <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/70">{card.body}</p>
              </div>
              <p className="font-mono text-xs text-ink/60">{card.meta}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
