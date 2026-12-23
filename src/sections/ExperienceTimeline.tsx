import { useRef } from 'react';
import { experienceConfig } from '@/config';
import { SectionHeader } from '@/components/SectionHeader';
import { useReveal } from '@/hooks/useReveal';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

export function ExperienceTimeline() {
  if (experienceConfig.entries.length === 0) return null;
  return <ExperienceSection />;
}

/**
 * Career timeline (light surface). A forest-green beam draws down the rail as the
 * list scrolls through the viewport; under reduced motion it is simply drawn.
 */
function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  useReveal(sectionRef);

  // The beam is drawn by default (no JS, reduced motion); with motion it follows the scroll.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          beamRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: listRef.current, start: 'top 75%', end: 'bottom 55%', scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="experience"
      data-surface="light"
      aria-labelledby="experience-title"
      className="relative bg-paper py-24 text-ink md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <SectionHeader heading={experienceConfig} titleId="experience-title" tone="light" />

        <dl data-reveal-stagger className="mt-14 grid grid-cols-2 border-t border-ink/10 md:grid-cols-4">
          {experienceConfig.stats.map((stat, i) => (
            <div
              key={stat.label}
              className={cn(
                'flex flex-col-reverse justify-end gap-2 border-b border-ink/10 py-6 pr-4 md:border-b-0 md:py-8',
                i % 2 === 1 && 'pl-4 md:pl-0',
                i > 0 && 'md:border-l md:pl-6',
              )}
            >
              <dt className="text-sm leading-snug text-ink/65">{stat.label}</dt>
              <dd className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-none tracking-[-0.03em] tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <ol ref={listRef} className="relative mt-16 md:mt-24">
          {/* Rail and the scroll-drawn beam. */}
          <div aria-hidden="true" className="absolute bottom-2 left-[7px] top-2 w-px bg-ink/10 md:left-[calc(13.5rem+7px)]" />
          <div
            ref={beamRef}
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-signal-deep md:left-[calc(13.5rem+7px)]"
          />

          {experienceConfig.entries.map((entry) => (
            <li
              key={entry.role}
              data-reveal
              className="relative grid gap-3 pb-14 pl-10 last:pb-0 md:grid-cols-[13.5rem_1fr] md:gap-0 md:pl-0"
            >
              <p className="whitespace-nowrap font-mono text-sm text-ink/65 tabular-nums md:pr-10 md:pt-1 md:text-right">{entry.period}</p>
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-signal-deep bg-paper md:left-[13.5rem] md:top-1.5"
              />
              <div className="md:pl-12">
                <h3 className="text-xl font-bold tracking-[-0.02em] md:text-2xl">{entry.role}</h3>
                <p className="mt-1 text-[15px] text-ink/70">
                  <span className="font-semibold text-ink">{entry.org}</span> · {entry.detail}
                </p>
                <ul className="mt-4 max-w-2xl space-y-2">
                  {entry.points.map((point) => (
                    <li key={point} className="flex gap-3 text-pretty text-[15px] leading-relaxed text-ink/75 md:text-base">
                      <span aria-hidden="true" className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-ink/40" />
                      {point}
                    </li>
                  ))}
                </ul>
                {entry.tech.length > 0 && (
                  <p className="mt-4 font-mono text-xs text-ink/65">{entry.tech.join(' · ')}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
