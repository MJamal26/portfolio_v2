import { useEffect, useRef, type MouseEvent, type RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLenis } from 'lenis/react';
import { Github, Linkedin, X } from 'lucide-react';
import { profile } from '@/config';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { bezier, distance, duration, springs, stagger } from '@/lib/motion-tokens';
import { FxToggle } from './FxToggle';
import { LiveClock } from './LiveClock';

const OPEN_SECONDS = 0.7;
/** Closing is 1.5× faster than opening. */
const CLOSE_SECONDS = OPEN_SECONDS / 1.5;
const FOCUSABLE = 'a[href], button:not([disabled])';

interface MenuDrawerProps {
  open: boolean;
  /** Viewport point the iris opens from (the menu button's centre). */
  origin: { x: number; y: number };
  onClose: () => void;
  /** Focus returns here when the drawer closes. */
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  links: { label: string; href: string }[];
}

/**
 * Full-viewport menu that opens as an elliptical iris from the menu button.
 * While open: page scrolling is locked, focus is trapped, Escape closes it.
 */
export function MenuDrawer({ open, origin, onClose, returnFocusRef, links }: MenuDrawerProps) {
  const lenis = useLenis();
  const panelRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useSafeMotion();

  useEffect(() => {
    if (!open || !lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [open, lenis]);

  useEffect(() => {
    if (!open) return;
    const returnTo = returnFocusRef.current;
    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    const frame = requestAnimationFrame(() => focusables()[0]?.focus({ preventScroll: true }));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      returnTo?.focus({ preventScroll: true });
    };
  }, [open, onClose, returnFocusRef]);

  const goTo = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onClose();
    // `force` scrolls even though Lenis is still stopped for this frame.
    lenis?.scrollTo(href, { offset: -80, force: true, immediate: reducedMotion });
  };

  const iris = (radius: number) => `ellipse(${radius}% ${radius}% at ${origin.x}px ${origin.y}px)`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="site-menu"
          ref={panelRef}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          data-lenis-prevent
          className="fixed inset-0 z-[70] flex h-[100dvh] flex-col overflow-y-auto overscroll-contain bg-forest-dark text-paper"
          style={{
            paddingTop: 'env(safe-area-inset-top)',
            paddingRight: 'env(safe-area-inset-right)',
            paddingBottom: 'env(safe-area-inset-bottom)',
            paddingLeft: 'env(safe-area-inset-left)',
          }}
          initial={{ clipPath: iris(0) }}
          animate={{
            clipPath: iris(150),
            transition: reducedMotion ? { duration: 0 } : { duration: OPEN_SECONDS, ease: bezier.out },
          }}
          exit={{
            clipPath: iris(0),
            transition: reducedMotion ? { duration: 0 } : { duration: CLOSE_SECONDS, ease: bezier.inOut },
          }}
        >
          {/* Top bar mirrors the nav so the close button sits where the menu button was. */}
          <div className="flex items-center justify-between px-7 pt-5">
            <span className="font-sans text-base font-extrabold tracking-tight" aria-hidden="true">
              MJ
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="grid h-11 w-11 place-items-center rounded-xl text-paper/80 transition-colors duration-200 hover:bg-paper/10 hover:text-paper"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>

          <nav aria-label="Sections" className="flex flex-1 flex-col justify-center px-7 py-10">
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{
                show: { transition: { staggerChildren: stagger.tight, delayChildren: duration.fast } },
              }}
              className="space-y-1"
            >
              {links.map((link, i) => (
                <motion.li
                  key={link.href}
                  variants={{
                    hidden: { opacity: 0, y: distance.lg },
                    show: { opacity: 1, y: 0, transition: springs.gentle },
                  }}
                >
                  <a
                    href={link.href}
                    onClick={goTo(link.href)}
                    className="flex min-h-11 items-baseline gap-4 py-1.5 text-[clamp(2.25rem,10vw,3.5rem)] font-extrabold leading-none tracking-[-0.035em] transition-colors duration-200 hover:text-signal"
                  >
                    <span className="font-mono text-sm font-normal tracking-normal text-signal">
                      [{String(i + 1).padStart(2, '0')}]
                    </span>
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
          </nav>

          <div className="space-y-5 border-t border-paper/10 px-7 py-6">
            <a
              href={`mailto:${profile.email}`}
              className="flex min-h-11 items-center font-mono text-sm text-paper/85 underline decoration-paper/30 underline-offset-4 hover:decoration-signal"
            >
              {profile.email}
            </a>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="grid h-11 w-11 place-items-center rounded-xl text-paper/75 hover:bg-paper/10 hover:text-paper"
                >
                  <Github className="h-5 w-5" strokeWidth={1.5} />
                </a>
                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="grid h-11 w-11 place-items-center rounded-xl text-paper/75 hover:bg-paper/10 hover:text-paper"
                  >
                    <Linkedin className="h-5 w-5" strokeWidth={1.5} />
                  </a>
                )}
                <p className="ml-3 flex items-center gap-2 font-mono text-xs text-paper/65">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                  Chennai · <LiveClock /> IST
                </p>
              </div>
              <FxToggle size="lg" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
