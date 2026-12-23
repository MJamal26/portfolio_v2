/**
 * One shared, passive `pointermove` listener for every pointer-driven effect
 * (hero canvas, project tilt, cursor pills, previews). Only real mouse/trackpad movement is reported, and the
 * window listener exists only while something is subscribed.
 */

export interface PointerSample {
  /** Viewport position in px. */
  x: number;
  y: number;
  /** Position relative to the viewport centre, -1 … 1 on each axis. */
  nx: number;
  ny: number;
}

type Listener = (sample: PointerSample) => void;

const listeners = new Set<Listener>();

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return;
  const sample: PointerSample = {
    x: event.clientX,
    y: event.clientY,
    nx: (event.clientX / window.innerWidth) * 2 - 1,
    ny: (event.clientY / window.innerHeight) * 2 - 1,
  };
  listeners.forEach((listener) => listener(sample));
}

export function subscribePointer(listener: Listener): () => void {
  if (listeners.size === 0) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('pointermove', onPointerMove);
  };
}

/**
 * Ignore small movements around the centre (default ±5 %), then rescale so the
 * output still spans -1 … 1. Keeps the hero still while the cursor rests near it.
 */
export function deadZone(value: number, zone = 0.05): number {
  const magnitude = Math.abs(value);
  if (magnitude <= zone) return 0;
  return (Math.sign(value) * (magnitude - zone)) / (1 - zone);
}
