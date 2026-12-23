import { cn } from '@/lib/utils';

/** Notched corners (top-right, bottom-left). Applied to the 1px border shell and the face. */
const CHAMFER = '[clip-path:polygon(0_0,calc(100%-14px)_0,100%_14px,100%_100%,14px_100%,0_calc(100%-14px))]';

interface HeroTelemetryCardProps {
  items: { label: string; detail: string; live?: boolean }[];
  /** The alter-ego toggle; passed wherever the hero canvas may run. */
  alter?: { on: boolean; toggle: () => void };
  className?: string;
}

/** Recent work as a small notched readout, plus the alter-ego toggle for the portrait. */
export function HeroTelemetryCard({ items, alter, className }: HeroTelemetryCardProps) {
  return (
    <div className={cn('bg-paper/15 p-px', CHAMFER, className)}>
      <div className={cn('bg-forest-mid px-4 pb-2 pt-3.5', CHAMFER)}>
        <p id="hero-recent-work" className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/65">
          Recent work
        </p>
        <ul aria-labelledby="hero-recent-work" className="mt-1.5 divide-y divide-paper/10">
          {items.map((item) => (
            <li key={item.label} className="flex items-baseline justify-between gap-4 py-2 font-mono text-xs">
              <span className="flex items-center gap-2 text-paper">
                {item.live && (
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-signal opacity-60 motion-safe:animate-ping" />
                    <span className="relative h-2 w-2 rounded-full bg-signal" />
                  </span>
                )}
                {item.label}
                {item.live && <span className="sr-only">, current role</span>}
              </span>
              <span className="text-right text-paper/65">{item.detail}</span>
            </li>
          ))}
        </ul>
        {alter && (
          <button
            type="button"
            aria-pressed={alter.on}
            onClick={alter.toggle}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 border-t border-paper/10 font-mono text-xs uppercase tracking-[0.16em] text-paper/80 transition-colors duration-200 hover:text-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal aria-pressed:text-signal"
          >
            <span>
              <span aria-hidden="true">[ </span>Alter ego<span aria-hidden="true"> ]</span>
            </span>
            <span
              aria-hidden="true"
              className={cn('h-2 w-2 rounded-full transition-colors duration-200', alter.on ? 'bg-signal' : 'bg-paper/30')}
            />
          </button>
        )}
      </div>
    </div>
  );
}
