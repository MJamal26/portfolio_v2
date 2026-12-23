/**
 * Small engineered illustrations for the About bento cards. Each one has a "before"
 * state that resolves when its card is hovered. The before state only exists for a
 * mouse without reduced motion (`[@media(hover:hover)]:motion-safe:`); everyone else
 * sees the resolved picture, static. All decorative: hidden from assistive tech.
 */
import type { CSSProperties } from 'react';

/** Shared easing for the reveals (the site's signature curve). */
const SNAP = 'transition-[transform,opacity] duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)]';

/** [01] Web: a component wireframe whose blocks snap into a measured grid. */
export function WebVisual() {
  const blocks = [
    'left-2 right-2 top-6 h-3 bg-forest-dark [@media(hover:hover)]:motion-safe:translate-x-4 [@media(hover:hover)]:motion-safe:-rotate-[5deg]',
    'bottom-2 left-2 top-11 w-10 border border-signal-deep/45 bg-signal-deep/25 delay-75 [@media(hover:hover)]:motion-safe:-translate-x-3 [@media(hover:hover)]:motion-safe:translate-y-3 [@media(hover:hover)]:motion-safe:rotate-[7deg]',
    'left-14 right-2 top-11 h-8 border border-ink/25 bg-ink/20 delay-100 [@media(hover:hover)]:motion-safe:translate-x-4 [@media(hover:hover)]:motion-safe:-translate-y-2 [@media(hover:hover)]:motion-safe:rotate-[4deg]',
    'bottom-2 left-14 right-2 top-[5.25rem] border border-signal-deep/35 bg-signal-deep/15 delay-150 [@media(hover:hover)]:motion-safe:-translate-x-4 [@media(hover:hover)]:motion-safe:translate-y-2 [@media(hover:hover)]:motion-safe:-rotate-[6deg]',
  ];
  return (
    <div aria-hidden="true" className="relative mx-auto h-32 w-full max-w-[16rem]">
      <div
        className={`absolute -inset-2 rounded-xl border-[1.5px] border-dashed border-signal-deep ${SNAP} [@media(hover:hover)]:motion-safe:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100`}
      />
      <span
        className={`absolute -top-2 right-4 z-[1] -translate-y-1/2 rounded bg-forest-dark px-1.5 py-0.5 font-mono text-[10px] text-signal ${SNAP} [@media(hover:hover)]:motion-safe:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100`}
      >
        19.2 · TS
      </span>
      <div className="absolute inset-0 rounded-lg border border-ink/30 bg-paper shadow-sm">
        <span className="absolute left-2 top-1 font-mono text-[10px] text-ink/60">&lt;App /&gt;</span>
        {blocks.map((place, i) => (
          <span
            key={place}
            className={`absolute rounded-[0.3rem] ${SNAP} [@media(hover:hover)]:group-hover/card:translate-x-0 [@media(hover:hover)]:group-hover/card:translate-y-0 [@media(hover:hover)]:group-hover/card:rotate-0 ${place}`}
          >
            {/* The app bar's status light. */}
            {i === 0 && <span className="absolute right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-signal" />}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The phones also cast a shadow as they fan out. */
const PHONE_MOTION =
  'transition-[transform,opacity,box-shadow] duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] [@media(hover:hover)]:group-hover/card:shadow-[0_10px_22px_-10px_rgba(17,23,20,0.45)]';

function MiniPhone({ label, className }: { label: string; className: string }) {
  return (
    <div className={`absolute left-1/2 top-1 h-28 w-[3.6rem] rounded-[0.9rem] border-2 border-ink/80 bg-paper p-1 ${PHONE_MOTION} ${className}`}>
      <span className="mx-auto mb-1 block h-1 w-4 rounded-full bg-ink/70" />
      <span className="block h-2.5 rounded-sm bg-forest-dark" />
      <span className="mt-1 block h-5 rounded-sm bg-signal-deep/25" />
      <span className="mt-1 block h-1.5 w-3/4 rounded-full bg-ink/25" />
      <span className="mt-1 block h-1.5 w-1/2 rounded-full bg-ink/25" />
      <span className={`absolute inset-x-0 -bottom-5 text-center font-mono text-[10px] text-ink/65 ${SNAP} [@media(hover:hover)]:motion-safe:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100`}>
        {label}
      </span>
    </div>
  );
}

/** [02] iOS & Android: two stacked phones fan apart to show the contract between them. */
export function PlatformsVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-36 w-full max-w-[16rem]">
      <div
        className={`absolute left-1/2 top-[2.9rem] flex -translate-x-1/2 items-center gap-1 ${SNAP} [@media(hover:hover)]:motion-safe:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100`}
      >
        <span className="h-px w-2.5 border-t border-dashed border-signal-deep" />
        <span className="rounded-full border border-forest-dark bg-forest-dark px-1.5 py-0.5 font-mono text-[9px] text-signal">
          API
        </span>
        <span className="h-px w-2.5 border-t border-dashed border-signal-deep" />
      </div>
      <MiniPhone
        label="iOS"
        className="-translate-x-[5.8rem] -rotate-[8deg] [@media(hover:hover)]:motion-safe:-translate-x-[2.6rem] [@media(hover:hover)]:motion-safe:rotate-0 [@media(hover:hover)]:group-hover/card:-translate-x-[5.8rem] [@media(hover:hover)]:group-hover/card:-rotate-[8deg]"
      />
      <MiniPhone
        label="Android"
        className="translate-x-[2.2rem] rotate-[8deg] [@media(hover:hover)]:motion-safe:-translate-x-[1rem] [@media(hover:hover)]:motion-safe:rotate-0 [@media(hover:hover)]:group-hover/card:translate-x-[2.2rem] [@media(hover:hover)]:group-hover/card:rotate-[8deg]"
      />
    </div>
  );
}

const PIPES = ['M48 56 C78 56 78 28 108 28', 'M48 56 C78 56 78 84 108 84', 'M172 28 C202 28 202 56 232 56', 'M172 84 C202 84 202 56 232 56'];

function Box({ x, y, w, label, api = false }: { x: number; y: number; w: number; label: string; api?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={28}
        rx={7}
        className={
          api
            ? 'fill-paper stroke-ink/35 transition-colors duration-500 [@media(hover:hover)]:group-hover/card:stroke-signal-deep'
            : 'fill-paper stroke-ink/35'
        }
        strokeWidth={1.25}
      />
      <text x={x + w / 2} y={y + 17.5} textAnchor="middle" className="fill-ink/80 font-mono text-[10px]">
        {label}
      </text>
    </g>
  );
}

/** [03] APIs & cloud: a request travels through the API tier to the database and comes back 200 OK. */
export function PipelineVisual() {
  return (
    <svg aria-hidden="true" viewBox="0 0 280 120" className="mx-auto h-auto w-full max-w-[17rem] overflow-visible">
      {PIPES.map((d) => (
        <path key={d} d={d} fill="none" className="stroke-ink/35" strokeWidth={1.75} />
      ))}
      {PIPES.map((d, i) => (
        <path
          key={`pulse-${d}`}
          d={d}
          fill="none"
          pathLength={1}
          strokeDasharray="0.22 0.78"
          strokeLinecap="round"
          strokeWidth={3}
          className="stroke-signal-deep opacity-0 [@media(hover:hover)]:motion-safe:group-hover/card:[animation:route-pulse_1.4s_linear_infinite]"
          style={{ animationDelay: `${(i % 2) * 0.2 + (i > 1 ? 0.5 : 0)}s` } as CSSProperties}
        />
      ))}
      <Box x={4} y={42} w={44} label="REQ" />
      <Box x={108} y={14} w={64} label="GraphQL" api />
      <Box x={108} y={70} w={64} label="FastAPI" api />
      <Box x={232} y={42} w={44} label="DB" />
      <g
        className={`${SNAP} [transition-property:filter,opacity] [@media(hover:hover)]:motion-safe:opacity-60 [@media(hover:hover)]:group-hover/card:opacity-100 [@media(hover:hover)]:group-hover/card:[filter:drop-shadow(0_0_7px_rgba(31,110,82,0.6))]`}
      >
        <rect x={214} y={88} width={62} height={20} rx={10} className="fill-forest-dark" />
        <circle cx={226} cy={98} r={3} className="fill-signal" />
        <text x={252} y={101.5} textAnchor="middle" className="fill-paper font-mono text-[9.5px] font-semibold">
          200 OK
        </text>
      </g>
    </svg>
  );
}

/** Arc ticks every 18°, longer at the ends and the middle. */
const TICKS = Array.from({ length: 11 }, (_, i) => {
  const a = Math.PI - (i * Math.PI) / 10;
  const major = i === 0 || i === 5 || i === 10;
  const r1 = 90;
  const r2 = major ? 99 : 95;
  return { x1: 100 + Math.cos(a) * r1, y1: 104 - Math.sin(a) * r1, x2: 100 + Math.cos(a) * r2, y2: 104 - Math.sin(a) * r2, major };
});

/** Pivot of the needle in the SVG's user space. */
const PIVOT: CSSProperties = { transformBox: 'view-box', transformOrigin: '100px 104px' };

/**
 * [04] Engineer by training: a caliper gauge whose needle swings from systems to software.
 * The arc fill matches the needle: at a rotation of r degrees the filled share is (90 + r) / 180,
 * so -38° shows 0.28 of the arc (dash offset 0.72) and 44° shows 0.76 (offset 0.24).
 */
export function CaliperVisual() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 124" className="mx-auto h-auto w-full max-w-[19rem] overflow-visible">
      <path d="M20 104 A80 80 0 0 1 180 104" fill="none" className="stroke-ink/[0.22]" strokeWidth={8} strokeLinecap="round" />
      <path
        d="M20 104 A80 80 0 0 1 180 104"
        fill="none"
        pathLength={1}
        strokeDasharray="1 1"
        strokeWidth={8.5}
        strokeLinecap="round"
        className="stroke-signal-deep transition-[stroke-dashoffset] duration-700 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] [stroke-dashoffset:0.24] [@media(hover:hover)]:motion-safe:[stroke-dashoffset:0.72] [@media(hover:hover)]:group-hover/card:[stroke-dashoffset:0.24]"
      />
      {TICKS.map((t) => (
        <line key={t.x1} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} className={t.major ? 'stroke-ink/60' : 'stroke-ink/30'} strokeWidth={1.3} />
      ))}
      <g
        style={PIVOT}
        className="rotate-[44deg] transition-transform duration-700 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] [@media(hover:hover)]:motion-safe:-rotate-[38deg] [@media(hover:hover)]:group-hover/card:rotate-[44deg]"
      >
        <line x1={100} y1={104} x2={100} y2={38} className="stroke-ink" strokeWidth={2} strokeLinecap="round" />
        <circle cx={100} cy={38} r={4} className="fill-forest-dark" />
        <circle cx={100} cy={38} r={2.4} className="fill-signal" />
      </g>
      <circle cx={100} cy={104} r={6} className="fill-ink" />
      <circle cx={100} cy={104} r={2} className="fill-paper" />
      <text x={20} y={121} textAnchor="middle" className="fill-ink/75 font-mono text-[8px] tracking-[0.12em]">
        SYSTEMS
      </text>
      <text x={180} y={121} textAnchor="middle" className="fill-signal-deep font-mono text-[8px] font-semibold tracking-[0.12em]">
        SOFTWARE
      </text>
    </svg>
  );
}
