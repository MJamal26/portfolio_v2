import { useRef, useCallback } from 'react';

const TEXT  = 'MOHAMED JAMAL';
const CHARS = TEXT.split('');

/* ── Tuning ── */
const RADIUS    = 130;  // px — how wide the effect zone is
const MAX_SHIFT = 9;    // px — max cyan/red channel split at cursor centre
const MAX_SKEW  = 3;    // deg — slight horizontal lean at peak

function influence(dist: number): number {
  // Smooth power falloff — stays wide, drops gradually at edges
  return Math.max(0, 1 - dist / RADIUS) ** 0.7;
}

export function GlitchText() {
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);

  /* Direct DOM — no React re-renders on mousemove */
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    spanRefs.current.forEach((span) => {
      if (!span || span.dataset.space) return;

      const rect  = span.getBoundingClientRect();
      const cx    = rect.left + rect.width / 2;
      const dist  = Math.abs(e.clientX - cx);
      const inf   = influence(dist);

      if (inf < 0.02) {
        // Outside zone — fully clean
        span.style.textShadow = 'none';
        span.style.transform  = 'none';
        return;
      }

      const shift = (inf * MAX_SHIFT).toFixed(2);
      const skew  = (inf * MAX_SKEW).toFixed(2);
      const alpha = (inf * 0.85).toFixed(2);

      span.style.textShadow = [
        `-${shift}px 0 rgba(0,230,255,${alpha})`,
        ` ${shift}px 0 rgba(255,30,55,${alpha})`,
      ].join(',');

      span.style.transform = `skewX(-${skew}deg)`;
    });
  }, []);

  /* Smooth reset on leave — CSS transition handles the ease-out */
  const handleMouseLeave = useCallback(() => {
    spanRefs.current.forEach((span) => {
      if (!span) return;
      span.style.textShadow = 'none';
      span.style.transform  = 'none';
    });
  }, []);

  return (
    <div
      className="relative w-full"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="flex flex-nowrap"
        style={{
          fontFamily   : "'Manrope', sans-serif",
          fontSize     : 'clamp(2rem, 7vw, 5rem)',
          fontWeight   : 800,
          lineHeight   : 1.05,
          textTransform: 'uppercase',
          letterSpacing: '-0.03em',
          color        : '#ffffff',
          userSelect   : 'none',
        }}
      >
        {CHARS.map((ch, i) => (
          <span
            key={i}
            ref={(el) => { spanRefs.current[i] = el; }}
            data-space={ch === ' ' ? 'true' : undefined}
            style={{
              display        : 'inline-block',
              willChange     : 'transform, text-shadow',
              /* CSS transition gives the smooth ease as the cursor sweeps */
              transition     : 'text-shadow 0.18s ease, transform 0.18s ease',
              transformOrigin: 'center bottom',
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </div>
    </div>
  );
}
