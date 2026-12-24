/**
 * Static topographic rings behind the hero: what shows when the WebGL canvas does not run
 * (reduced motion, low power, no WebGL2) and until it is ready. Computed once.
 */
const CENTRE = { x: 720, y: 560 };

function ring(radius: number, seed: number): string {
  const n = 40;
  const points = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r =
      radius * (1 + 0.09 * Math.sin(3 * a + seed) + 0.05 * Math.sin(5 * a - seed * 1.7) + 0.03 * Math.sin(8 * a + seed * 0.6));
    return { x: CENTRE.x + Math.cos(a) * r * 1.25, y: CENTRE.y + Math.sin(a) * r };
  });
  const f = (v: number) => v.toFixed(1);
  const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => `${f((a.x + b.x) / 2)} ${f((a.y + b.y) / 2)}`;
  // Smooth closed curve: through the midpoints, with each sample as the control point.
  let d = `M${mid(points[n - 1], points[0])}`;
  points.forEach((p, i) => {
    d += `Q${f(p.x)} ${f(p.y)} ${mid(p, points[(i + 1) % n])}`;
  });
  return `${d}Z`;
}

const RINGS = Array.from({ length: 10 }, (_, i) => ring(130 + i * 105, 0.7 + i * 0.37));

export function HeroContours({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" className={className}>
      {RINGS.map((d, i) => (
        <path
          key={d}
          d={d}
          stroke="#dfe3da"
          strokeOpacity={i % 4 === 3 ? 0.09 : 0.05}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
