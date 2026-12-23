import { useRef } from 'react';
import { useLenis } from 'lenis/react';
import { gsap, useGSAP } from '@/lib/gsap';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { marqueeTech, tech } from '@/data/stack';

/** Drift speed in % of the track per second, and the cap on the scroll boost. */
const BASE_SPEED = 1.6;
const MAX_BOOST = 6;

const items = marqueeTech.map((id) => tech[id]);

function Row() {
  return (
    <>
      {items.map((item) => (
        <li key={item.id} className="flex shrink-0 items-center gap-2.5 px-6">
          <img
            src={item.icon}
            alt=""
            width={28}
            height={28}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-7 w-7 object-contain"
          />
          <span className="whitespace-nowrap text-sm font-medium text-ink/75">{item.name}</span>
        </li>
      ))}
    </>
  );
}

/**
 * Technology strip. It drifts left while you scroll down and right while you
 * scroll up, speeding up with scroll velocity; it pauses off-screen. With
 * reduced motion it is a static, wrapped list.
 */
export function TechMarquee() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scroll = useRef({ direction: 1, boost: 0 });
  const { reducedMotion } = useSafeMotion();

  useLenis(({ direction, velocity }) => {
    if (direction) scroll.current.direction = direction;
    scroll.current.boost = Math.min(Math.abs(velocity) * 0.15, MAX_BOOST);
  });

  useGSAP(
    () => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (reducedMotion || !root || !track) return;

      const setX = gsap.quickSetter(track, 'xPercent') as (value: number) => void;
      const wrap = gsap.utils.wrap(-50, 0);
      let x = 0;
      let boost = 0;
      let visible = false;

      const tick = (_time: number, deltaMs: number) => {
        if (!visible) return;
        const s = scroll.current;
        boost += (s.boost - boost) * 0.1;
        s.boost *= 0.9;
        x = wrap(x - s.direction * (BASE_SPEED + boost) * (Math.min(deltaMs, 50) / 1000));
        setX(x);
      };

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      observer.observe(root);
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        observer.disconnect();
      };
    },
    { dependencies: [reducedMotion], scope: rootRef },
  );

  if (reducedMotion) {
    return (
      <ul aria-label="Technologies I work with" className="mx-auto flex max-w-5xl flex-wrap justify-center gap-y-4 px-6 py-6">
        <Row />
      </ul>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]"
    >
      <ul className="sr-only" aria-label="Technologies I work with">
        {items.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      {/* Two identical halves; the track loops by moving exactly one half (-50%). */}
      <div ref={trackRef} className="flex w-max will-change-transform" aria-hidden="true">
        {[0, 1].map((half) => (
          <ul key={half} className="flex">
            <Row />
            <Row />
          </ul>
        ))}
      </div>
    </div>
  );
}
