import { useSyncExternalStore } from 'react';

export const MEDIA = {
  reducedMotion: '(prefers-reduced-motion: reduce)',
  /** A real mouse/trackpad: hover-only effects (cursor previews, magnetic buttons) are allowed. */
  finePointer: '(hover: hover) and (pointer: fine)',
  /** A phone: touch-first with a small viewport (under 768px wide, or under 500px tall in landscape). Tablets are not phones. */
  phone: '(pointer: coarse) and (max-width: 767px), (pointer: coarse) and (max-height: 500px)',
} as const;

const subscribers = new Map<string, (onChange: () => void) => () => void>();

function subscribeTo(query: string) {
  let subscribe = subscribers.get(query);
  if (!subscribe) {
    subscribe = (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    };
    subscribers.set(query, subscribe);
  }
  return subscribe;
}

/** Live media-query match. Re-renders when the user changes the OS setting. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    subscribeTo(query),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** One-off read for code that runs outside React (e.g. a lazy `useState` initialiser). */
export function matchesMedia(query: string): boolean {
  return typeof window !== 'undefined' && window.matchMedia(query).matches;
}

/**
 * Motion capability flags for the current device, all reactive:
 * - `reducedMotion`: the user asked for less motion. Skip transforms; content must still appear.
 * - `canHover`: hover-only effects are allowed (not on touch).
 * - `lowPower`: few CPU cores. Skip non-essential heavy effects such as WebGL.
 */
export function useSafeMotion() {
  const reducedMotion = useMediaQuery(MEDIA.reducedMotion);
  const canHover = useMediaQuery(MEDIA.finePointer);
  const lowPower =
    typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 4;
  return { reducedMotion, canHover, lowPower };
}
