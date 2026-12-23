/**
 * Motion tokens: the only place durations, eases, distances and springs are defined.
 * GSAP, Motion (motion/react) and CSS all read from here, so the whole site moves
 * with one rhythm. Durations are in seconds.
 */

export const duration = {
  instant: 0.08,
  fast: 0.18,
  base: 0.35,
  slow: 0.6,
  reveal: 0.9,
  hero: 1.1,
} as const;

/** Cubic-bezier control points, usable by Motion (`ease: bezier.out`) and CSS (`cssBezier`). */
export const bezier = {
  /** Editorial block-wipe / iris ease used for structural reveals. */
  signature: [0.65, 0.05, 0, 1],
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

/** GSAP ease names. `signature` is registered from `bezier.signature` in `lib/gsap.ts`. */
export const ease = {
  signature: 'signature',
  out: 'power3.out',
  inOut: 'power4.inOut',
  linear: 'none',
} as const;

/** Travel distances in px. */
export const distance = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 32,
  xl: 60,
} as const;

/** Stagger between siblings, in seconds. */
export const stagger = {
  tight: 0.06,
  base: 0.1,
  loose: 0.15,
} as const;

/** Spring presets for Motion. */
export const springs = {
  snappy: { type: 'spring', stiffness: 300, damping: 30 },
  gentle: { type: 'spring', stiffness: 120, damping: 14 },
  press: { type: 'spring', stiffness: 600, damping: 35 },
  /** Low damping so a squashed button overshoots once on release (Sakuga "squashy"). */
  squash: { type: 'spring', stiffness: 520, damping: 13 },
} as const;

/** ScrollTrigger start positions. */
export const scrollStart = {
  reveal: 'top 85%',
  group: 'top 80%',
} as const;

export const cssBezier = (points: readonly [number, number, number, number]) =>
  `cubic-bezier(${points.join(', ')})`;
