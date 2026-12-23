import { useRef } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useReveal } from '@/hooks/useReveal';
import { faqConfig } from '../config';

export function FAQ() {
  if (!faqConfig.titleRegular && faqConfig.faqs.length === 0) return null;
  return <FAQSection />;
}

function FAQSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="relative w-full py-24 md:py-32 bg-forest-dark"
    >
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div data-reveal className="text-center mb-16 md:mb-20">
          {faqConfig.subtitle && (
            <p className="text-paper/60 text-sm font-body uppercase tracking-widest mb-4">
              {faqConfig.subtitle}
            </p>
          )}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-sans font-bold text-paper tracking-tight text-balance">
            {faqConfig.titleRegular} <span className="font-serif italic font-normal text-paper/80">{faqConfig.titleItalic}</span>
          </h2>
        </div>

        {/* FAQ Accordion — items reveal one after another */}
        <Accordion type="single" collapsible className="space-y-4" data-reveal-stagger>
          {faqConfig.faqs.map((faq) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              className="border-0 bg-forest-mid rounded-lg overflow-hidden"
            >
              <AccordionTrigger className="px-6 py-5 hover:no-underline hover:bg-forest-light/40 transition-colors duration-300 group">
                <span className="text-left font-sans font-medium text-paper text-base md:text-lg pr-4 group-hover:text-paper/90">
                  {faq.question}
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6 pt-0">
                <p className="text-paper/70 font-body text-base leading-relaxed text-pretty">
                  {faq.answer}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* CTA */}
        {(faqConfig.ctaText || faqConfig.ctaButtonText) && (
          <div data-reveal className="mt-16 text-center">
            {faqConfig.ctaText && (
              <p className="text-paper/60 font-body text-sm mb-4">
                {faqConfig.ctaText}
              </p>
            )}
            {faqConfig.ctaButtonText && (
              <a
                href={faqConfig.ctaHref || '#contact'}
                className="inline-flex items-center gap-2 px-8 py-4 bg-signal text-forest-dark font-sans font-semibold text-sm rounded-full hover:bg-paper transition-colors duration-300"
              >
                {faqConfig.ctaButtonText}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
