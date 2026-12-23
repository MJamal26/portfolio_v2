import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight } from 'lucide-react';
import { sakuga } from '@/lib/sakugaFx';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

interface SquashLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

/**
 * Primary call to action. Pressing squashes it (volume roughly preserved:
 * 1.05 × 0.95), release springs back with one overshoot and throws a small
 * cel wedge burst. On hover the label slot-rolls (see `.slot-roll` in index.css).
 */
export function SquashLink({ href, children, className }: SquashLinkProps) {
  return (
    <motion.a
      href={href}
      whileTap={{ scaleX: 1.05, scaleY: 0.95 }}
      transition={springs.squash}
      onClick={(event) => sakuga.squash(event.currentTarget)}
      className={cn(
        'group inline-flex h-12 items-center gap-2.5 rounded-full bg-signal pl-6 pr-5 text-[15px] font-semibold text-forest-dark',
        'shadow-[0_1px_0_rgba(244,244,237,0.25)_inset,0_8px_24px_rgba(200,245,59,0.16)] transition-shadow duration-300 hover:shadow-[0_1px_0_rgba(244,244,237,0.25)_inset,0_10px_32px_rgba(200,245,59,0.26)]',
        className,
      )}
    >
      <span className="slot-roll">
        <span>{children}</span>
      </span>
      <ArrowDownRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
    </motion.a>
  );
}
