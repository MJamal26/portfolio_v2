import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { gsap, useGSAP } from '@/lib/gsap';
import { duration, ease } from '@/lib/motion-tokens';
import { MEDIA, matchesMedia } from '@/hooks/useSafeMotion';

const SESSION_KEY = 'mj:intro-played';
const WORD = 'JAMAL';
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SCRAMBLE_SECONDS = 0.45;
/** Never hold the page longer than this waiting for fonts. */
const FONT_WAIT_MS = 450;

function introAlreadyPlayed(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroPlayed() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Storage can be unavailable (e.g. some private modes). The intro just replays.
  }
}

/**
 * Short intro wipe (≤ ~0.9 s): plays once per browser session, waits briefly for web
 * fonts, and is skipped entirely with reduced motion. Scrolling is paused while it shows.
 */
export default function PageLoader() {
  const [visible, setVisible] = useState(
    () => !introAlreadyPlayed() && !matchesMedia(MEDIA.reducedMotion),
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    if (visible) lenis.stop();
    else lenis.start();
  }, [visible, lenis]);

  useGSAP(
    (_, contextSafe) => {
      if (!visible || !contextSafe) return;

      const fontsReady = Promise.race([
        document.fonts?.ready ?? Promise.resolve(),
        new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
      ]);

      const exit = contextSafe(() => {
        gsap.to(containerRef.current, {
          yPercent: -100,
          duration: duration.base,
          ease: ease.inOut,
          onComplete: () => {
            markIntroPlayed();
            setVisible(false);
          },
        });
      });

      const state = { progress: 0 };
      gsap.to(state, {
        progress: 1,
        duration: SCRAMBLE_SECONDS,
        ease: 'none',
        onUpdate: () => {
          const revealed = Math.floor(state.progress * WORD.length);
          let text = WORD.slice(0, revealed);
          for (let i = revealed; i < WORD.length; i++) {
            text += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          if (wordRef.current) wordRef.current.textContent = text;
        },
        onComplete: () => {
          if (wordRef.current) wordRef.current.textContent = WORD;
          fontsReady.then(exit);
        },
      });
    },
    { scope: containerRef, dependencies: [visible] },
  );

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-forest-dark"
    >
      <p
        ref={wordRef}
        className="whitespace-nowrap px-4 font-sans font-extrabold uppercase tracking-tighter text-paper tabular-nums"
        style={{ fontSize: 'clamp(2.5rem, 13vw, 6rem)' }}
      >
        {WORD}
      </p>
    </div>
  );
}
