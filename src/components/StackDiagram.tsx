import { useEffect, useRef, useState } from 'react';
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
 */
export function StackDiagram({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tierRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeRefs = useRef(new Map<TechId, HTMLElement>());
  const [beams, setBeams] = useState<Beam[]>([]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { reducedMotion } = useSafeMotion();
  const inView = useInView(containerRef);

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
    <div ref={containerRef} className={cn('relative', className)}>
      <svg
        aria-hidden="true"
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width || 1} ${size.height || 1}`}
        fill="none"
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        {beams.map((beam, i) => (
          <g key={beam.key}>
            <path d={beam.d} stroke="currentColor" strokeOpacity={0.16} strokeWidth={1.5} />
            {!reducedMotion && (
              <path
                d={beam.d}
                pathLength={1}
                className="beam-pulse"
                stroke="var(--accent-on-surface)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray="0.14 0.86"
                style={{
                  animationDelay: `${-i * 0.37}s`,
                  animationPlayState: inView ? 'running' : 'paused',
                }}
              />
            )}
          </g>
        ))}
      </svg>

      <div className="relative grid gap-y-12 sm:grid-cols-3 sm:gap-x-12 sm:gap-y-0">
        {stackTiers.map((tier, t) => (
          <div
            key={tier.id}
            ref={(el) => {
              tierRefs.current[t] = el;
            }}
            className="flex flex-col items-center gap-3 sm:justify-center"
          >
            {/* The card-coloured pill masks beams that pass behind the label in the stacked layout. */}
            <p className="rounded-full bg-paper-raised px-2.5 py-0.5 font-mono text-xs text-ink/60">
              <span className="text-[var(--accent-on-surface)]">[{String.fromCharCode(65 + t)}]</span> {tier.label}
            </p>
            <ul className="flex flex-wrap justify-center gap-2 sm:flex-col sm:items-stretch sm:gap-3">
              {tier.items.map((id) => (
                <li
                  key={id}
                  ref={(el) => {
                    if (el) nodeRefs.current.set(id, el);
                    else nodeRefs.current.delete(id);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-ink/10 bg-paper px-3 py-2 text-sm font-medium text-ink shadow-[0_1px_2px_rgba(17,23,20,0.06)]"
                >
                  <img src={tech[id].icon} alt="" width={20} height={20} loading="lazy" decoding="async" className="h-5 w-5" />
                  {tech[id].name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
