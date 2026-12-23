import { useRef, type ComponentType } from 'react';
import { aboutConfig } from '@/config';
import { useReveal } from '@/hooks/useReveal';
import { TechMarquee } from '@/components/TechMarquee';
import { StackDiagram } from '@/components/StackDiagram';
import { BentoCard, BentoGrid, IndexPill } from '@/components/ui/BentoCard';
import { CaliperVisual, PipelineVisual, PlatformsVisual, WebVisual } from '@/components/about/AboutVisuals';
import { cn } from '@/lib/utils';

/** Bento placement on large screens (12 columns) and illustration, matched to `aboutConfig.cards` order. */
const CARD_LAYOUT: { span: string; Visual: ComponentType }[] = [
  { span: 'lg:col-span-4', Visual: WebVisual },
  { span: 'lg:col-span-4', Visual: PlatformsVisual },
  { span: 'lg:col-span-4', Visual: PipelineVisual },
  { span: 'lg:col-span-8', Visual: CaliperVisual },
];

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

        <BentoGrid className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          <BentoCard className="flex flex-col p-6 md:col-span-2 md:p-8 lg:col-span-8 lg:row-span-2">
            <h3 className="pr-6 text-xl font-bold tracking-[-0.02em]">{diagramTitle}</h3>
            <p className="mt-2 max-w-lg text-pretty text-[15px] leading-relaxed text-ink/70">{diagramBody}</p>
            {/* Centred in whatever height the bento row gives the card. */}
            <div className="flex flex-1 items-center pt-8 md:pt-10">
              <StackDiagram className="w-full" />
            </div>
          </BentoCard>

          {cards.map((card, i) => {
            const { span, Visual } = CARD_LAYOUT[i] ?? CARD_LAYOUT[0];
            const split = i === 3;
            return (
              <BentoCard
                key={card.title}
                className={cn(
                  'flex flex-col gap-6 p-6 md:p-8',
                  split && 'lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-10',
                  span,
                )}
              >
                {!split && <Visual />}
                <div className="flex flex-1 flex-col justify-between gap-6">
                  <div>
                    <IndexPill index={String(i + 1).padStart(2, '0')} />
                    <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]">{card.title}</h3>
                    <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/70">{card.body}</p>
                  </div>
                  <p className="font-mono text-xs text-ink/65">{card.meta}</p>
                </div>
                {split && <Visual />}
              </BentoCard>
            );
          })}
        </BentoGrid>
      </div>
    </section>
  );
}
