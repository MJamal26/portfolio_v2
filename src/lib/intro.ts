/**
 * Intro state shared by the page loader and anything that should wait for it
 * (the hero entrance, the hero canvas). Decided once per page load:
 * the intro plays once per browser session and never under reduced motion.
 *
 * Replay ("Replay intro" in the footer):
 * 1. `replayIntro()` asks the loader to show again (`REQUEST_EVENT`).
 * 2. Once the shutters cover the page, the loader calls `beginIntro()`, which marks the
 *    intro as playing and tells listeners (`REPLAY_EVENT`) to reset their entrances.
 * 3. `finishIntro()` releases them as the shutters open, exactly as on first load.
 */
import { MEDIA, matchesMedia } from '@/hooks/useSafeMotion';

const SESSION_KEY = 'mj:intro-played';
const DONE_EVENT = 'mj:intro-done';
const REQUEST_EVENT = 'mj:intro-replay-request';
const REPLAY_EVENT = 'mj:intro-replay';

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

/** Whether an intro is showing right now (first load or a replay). */
export const isIntroPlaying = () => playing;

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

/** Shows the loader again. Does nothing under reduced motion or while one is showing. */
export function replayIntro() {
  if (playing || matchesMedia(MEDIA.reducedMotion)) return;
  window.dispatchEvent(new Event(REQUEST_EVENT));
}

/** For the loader: called when a replay is requested. */
export function onReplayRequest(callback: () => void): () => void {
  window.addEventListener(REQUEST_EVENT, callback);
  return () => window.removeEventListener(REQUEST_EVENT, callback);
}

/** For the loader: the page is covered, so entrances can reset out of sight. */
export function beginIntro() {
  if (playing) return;
  playing = true;
  window.dispatchEvent(new Event(REPLAY_EVENT));
}

/** Runs `callback` each time a replay starts (the page is covered at that point). */
export function onIntroReplay(callback: () => void): () => void {
  window.addEventListener(REPLAY_EVENT, callback);
  return () => window.removeEventListener(REPLAY_EVENT, callback);
}
