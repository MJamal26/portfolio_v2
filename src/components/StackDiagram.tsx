import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { stackLinks, stackTiers, tech, type TechId } from '@/data/stack';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { cn } from '@/lib/utils';

interface Beam {
  key: string;
  d: string;
}

/**
 * Three-tier stack diagram: Clients ⇄ APIs ⇄ Data & cloud, joined by beams.
 * Tiers sit side by side from 640px and stack vertically below that; the beam
 * paths are measured from the real node positions, so they follow either layout.
 * A light pulse travels each beam while the diagram is on screen; under reduced
 * motion the beams are static lines.
 *
 * Every node is a toggle button: hovering, focusing or pressing one traces the
 * path through it (what it calls and what calls it), brightening those beams
 * and dimming the rest. The trace is also announced as text.
 */
function tracePath(start: TechId) {
  const links = new Set<string>();
  const nodes = new Set<TechId>([start]);
  // Walk downstream (from → to) and upstream (to → from) separately, so the trace is
  // the request path through this node rather than everything connected to it.
  for (const forward of [true, false]) {
    const queue = [start];
    while (queue.length) {
      const id = queue.shift()!;
      for (const [from, to] of stackLinks) {
        const [here, next] = forward ? [from, to] : [to, from];
        if (here !== id || links.has(`${from}-${to}`)) continue;
        links.add(`${from}-${to}`);
        nodes.add(next);
        queue.push(next);
      }
    }
  }
  return { links, nodes };
}

export function StackDiagram({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tierRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeRefs = useRef(new Map<TechId, HTMLElement>());
  const [beams, setBeams] = useState<Beam[]>([]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { reducedMotion, canHover } = useSafeMotion();
  const inView = useInView(containerRef);
  const [hovered, setHovered] = useState<TechId | null>(null);
  const [pinned, setPinned] = useState<TechId | null>(null);
  const active = hovered ?? pinned;
  const trace = useMemo(() => (active ? tracePath(active) : null), [active]);
  const traceText = active && trace
    ? `${tech[active].name} connects to ${[...trace.nodes].filter((id) => id !== active).map((id) => tech[id].name).join(', ')}.`
    : '';

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const box = container.getBoundingClientRect();
      const [first, second] = tierRefs.current;
      const vertical =
        !!first && !!second && second.getBoundingClientRect().top >= first.getBoundingClientRect().bottom - 1;

      const next = stackLinks.flatMap(([from, to]) => {
        const a = nodeRefs.current.get(from)?.getBoundingClientRect();
        const b = nodeRefs.current.get(to)?.getBoundingClientRect();
        if (!a || !b) return [];
        const ax = a.left - box.left;
        const ay = a.top - box.top;
        const bx = b.left - box.left;
        const by = b.top - box.top;
        let d: string;
        if (vertical) {
          const x1 = ax + a.width / 2;
          const y1 = ay + a.height;
          const x2 = bx + b.width / 2;
          const y2 = by;
          const my = (y1 + y2) / 2;
          d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
        } else {
          const x1 = ax + a.width;
          const y1 = ay + a.height / 2;
          const x2 = bx;
          const y2 = by + b.height / 2;
          const mx = (x1 + x2) / 2;
          d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        }
        return [{ key: `${from}-${to}`, d }];
      });

      setBeams(next);
      setSize({ width: box.width, height: box.height });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    nodeRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={cn('relative', className)} onMouseLeave={() => setHovered(null)}>
      <svg
        aria-hidden="true"
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width || 1} ${size.height || 1}`}
        fill="none"
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        {beams.map((beam, i) => {
          const lit = trace?.links.has(beam.key) ?? false;
          const faded = trace !== null && !lit;
          return (
            <g key={beam.key} className="transition-opacity duration-300" opacity={faded ? 0.35 : 1}>
              <path
                d={beam.d}
                stroke={lit ? 'var(--accent-on-surface)' : 'currentColor'}
                strokeOpacity={lit ? 0.65 : 0.16}
                strokeWidth={lit ? 2.2 : 1.5}
              />
              {!reducedMotion && !faded && (
                <path
                  d={beam.d}
                  pathLength={1}
                  className="beam-pulse"
                  stroke="var(--accent-on-surface)"
                  strokeWidth={lit ? 2.6 : 2}
                  strokeLinecap="round"
                  strokeDasharray="0.14 0.86"
                  style={{
                    animationDelay: `${-i * 0.37}s`,
                    animationDuration: lit ? '1.3s' : undefined,
                    animationPlayState: inView ? 'running' : 'paused',
                  }}
                />
              )}
            </g>
          );
        })}
      </svg>

      <div className="relative grid gap-y-12 sm:grid-cols-3 sm:gap-x-12 sm:gap-y-0 lg:gap-x-16">
        {stackTiers.map((tier, t) => (
          <div
            key={tier.id}
            ref={(el) => {
              tierRefs.current[t] = el;
            }}
            className="flex flex-col items-center gap-3 sm:justify-center"
          >
            {/* The card-coloured pill masks beams that pass behind the label in the stacked layout. */}
            <p className="rounded-full bg-paper-raised px-2.5 py-0.5 font-mono text-xs text-ink/65">
              <span className="text-[var(--accent-on-surface)]">[{String.fromCharCode(65 + t)}]</span> {tier.label}
            </p>
            <ul className="flex flex-wrap justify-center gap-2 sm:flex-col sm:items-stretch sm:gap-3 lg:gap-4">
              {tier.items.map((id) => {
                const onPath = trace?.nodes.has(id) ?? false;
                return (
                  <li
                    key={id}
                    ref={(el) => {
                      if (el) nodeRefs.current.set(id, el);
                      else nodeRefs.current.delete(id);
                    }}
                    className="flex"
                  >
                    <button
                      type="button"
                      aria-pressed={pinned === id}
                      onClick={() => setPinned((current) => (current === id ? null : id))}
                      onMouseEnter={() => canHover && setHovered(id)}
                      onFocus={() => setHovered(id)}
                      onBlur={() => setHovered(null)}
                      className={cn(
                        'flex min-h-11 w-full items-center gap-2 rounded-xl border bg-paper px-3 py-2 text-sm font-medium text-ink lg:min-h-12 lg:px-4 lg:text-[15px] shadow-[0_1px_2px_rgba(17,23,20,0.06)] transition-colors duration-300',
                        active === id ? 'border-signal-deep' : 'border-ink/10',
                        pinned === id && 'bg-signal-deep/[0.06]',
                        // Off the traced path the node steps back, but its label keeps AA contrast (about 5:1).
                        trace && !onPath && 'border-ink/5 text-ink/65 shadow-none',
                      )}
                    >
                      <img
                        src={tech[id].icon}
                        alt=""
                        width={20}
                        height={20}
                        loading="lazy"
                        decoding="async"
                        className={cn('h-5 w-5 transition-[opacity,filter] duration-300', trace && !onPath && 'opacity-35 grayscale')}
                      />
                      {tech[id].name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {/* Visible trace readout; screen readers get the same through the status below. */}
      <p aria-hidden="true" className="mt-8 min-h-5 text-center font-mono text-xs text-signal-deep">
        {active && trace
          ? `${tech[active].name} → ${[...trace.nodes].filter((id) => id !== active).map((id) => tech[id].name).join(' · ')}`
          : ''}
      </p>
      <p className="mt-1 text-center font-mono text-xs text-ink/60">
        {canHover ? 'Hover or tap a node to trace' : 'Tap a node to trace'}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {traceText}
      </p>
    </div>
  );
}
