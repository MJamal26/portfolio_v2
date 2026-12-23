import { useId } from 'react';
import { motion } from 'motion/react';
import { useFxMode } from '@/hooks/useFxMode';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { sakuga, type FxMode } from '@/lib/sakugaFx';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

const OPTIONS: { value: FxMode; label: string }[] = [
  { value: 'subtle', label: 'Subtle' },
  { value: 'sakuga', label: 'Sakuga' },
];

interface FxToggleProps {
  tone?: 'dark' | 'light';
  /** `lg` gives 44px touch targets (menu drawer). */
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * "FX: Subtle | Sakuga". Sakuga mode adds stronger impact frames and katakana
 * sound effects to the few interactive effects. Hidden under reduced motion,
 * where every effect is off anyway.
 */
export function FxToggle({ tone = 'dark', size = 'sm', className }: FxToggleProps) {
  const [mode, setMode] = useFxMode();
  const { reducedMotion } = useSafeMotion();
  const pillId = useId();
  if (reducedMotion) return null;

  const light = tone === 'light';
  return (
    <div
      role="group"
      aria-label="Interaction effects"
      className={cn(
        'flex items-center gap-0.5 rounded-xl border p-1',
        light ? 'border-ink/10' : 'border-paper/10',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'px-1.5 font-mono uppercase tracking-wider',
          size === 'lg' ? 'text-xs' : 'text-[10px]',
          light ? 'text-ink/60' : 'text-paper/60',
        )}
      >
        FX
      </span>
      {OPTIONS.map((option) => {
        const on = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={(event) => {
              if (on) return;
              setMode(option.value);
              if (option.value === 'sakuga') sakuga.kira(event.currentTarget);
            }}
            className={cn(
              'relative rounded-lg font-mono transition-colors duration-200',
              size === 'lg' ? 'min-h-11 px-4 text-sm' : 'h-8 px-2.5 text-[11px]',
              on
                ? light
                  ? 'text-paper'
                  : 'text-forest-dark'
                : light
                  ? 'text-ink/60 hover:text-ink'
                  : 'text-paper/60 hover:text-paper',
            )}
          >
            {on && (
              <motion.span
                layoutId={`fx-pill-${pillId}`}
                className={cn('absolute inset-0 rounded-lg', light ? 'bg-ink' : 'bg-paper')}
                transition={springs.snappy}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
