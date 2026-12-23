import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PhoneFrameProps {
  /** Describes what the screen shows; the frame is announced as one image. */
  label: string;
  children: ReactNode;
  className?: string;
}

/**
 * Minimal phone: metallic edge, dark bezel, island, and a screen that is a CSS
 * size container. Screens size their contents in `em` off a `cqw` root, so the
 * mockup scales with the frame instead of reflowing.
 */
export function PhoneFrame({ label, children, className }: PhoneFrameProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'relative aspect-[9/19] rounded-[16%/7.5%] bg-gradient-to-b from-[#3d4d45] via-forest-light to-[#3d4d45] p-[1.4%]',
        'shadow-[0_30px_60px_-20px_rgba(13,19,16,0.55),0_0_0_1px_rgba(244,244,237,0.06)]',
        className,
      )}
    >
      <div className="relative h-full w-full rounded-[15%/7%] bg-forest-dark p-[3.2%]">
        <div className="relative h-full w-full overflow-hidden rounded-[12.5%/5.9%] [container-type:inline-size]">
          {children}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[2.2%] h-[3.6%] w-[30%] -translate-x-1/2 rounded-full bg-forest-dark"
          />
        </div>
      </div>
    </div>
  );
}
