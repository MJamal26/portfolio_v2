/**
 * Intro state shared by the page loader and anything that should wait for it
 * (the hero entrance). Decided once per page load:
 * the intro plays once per browser session and never under reduced motion.
 */
import { MEDIA, matchesMedia } from '@/hooks/useSafeMotion';

const SESSION_KEY = 'mj:intro-played';
const DONE_EVENT = 'mj:intro-done';

function alreadyPlayed(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

let playing =
  typeof window !== 'undefined' && !alreadyPlayed() && !matchesMedia(MEDIA.reducedMotion);

/** Whether the loader shows on this page load. Read once by `PageLoader`. */
export const introPlaysOnLoad = playing;

/** Call as the loader starts leaving, so entrances overlap the exit wipe. */
export function finishIntro() {
  if (!playing) return;
  playing = false;
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Storage can be unavailable (some private modes); the intro just replays.
  }
  window.dispatchEvent(new Event(DONE_EVENT));
}

/** Runs `callback` now if no intro is playing, otherwise as soon as it finishes. */
export function onIntroDone(callback: () => void): () => void {
  if (!playing) {
    callback();
    return () => {};
  }
  window.addEventListener(DONE_EVENT, callback, { once: true });
  return () => window.removeEventListener(DONE_EVENT, callback);
}
