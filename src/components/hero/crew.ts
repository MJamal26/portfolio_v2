/** The AI crew of the hero's sequence (D-23), in order of appearance. */
export interface CrewMember {
  name: string;
  role: string;
  /** A 384×384 transparent 3D render of the tool's emblem, in public/crew/ (D-27). */
  src: string;
  /** Root note of the entrance sound, in Hz. */
  note: number;
}

export const CREW: CrewMember[] = [
  { name: 'ChatGPT', role: 'The Researcher', src: '/crew/chatgpt.webp', note: 329.63 },
  { name: 'Antigravity', role: 'The Orchestrator', src: '/crew/antigravity.webp', note: 220 },
  { name: 'Claude', role: 'The One in Work', src: '/crew/claude.webp', note: 293.66 },
];

/** Held so the browser keeps the fetched renders in its memory cache. */
const preloaded: HTMLImageElement[] = [];

/**
 * Starts fetching the three renders, once. The thunder button calls it on its first tap,
 * so a visitor who never presses it downloads none of them.
 */
export function preloadCrew() {
  if (preloaded.length || typeof Image === 'undefined') return;
  for (const { src } of CREW) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    preloaded.push(img);
  }
}
