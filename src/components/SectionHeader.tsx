import type { ReactNode } from 'react';
import type { SectionHeading } from '@/config';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  heading: SectionHeading;
  /** Id for the `<h2>`, so the section can use `aria-labelledby`. */
  titleId: string;
  tone: 'dark' | 'light';
  className?: string;
  /** Extra content under the description (e.g. a call to action). */
  children?: ReactNode;
}

/** `[02] Services` index line, a title with an italic part, and an optional description. */
export function SectionHeader({ heading, titleId, tone, className, children }: SectionHeaderProps) {
  const light = tone === 'light';
  return (
    <header data-reveal className={cn('max-w-3xl', className)}>
      <p className={cn('font-mono text-sm', light ? 'text-ink/65' : 'text-paper/65')}>
        <span className={light ? 'text-signal-deep' : 'text-signal'}>[{heading.index}]</span> {heading.eyebrow}
      </p>
      <h2
        id={titleId}
        className="mt-4 text-balance text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.035em]"
      >
        {heading.titleRegular}{' '}
        <em className="font-serif font-normal italic tracking-[-0.02em]">{heading.titleItalic}</em>
      </h2>
      {heading.description && (
        <p
          className={cn(
            'mt-6 max-w-2xl text-pretty text-lg leading-relaxed',
            light ? 'text-ink/70' : 'text-paper/70',
          )}
        >
          {heading.description}
        </p>
      )}
      {children}
    </header>
  );
}
