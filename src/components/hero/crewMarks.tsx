/**
 * The AI crew's emblems (D-27): 3D clay renders of each tool's mark, as 384×384
 * transparent WebPs in public/crew/ (listed in crew.ts). They are decorative: the name
 * and role shown with each one, and the sequence's live region, say who it is.
 */
import type { ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface CrewMarkProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
}

/** One emblem, filling its box. A soft shadow under it keeps the render's depth on any backdrop. */
export function CrewMark({ src, className, ...rest }: CrewMarkProps) {
  return (
    <img
      src={src}
      alt=""
      width={384}
      height={384}
      decoding="async"
      draggable={false}
      {...rest}
      className={cn(
        'block h-full w-full select-none object-contain [filter:drop-shadow(0_14px_16px_rgba(0,0,0,0.5))_drop-shadow(0_2px_3px_rgba(0,0,0,0.35))]',
        className,
      )}
    />
  );
}
