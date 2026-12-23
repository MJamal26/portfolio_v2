import { useRef } from 'react';
import { Cloud, Globe, Server, Smartphone, type LucideIcon } from 'lucide-react';
import { servicesConfig, type ServiceItem } from '@/config';
import { SectionHeader } from '@/components/SectionHeader';
import { useReveal } from '@/hooks/useReveal';

const ICONS: Record<ServiceItem['iconName'], LucideIcon> = { Smartphone, Globe, Server, Cloud };

export function Services() {
  if (servicesConfig.services.length === 0) return null;
  return <ServicesSection />;
}

/** Capabilities (dark surface): heading on the left, a numbered list on the right. */
function ServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-title"
      className="relative bg-forest-dark py-24 text-paper md:py-32"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-6 md:px-12 lg:grid-cols-12 lg:gap-16">
        <SectionHeader
          heading={servicesConfig}
          titleId="services-title"
          tone="dark"
          className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
        />

        <ol data-reveal-stagger className="border-t border-paper/10 lg:col-span-7">
          {servicesConfig.services.map((service, i) => {
            const Icon = ICONS[service.iconName];
            return (
              <li
                key={service.title}
                className="group grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 border-b border-paper/10 py-8 sm:grid-cols-[3rem_auto_1fr] sm:gap-x-6 md:py-10"
              >
                <span className="hidden pt-1 font-mono text-sm text-signal tabular-nums sm:block">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-paper/10 bg-forest-mid text-paper/75 transition-colors duration-200 [@media(hover:hover)]:group-hover:border-signal/40 [@media(hover:hover)]:group-hover:text-signal">
                  <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div className="col-start-2 sm:col-start-3 sm:row-start-1">
                  <h3 className="text-xl font-bold tracking-[-0.02em] md:text-2xl">{service.title}</h3>
                  <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-paper/70 md:text-base">
                    {service.description}
                  </p>
                  <p className="mt-4 font-mono text-xs text-paper/60">{service.meta}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
