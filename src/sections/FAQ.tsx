import { useRef } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { SectionHeader } from '@/components/SectionHeader';
import { SquashLink } from '@/components/fx/SquashLink';
import { faqConfig } from '@/config';
import { useReveal } from '@/hooks/useReveal';
import { sakuga } from '@/lib/sakugaFx';

export function FAQ() {
  if (faqConfig.faqs.length === 0) return null;
  return <FAQSection />;
}

/** FAQ (dark surface). Opening an answer plays the Sakuga cape-whip ribbon on its question. */
function FAQSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  useReveal(sectionRef);

  const onValueChange = (value: string) => {
    const trigger = value ? triggers.current.get(value) : undefined;
    if (trigger) sakuga.capeWhip(trigger);
  };

  return (
    <section
      ref={sectionRef}
      id="faq"
      aria-labelledby="faq-title"
      className="relative bg-forest-dark py-24 text-paper md:py-32"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-6 md:px-12 lg:grid-cols-12 lg:gap-16">
        <SectionHeader
          heading={faqConfig}
          titleId="faq-title"
          tone="dark"
          className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
        >
          <div className="mt-10 hidden lg:block">
            <p className="text-[15px] text-paper/70">{faqConfig.ctaText}</p>
            <SquashLink href={faqConfig.ctaHref} className="mt-4">
              {faqConfig.ctaButtonText}
            </SquashLink>
          </div>
        </SectionHeader>

        <div className="lg:col-span-7">
          <Accordion
            type="single"
            collapsible
            onValueChange={onValueChange}
            data-reveal-stagger
            className="border-t border-paper/10"
          >
            {faqConfig.faqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id} className="border-b border-paper/10">
                <AccordionTrigger
                  ref={(el: HTMLButtonElement | null) => {
                    if (el) triggers.current.set(faq.id, el);
                    else triggers.current.delete(faq.id);
                  }}
                  className="min-h-11 items-center rounded-none py-6 text-left text-lg font-semibold tracking-[-0.01em] hover:no-underline md:text-xl [&>svg]:size-5 [&>svg]:text-paper/60"
                >
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-6 pr-8">
                  <p className="max-w-2xl text-pretty text-base leading-relaxed text-paper/70">{faq.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div data-reveal className="mt-12 lg:hidden">
            <p className="text-[15px] text-paper/70">{faqConfig.ctaText}</p>
            <SquashLink href={faqConfig.ctaHref} className="mt-4">
              {faqConfig.ctaButtonText}
            </SquashLink>
          </div>
        </div>
      </div>
    </section>
  );
}
