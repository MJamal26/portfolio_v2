import { useRef } from 'react';
import gsap from 'gsap';

interface WavyTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  /** Peak vertical travel in px (default 16) */
  amplitude?: number;
  /** Duration of one wave direction in seconds (default 0.55) */
  duration?: number;
  /** Per-character stagger delay in seconds (default 0.045) */
  stagger?: number;
}

export function WavyText({
  text,
  className = '',
  style,
  amplitude = 16,
  duration = 0.55,
  stagger = 0.045,
}: WavyTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tweensRef = useRef<gsap.core.Tween[]>([]);

  const startWave = () => {
    const container = containerRef.current;
    if (!container) return;

    const chars = container.querySelectorAll<HTMLSpanElement>('.wc');
    if (!chars.length) return;

    // Kill any existing tweens (e.g. return-to-rest tweens)
    gsap.killTweensOf(chars);
    tweensRef.current.forEach((t) => t.kill());
    tweensRef.current = [];

    chars.forEach((char, i) => {
      const t = gsap.to(char, {
        y: -amplitude,
        scaleY: 1.06,
        duration,
        ease: 'sine.inOut',
        delay: i * stagger,
        repeat: -1,
        yoyo: true,
        transformOrigin: 'bottom center',
      });
      tweensRef.current.push(t);
    });
  };

  const stopWave = () => {
    const container = containerRef.current;
    if (!container) return;

    const chars = container.querySelectorAll<HTMLSpanElement>('.wc');

    // Kill wave tweens
    tweensRef.current.forEach((t) => t.kill());
    tweensRef.current = [];
    gsap.killTweensOf(chars);

    // Smoothly return all chars to resting position
    gsap.to(chars, {
      y: 0,
      scaleY: 1,
      duration: 0.35,
      ease: 'power2.out',
      stagger: 0,
    });
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-wrap overflow-visible leading-none cursor-default ${className}`}
      style={style}
      onMouseEnter={startWave}
      onMouseLeave={stopWave}
    >
      {text.split('').map((char, i) => (
        <span
          key={i}
          className="wc inline-block"
          style={{ willChange: 'transform' }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </div>
  );
}
