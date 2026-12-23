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
export function CopyEmailPill({ email, className }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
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
        aria-label={`Copy email address ${email}`}
        className={cn(
          'group inline-flex h-12 items-center gap-3 rounded-full border border-paper/15 bg-paper/[0.04] pl-5 pr-1.5 text-paper transition-colors duration-200 hover:border-paper/30 hover:bg-paper/[0.07]',
          className,
        )}
      >
        <span className="font-mono text-[13px] sm:text-sm">{email}</span>
        <span
          aria-hidden="true"
          className={cn(
            'flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-200',
            copied ? 'bg-signal text-forest-dark' : 'bg-paper/10 text-paper/80 group-hover:text-paper',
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
