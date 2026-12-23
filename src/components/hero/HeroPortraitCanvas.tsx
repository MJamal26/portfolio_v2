import { useEffect, useRef, type RefObject } from 'react';
import { createHeroEngine, type HeroEngine } from './heroEngine';

interface HeroPortraitCanvasProps {
  slotRef: RefObject<HTMLElement | null>;
  imgRef: RefObject<HTMLImageElement | null>;
  /** Draw the portrait in the canvas; the <img> underneath fades out meanwhile. */
  portraitOn: boolean;
  /** Sweep the alternate portrait up the figure. */
  alter: boolean;
  halftone: boolean;
  /** Touch-first device. Read once, when the canvas starts. */
  coarse: boolean;
  onReady: () => void;
  onLost: () => void;
}

/**
 * The hero's WebGL layer: terrain lines across the whole hero, and the portrait with
 * its fluid wake revealing the alternate portrait. Covers the hero section and never takes pointer
 * events. Loaded lazily, only on devices that can run it (see Hero).
 */
export default function HeroPortraitCanvas({
  slotRef,
  imgRef,
  portraitOn,
  alter,
  halftone,
  coarse,
  onReady,
  onLost,
}: HeroPortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<HeroEngine | null>(null);
  const callbacks = useRef({ onReady, onLost });
  const coarseAtStart = useRef(coarse);

  useEffect(() => {
    callbacks.current = { onReady, onLost };
  }, [onReady, onLost]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const portrait = imgRef.current;
    const slot = slotRef.current;
    if (!canvas || !portrait || !slot) return;
    const engine = createHeroEngine({
      canvas,
      portrait,
      slot,
      coarse: coarseAtStart.current,
      onReady: () => callbacks.current.onReady(),
      onLost: () => callbacks.current.onLost(),
    });
    if (!engine) {
      callbacks.current.onLost();
      return;
    }
    engineRef.current = engine;
    return () => {
      engineRef.current = null;
      engine.dispose();
    };
  }, [imgRef, slotRef]);

  useEffect(() => {
    engineRef.current?.setPortrait(portraitOn);
  }, [portraitOn]);

  useEffect(() => {
    engineRef.current?.setAlter(alter);
  }, [alter]);

  useEffect(() => {
    engineRef.current?.setHalftone(halftone);
  }, [halftone]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[25] h-full w-full" />;
}
