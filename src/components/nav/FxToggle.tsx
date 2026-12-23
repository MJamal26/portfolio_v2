import { useId } from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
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
  /** `compact` is a single 44px icon switch for tight nav widths (tablets, `/projects` on phones). */
  variant?: 'segmented' | 'compact';
  className?: string;
}

/**
 * "FX: Subtle | Sakuga". Sakuga mode adds stronger impact frames and katakana
 * sound effects to the few interactive effects. Hidden under reduced motion,
 * where every effect is off anyway.
 */
export function FxToggle({ tone = 'dark', size = 'sm', variant = 'segmented', className }: FxToggleProps) {
  const [mode, setMode] = useFxMode();
  const { reducedMotion } = useSafeMotion();
  const pillId = useId();
  if (reducedMotion) return null;

  const light = tone === 'light';

  if (variant === 'compact') {
    const on = mode === 'sakuga';
    const label = on ? 'Sakuga effects on' : 'Sakuga effects off';
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label="Sakuga effects"
        title={label}
        onClick={(event) => {
          setMode(on ? 'subtle' : 'sakuga');
          if (!on) sakuga.kira(event.currentTarget);
        }}
        // The "on" colours switch instantly: a fade would pass the icon and its
        // background through the same grey when the nav tone flips.
        className={cn(
          'relative h-11 w-11 place-items-center rounded-xl',
          on
            ? light
              ? 'bg-ink text-paper'
              : 'bg-paper text-forest-dark'
            : light
              ? 'text-ink/65 transition-colors duration-200 hover:bg-ink/[0.07] hover:text-ink'
              : 'text-paper/65 transition-colors duration-200 hover:bg-paper/10 hover:text-paper',
          className,
        )}
      >
        <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
      </button>
    );
  }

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
          light ? 'text-ink/65' : 'text-paper/60',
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
            // Active text switches instantly with its pill (see the compact variant).
            className={cn(
              'relative rounded-lg font-mono',
              size === 'lg' ? 'min-h-11 px-4 text-sm' : 'h-8 px-2.5 text-[11px]',
              on
                ? light
                  ? 'text-paper'
                  : 'text-forest-dark'
                : light
                  ? 'text-ink/65 transition-colors duration-200 hover:text-ink'
                  : 'text-paper/60 transition-colors duration-200 hover:text-paper',
            )}
          >
            {on && (
              <motion.span
                layoutId={`fx-pill-${pillId}`}
                className={cn('absolute inset-0 z-0 rounded-lg', light ? 'bg-ink' : 'bg-paper')}
                transition={springs.snappy}
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
