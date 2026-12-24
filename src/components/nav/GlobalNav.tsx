import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useLenis } from 'lenis/react';
import { ArrowLeft } from 'lucide-react';
import { heroConfig } from '@/config';
import { useActiveSection } from '@/hooks/useActiveSection';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';
import { FxToggle } from './FxToggle';
import { LiveClock } from './LiveClock';
import { MenuDrawer } from './MenuDrawer';

type Tone = 'dark' | 'light';

const LINKS = heroConfig.navLinks;
const SECTION_IDS = LINKS.map((link) => link.href.replace('#', ''));

/**
 * Light or dark, depending on the section currently under the nav. Sections (and the
 * footer) opt in with `data-surface="light"`; everything else counts as dark. Only those
 * landmarks count (D-31): smaller parts that set `data-surface` for their own focus ring
 * or colours, such as the slide-to-email control or a card's proof drawer, would flip the
 * nav for a moment as they scroll past.
 */
function useToneUnderNav(navRef: RefObject<HTMLElement | null>, pathname: string): Tone {
  const [tone, setTone] = useState<Tone>('dark');

  const check = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    const rect = nav.getBoundingClientRect();
    const under = document
      .elementsFromPoint(window.innerWidth / 2, rect.top + rect.height / 2)
      .find((el) => !nav.contains(el));
    const surface = under?.closest('section[data-surface], footer[data-surface]')?.getAttribute('data-surface');
    const next: Tone = surface === 'light' ? 'light' : 'dark';
    setTone((current) => (current === next ? current : next));
  }, [navRef]);

  useEffect(() => {
    // Native scroll events cover every source: Lenis (it scrolls the window),
    // scrollIntoView, keyboard and reduced-motion scrolling. One check per frame.
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        check();
      });
    };
    schedule(); // after layout settles on route change
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [check, pathname]);

  return tone;
}

/** Fixed glass nav: monogram + Chennai time, section links with an active pill, FX toggle, mobile menu. */
export function GlobalNav() {
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const lenis = useLenis();
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const tone = useToneUnderNav(navRef, pathname);
  const active = useActiveSection(SECTION_IDS, onHome ? pathname : null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [irisOrigin, setIrisOrigin] = useState({ x: 0, y: 0 });
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const light = tone === 'light';

  const openMenu = () => {
    const rect = menuButtonRef.current?.getBoundingClientRect();
    if (rect) setIrisOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setMenuOpen(true);
  };

  return (
    <>
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <nav
          ref={navRef}
          aria-label="Primary"
          className={cn(
            'pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-2 rounded-2xl border px-3 py-1.5 shadow-[0_8px_32px_rgba(13,19,16,0.18)] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,color] duration-300',
            light
              ? 'border-ink/10 bg-paper/75 text-ink'
              : 'border-paper/10 bg-forest-dark/60 text-paper',
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Link
              to="/"
              aria-label="MJ, Mohamed Jamal: home"
              onClick={() => onHome && lenis?.scrollTo(0)}
              className="grid h-11 min-w-11 place-items-center rounded-xl px-2 font-sans text-base font-extrabold tracking-tight"
            >
              {heroConfig.brandName}
            </Link>
            <p
              className={cn(
                'flex items-center gap-2 whitespace-nowrap font-mono text-[11px]',
                light ? 'text-ink/65' : 'text-paper/65',
                !onHome && 'hidden sm:flex',
              )}
            >
              <span
                aria-hidden="true"
                className={cn('h-1.5 w-1.5 rounded-full', light ? 'bg-signal-deep' : 'bg-signal')}
              />
              <span className="sr-only">Local time in </span>Chennai · <LiveClock /> IST
            </p>
          </div>

          {onHome ? (
            <ul className="hidden items-center md:flex">
              {LINKS.map((link) => {
                const isActive = active === link.href.slice(1);
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={isActive ? 'location' : undefined}
                      className={cn(
                        'relative flex h-10 items-center rounded-xl px-3.5 text-sm font-medium transition-colors duration-200',
                        isActive
                          ? light ? 'text-ink' : 'text-paper'
                          : light ? 'text-ink/65 hover:text-ink' : 'text-paper/65 hover:text-paper',
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          aria-hidden="true"
                          className={cn('absolute inset-0 rounded-xl', light ? 'bg-ink/[0.07]' : 'bg-paper/10')}
                          transition={springs.snappy}
                        />
                      )}
                      <span className="relative">{link.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Link
              to="/"
              className={cn(
                'flex h-11 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-medium transition-colors duration-200',
                light ? 'hover:bg-ink/[0.07]' : 'hover:bg-paper/10',
              )}
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Back to home
            </Link>
          )}

          <div className="flex items-center gap-2">
            {/* Compact switch where the full toggle doesn't fit: tablets, and phones off the
                home page (on home, phones reach it in the menu drawer). */}
            <FxToggle
              tone={tone}
              variant="compact"
              className={onHome ? 'hidden md:grid lg:hidden' : 'grid lg:hidden'}
            />
            <FxToggle tone={tone} className="hidden lg:flex" />
            {onHome && (
              <button
                ref={menuButtonRef}
                type="button"
                onClick={openMenu}
                aria-label="Open menu"
                aria-expanded={menuOpen}
                aria-controls="site-menu"
                className={cn(
                  'grid h-11 w-11 place-items-center rounded-xl transition-colors duration-200 md:hidden',
                  light ? 'hover:bg-ink/[0.07]' : 'hover:bg-paper/10',
                )}
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeWidth={1.75} d="M4 8h16M4 16h16" />
                </svg>
              </button>
            )}
          </div>
        </nav>
      </header>

      <MenuDrawer
        open={menuOpen}
        origin={irisOrigin}
        onClose={closeMenu}
        returnFocusRef={menuButtonRef}
        links={LINKS}
      />
    </>
  );
}
