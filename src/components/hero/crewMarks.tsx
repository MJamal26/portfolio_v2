/**
 * The AI crew's emblems (D-23, D-24): original glyphs drawn for this site to stand for
 * each tool. They are not the tools' official logos; the name under each one says who
 * it is. The crew itself is listed in crew.ts.
 *
 * Each glyph is a "shape" painted with two inks (body and accent). `CrewModel` turns a
 * shape into a solid-looking 3D object with plain CSS 3D: the shape is stacked in thin
 * layers along Z, dark at the back and lighter towards the front, under a metallic
 * front face with a lime glow. No WebGL.
 */
import { useId, type ComponentType, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface ShapePaint {
  body: string;
  accent: string;
}

/** Six heavy arcs turning around a hexagon: research, read from every side. */
export function ResearcherShape({ body, accent }: ShapePaint) {
  return (
    <g transform="translate(32 32)" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path key={deg} d="M0 -22 A 13 13 0 0 1 12.5 -9" stroke={body} strokeWidth={4.8} transform={`rotate(${deg})`} />
      ))}
      <polygon points="0,-7.5 6.5,-3.75 6.5,3.75 0,7.5 -6.5,3.75 -6.5,-3.75" stroke={accent} strokeWidth={3.6} />
    </g>
  );
}

/** A rising arch inside a tilted orbit: everything moves around it. */
export function OrchestratorShape({ body, accent }: ShapePaint) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="32" cy="35" rx="26" ry="9" transform="rotate(-20 32 35)" stroke={accent} strokeWidth={3.4} />
      <path d="M14 51 L32 12 L50 51" stroke={body} strokeWidth={5.4} />
      <path d="M23 37.5 H41" stroke={accent} strokeWidth={4} />
      <circle cx="32" cy="12" r="4.6" fill={accent} />
    </g>
  );
}

/** Twelve rays, long and short: the builder at work. */
export function BuilderShape({ body, accent }: ShapePaint) {
  return (
    <g transform="translate(32 32)" fill="none" strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="0"
          y1="-7"
          x2="0"
          y2={i % 2 === 0 ? -24 : -17}
          stroke={i % 3 === 0 ? accent : body}
          strokeWidth={i % 2 === 0 ? 4.6 : 3.6}
          transform={`rotate(${i * 30})`}
        />
      ))}
      <circle r="5.6" fill={accent} />
    </g>
  );
}

/* Side-wall inks, back to front: obsidian/emerald steel for the body, deep olive for the accent. */
const BODY_BACK = [13, 19, 16];
const BODY_EDGE = [92, 108, 98];
const ACCENT_BACK = [34, 48, 10];
const ACCENT_EDGE = [128, 160, 30];

const ink = (from: number[], to: number[], t: number) =>
  `rgb(${from.map((c, i) => Math.round(c + (to[i] - c) * t)).join(',')})`;

interface CrewModelProps extends HTMLAttributes<HTMLDivElement> {
  Shape: ComponentType<ShapePaint>;
  className?: string;
  /** Total thickness in px, and how many layers build it. */
  depth?: number;
  layers?: number;
}

/**
 * A shape extruded into a 3D model. The element itself is the 3D object
 * (`preserve-3d`): rotate it with transforms, inside a parent that sets `perspective`.
 */
export function CrewModel({ Shape, className, depth = 14, layers = 10, ...rest }: CrewModelProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <div aria-hidden="true" {...rest} className={cn('relative [transform-style:preserve-3d]', className)}>
      {Array.from({ length: layers }, (_, i) => {
        const t = i / (layers - 1);
        const front = i === layers - 1;
        return (
          <svg
            key={i}
            viewBox="0 0 64 64"
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{
              transform: `translateZ(${((t - 0.5) * depth).toFixed(2)}px)`,
              filter: front ? 'drop-shadow(0 0 5px rgba(200,245,59,0.4))' : undefined,
            }}
          >
            {front && (
              <defs>
                <linearGradient id={`${id}b`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="0.32" stopColor="#dfe4dc" />
                  <stop offset="0.52" stopColor="#97a199" />
                  <stop offset="0.74" stopColor="#f1f4ee" />
                  <stop offset="1" stopColor="#aeb7ae" />
                </linearGradient>
                <linearGradient id={`${id}a`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#f2ffbe" />
                  <stop offset="0.45" stopColor="#c8f53b" />
                  <stop offset="1" stopColor="#86ab16" />
                </linearGradient>
              </defs>
            )}
            <Shape
              body={front ? `url(#${id}b)` : ink(BODY_BACK, BODY_EDGE, t)}
              accent={front ? `url(#${id}a)` : ink(ACCENT_BACK, ACCENT_EDGE, t)}
            />
          </svg>
        );
      })}
    </div>
  );
}
