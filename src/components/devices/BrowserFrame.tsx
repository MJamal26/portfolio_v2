import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface BrowserFrameProps {
  /** Describes what the page shows; the frame is announced as one image. */
  label: string;
  /** Shown in the address bar. Illustrative, not a link. */
  address: string;
  children: ReactNode;
  className?: string;
}

/** Minimal browser window. The page area is a CSS size container (see PhoneFrame). */
export function BrowserFrame({ label, address, children, className }: BrowserFrameProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'overflow-hidden rounded-xl border border-paper/15 bg-forest-dark',
        'shadow-[0_30px_60px_-24px_rgba(13,19,16,0.6)]',
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-paper/10 px-3.5 py-2.5">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-paper/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/20" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-md bg-paper/[0.06] px-3 py-1 text-center font-mono text-[11px] text-paper/55">
          {address}
        </span>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden [container-type:inline-size]">{children}</div>
    </div>
  );
}
