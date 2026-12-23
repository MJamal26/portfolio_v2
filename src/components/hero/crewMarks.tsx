/**
 * Marks for the AI-crew sequence (D-23): original monoline glyphs in paper and signal,
 * drawn for this site to stand for each tool. They are not the tools' official logos;
 * the name under each one says who it is. The crew itself is listed in crew.ts.
 */
export interface MarkProps {
  className?: string;
}

/** Six arcs turning around a hexagon: research, read from every side. */
export function ResearcherMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <g transform="translate(32 32)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path key={deg} d="M0 -22 A 13 13 0 0 1 12.5 -9" stroke="#f4f4ed" strokeWidth={3} transform={`rotate(${deg})`} />
        ))}
        <polygon points="0,-7.5 6.5,-3.75 6.5,3.75 0,7.5 -6.5,3.75 -6.5,-3.75" stroke="#c8f53b" strokeWidth={2.4} />
      </g>
    </svg>
  );
}

/** A rising arch inside a tilted orbit: everything moves around it. */
export function OrchestratorMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <ellipse cx="32" cy="35" rx="26" ry="9" transform="rotate(-20 32 35)" stroke="#c8f53b" strokeWidth={2.2} />
      <path d="M14 50 L32 13 L50 50" stroke="#f4f4ed" strokeWidth={3.4} />
      <path d="M23.5 37 H40.5" stroke="#c8f53b" strokeWidth={2.6} />
      <circle cx="32" cy="13" r="3.2" fill="#c8f53b" />
    </svg>
  );
}

/** Twelve rays, long and short: the builder at work. */
export function BuilderMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" strokeLinecap="round" aria-hidden="true" className={className}>
      <g transform="translate(32 32)">
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="0"
            y1="-6.5"
            x2="0"
            y2={i % 2 === 0 ? -23 : -16}
            stroke={i % 3 === 0 ? '#c8f53b' : '#f4f4ed'}
            strokeWidth={i % 2 === 0 ? 3.2 : 2.4}
            transform={`rotate(${i * 30})`}
          />
        ))}
        <circle r="4.2" fill="#c8f53b" />
      </g>
    </svg>
  );
}
