import { useId, useRef } from 'react';
import { motion } from 'motion/react';
import { projectCategories, projectsIn, type ProjectCategory } from '@/data/projects';
import { sakuga } from '@/lib/sakugaFx';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export type ProjectFilter = ProjectCategory | 'all';

const OPTIONS: { id: ProjectFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...projectCategories.map((c) => ({ id: c.id, label: c.label })),
];

interface FilterBarProps {
  value: ProjectFilter;
  onChange: (value: ProjectFilter) => void;
  className?: string;
}

/**
 * Segmented platform filter with counts. Switching flash-steps the pill to the new
 * option (Sakuga afterimages + brake dust between the two buttons). Scrolls
 * sideways on narrow phones instead of wrapping.
 */
export function FilterBar({ value, onChange, className }: FilterBarProps) {
  const buttons = useRef(new Map<ProjectFilter, HTMLButtonElement>());
  const pillId = useId();

  return (
    <div
      className={cn(
        '-mx-6 overflow-x-auto px-6 [scrollbar-width:none] md:mx-0 md:px-0',
        // A soft right edge on phones says the bar scrolls; it only covers the end padding.
        '[mask-image:linear-gradient(to_right,black_calc(100%_-_1.5rem),transparent)] md:[mask-image:none]',
        className,
      )}
    >
      <div role="group" aria-label="Filter projects by platform" className="inline-flex gap-1 rounded-2xl border border-paper/10 bg-forest-mid p-1">
        {OPTIONS.map((option) => {
          const on = option.id === value;
          const count = projectsIn(option.id).length;
          return (
            <button
              key={option.id}
              ref={(el) => {
                if (el) buttons.current.set(option.id, el);
                else buttons.current.delete(option.id);
              }}
              type="button"
              aria-pressed={on}
              onClick={(event) => {
                if (on) return;
                const from = buttons.current.get(value);
                if (from) sakuga.flashStep(from, event.currentTarget);
                onChange(option.id);
              }}
              className={cn(
                'relative flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors duration-200',
                on ? 'text-forest-dark' : 'text-paper/70 hover:text-paper',
              )}
            >
              {on && (
                <motion.span
                  layoutId={`filter-pill-${pillId}`}
                  className="absolute inset-0 rounded-xl bg-paper"
                  transition={springs.snappy}
                />
              )}
              <span className="relative">{option.label}</span>
              <span className="relative font-mono text-xs font-normal tabular-nums opacity-80">
                [{String(count).padStart(2, '0')}]
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
