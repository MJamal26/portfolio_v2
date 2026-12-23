import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { sakuga } from '@/lib/sakugaFx';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

const RESET_MS = 1800;

/**
 * The email address, always visible, as a button that copies it.
 * Copying plays the Sakuga impact snap and swaps the icon to "Copied".
 * If the clipboard is unavailable it falls back to opening the mail app.
 */
interface CopyEmailPillProps {
  email: string;
  /** Surface the pill sits on. */
  tone?: 'dark' | 'light';
  className?: string;
}

export function CopyEmailPill({ email, tone = 'dark', className }: CopyEmailPillProps) {
  const [copied, setCopied] = useState(false);
  const light = tone === 'light';
  const resetTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copy = async (button: HTMLButtonElement) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    sakuga.impactCopy(button);
    setCopied(true);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(false), RESET_MS);
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={(event) => copy(event.currentTarget)}
        whileTap={{ scale: 0.97 }}
        transition={springs.press}
        aria-label={`${email}, copy email address`}
        className={cn(
          'group inline-flex h-12 max-w-full items-center gap-2 rounded-full border pl-4 pr-1.5 transition-colors duration-200 sm:gap-3 sm:pl-5',
          light
            ? 'border-ink/15 bg-ink/[0.03] text-ink hover:border-ink/30 hover:bg-ink/[0.06]'
            : 'border-paper/15 bg-paper/[0.04] text-paper hover:border-paper/30 hover:bg-paper/[0.07]',
          className,
        )}
      >
        <span className="truncate font-mono text-xs min-[360px]:text-[13px] sm:text-sm">{email}</span>
        {/* Keeps the visible text "email Copy" as two words, matching the start of the
            accessible name (WCAG 2.5.3, for voice control). Ignored by flex layout. */}{' '}
        <span
          aria-hidden="true"
          className={cn(
            'flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-200',
            copied
              ? light
                ? 'bg-signal-deep text-paper'
                : 'bg-signal text-forest-dark'
              : light
                ? 'bg-ink/[0.07] text-ink/75 group-hover:text-ink'
                : 'bg-paper/10 text-paper/80 group-hover:text-paper',
          )}
        >
          {copied ? <Check className="h-3.5 w-3.5" strokeWidth={2.25} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />}
          {copied ? 'Copied' : 'Copy'}
        </span>
      </motion.button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Email address copied' : ''}
      </span>
    </>
  );
}
