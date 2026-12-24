import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ChevronUp } from 'lucide-react';
import type { Principle } from '@/config';
import { useSafeMotion } from '@/hooks/useSafeMotion';
import { sakuga } from '@/lib/sakugaFx';
import { cn } from '@/lib/utils';

/**
 * Code the matrix is made of, one theme per principle. Decorative texture, not claims.
 * Order matches `principlesConfig.principles`.
 */
const SNIPPETS = [
  "const api = createClient(BASE_URL); useQuery(['habits'], api.habits.list); Platform.select({ ios, android }); <HabitList items={data} /> flutter build apk --release; ",
  'type Habit = { id: string; streak: number }; query Habits { habits { id streak } } class HabitOut(BaseModel): streak: int; tsc --noEmit; ',
  'git switch -c feat/sync; npm run build; git tag v1.4.0 && git push --tags; release: every 2 weeks; doctl apps create-deployment; ',
];
/** Enough text to fill the header at any card width. */
const MATRIX_LENGTH = 900;
/** The code reshuffles only after the pointer has travelled this far, in px. */
const SHUFFLE_AFTER = 40;

const matrixText = (snippet: string, offset: number) => {
  const doubled = snippet.repeat(Math.ceil((MATRIX_LENGTH + snippet.length) / snippet.length));
  return doubled.slice(offset % snippet.length, (offset % snippet.length) + MATRIX_LENGTH);
};

const MATRIX_MASK: CSSProperties = {
  WebkitMaskImage: 'radial-gradient(150px circle at var(--mx, 50%) var(--my, 50%), #000 15%, transparent 70%)',
  maskImage: 'radial-gradient(150px circle at var(--mx, 50%) var(--my, 50%), #000 15%, transparent 70%)',
};

// Resting states use `[@media(hover:hover)]:motion-safe:` (written out in full, so Tailwind
// sees each class): only a mouse without reduced motion gets the before state; others see it resolved.

function Emblem({ kind }: { kind: number }) {
  const ease = 'transition-transform duration-700 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)]';
  if (kind === 0) {
    // Platform rings: web, iOS and Android around one shared core.
    return (
      <svg viewBox="0 0 64 64" className="h-12 w-12 overflow-visible" aria-hidden="true">
        {[10, 18, 26].map((r, i) => (
          <circle
            key={r}
            cx={32}
            cy={32}
            r={r}
            fill="none"
            className={cn('stroke-signal-deep', ease, '[@media(hover:hover)]:motion-safe:scale-75', '[@media(hover:hover)]:group-hover:scale-100')}
            style={{ transformBox: 'view-box', transformOrigin: '32px 32px', transitionDelay: `${i * 60}ms` }}
            strokeOpacity={1 - i * 0.25}
            strokeWidth={1.5}
          />
        ))}
        <circle cx={32} cy={32} r={4} className="fill-signal-deep" />
      </svg>
    );
  }
  if (kind === 1) {
    // Typed contract: a type held between two braces that close in on it.
    return (
      <span aria-hidden="true" className="flex items-center font-mono text-3xl font-semibold leading-none text-signal-deep">
        <span className={cn(ease, '-translate-x-0.5', '[@media(hover:hover)]:motion-safe:-translate-x-2', '[@media(hover:hover)]:group-hover:-translate-x-0.5')}>{'{'}</span>
        <span className="text-ink">T</span>
        <span className={cn(ease, 'translate-x-0.5', '[@media(hover:hover)]:motion-safe:translate-x-2', '[@media(hover:hover)]:group-hover:translate-x-0.5')}>{'}'}</span>
      </span>
    );
  }
  // Release cadence: seven stops on a track, lit one after another.
  return (
    <span aria-hidden="true" className="relative flex items-center gap-1.5">
      <span className="absolute inset-x-0 top-1/2 h-px bg-ink/20" />
      {Array.from({ length: 7 }, (_, i) => (
        <span
          key={i}
          className={cn(
            'relative h-2 w-2 rounded-full border border-signal-deep bg-signal-deep transition-colors duration-300',
            '[@media(hover:hover)]:motion-safe:bg-paper',
            '[@media(hover:hover)]:group-hover:bg-signal-deep',
          )}
          style={{ transitionDelay: `${i * 70}ms` }}
        />
      ))}
    </span>
  );
}

interface PrincipleCardProps {
  principle: Principle;
  index: number;
}

/**
 * "How I ship" principle as a three-part spec card: a code-matrix header with an
 * emblem (with a mouse, the code shows through a lens that follows the pointer),
 * the principle itself, and a proof drawer. The drawer opens on hover with a mouse,
 * and from its button everywhere (touch, keyboard, screen readers).
 */
export function PrincipleCard({ principle, index }: PrincipleCardProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const matrixRef = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const { canHover, reducedMotion } = useSafeMotion();
  const drawerId = useId();
  const number = String(index + 1).padStart(2, '0');
  const snippet = SNIPPETS[index % SNIPPETS.length];
  const chips = principle.proof.split(' · ');

  // The lens follows the mouse; the code reshuffles only after a real move, so idle costs nothing.
  useEffect(() => {
    const header = headerRef.current;
    const matrix = matrixRef.current;
    if (!header || !matrix || !canHover || reducedMotion) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    let lastX = -1e3;
    let lastY = -1e3;
    let offset = 0;
    const apply = () => {
      frame = 0;
      matrix.style.setProperty('--mx', `${x}px`);
      matrix.style.setProperty('--my', `${y}px`);
      if (Math.hypot(x - lastX, y - lastY) > SHUFFLE_AFTER) {
        lastX = x;
        lastY = y;
        offset += 7 + Math.floor(Math.random() * 31);
        matrix.textContent = matrixText(snippet, offset);
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const r = header.getBoundingClientRect();
      x = event.clientX - r.left;
      y = event.clientY - r.top;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    header.addEventListener('pointermove', move);
    return () => {
      header.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, [canHover, reducedMotion, snippet]);

  const toggle = (button: HTMLButtonElement) => {
    if (!open) sakuga.kira(button);
    setOpen(!open);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink/[0.12] bg-paper">
      {/* 1. Matrix header */}
      <div ref={headerRef} data-principle-matrix className="relative h-36 overflow-hidden border-b border-ink/10 bg-paper-raised transition-[opacity,filter] duration-300">
        <p
          ref={matrixRef}
          aria-hidden="true"
          className={cn(
            'absolute inset-0 select-none break-all p-3 font-mono text-[10px] leading-[1.4] text-signal-deep/80 transition-opacity duration-500',
            canHover ? 'opacity-0 group-hover:opacity-100' : 'opacity-40',
          )}
          style={MATRIX_MASK}
        >
          {matrixText(snippet, 0)}
        </p>
        {['left-2.5 top-1.5', 'right-2.5 top-1.5', 'bottom-1.5 left-2.5', 'bottom-1.5 right-2.5'].map((place) => (
          <span key={place} aria-hidden="true" className={cn('absolute font-mono text-xs leading-none text-ink/35', place)}>
            +
          </span>
        ))}
        <div className="absolute inset-0 grid place-items-center">
          <div className="grid h-20 w-20 place-items-center rounded-2xl border border-ink/10 bg-paper shadow-[0_10px_30px_-12px_rgba(17,23,20,0.25)]">
            <Emblem kind={index % 3} />
          </div>
        </div>
      </div>

      {/* 2. Body */}
      <div className="relative flex-1 px-6 pb-12 pt-6 md:px-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-2 select-none text-[6.5rem] font-extrabold leading-none tracking-[-0.06em] text-ink/[0.045] tabular-nums"
        >
          {number}
        </span>
        <p className="relative font-mono text-xs text-signal-deep">[{number}]</p>
        <h3 className="relative mt-3 text-xl font-bold tracking-[-0.02em] md:text-2xl">{principle.title}</h3>
        <p className="relative mt-3 text-pretty text-[15px] leading-relaxed text-ink/75 md:text-base">{principle.body}</p>
        <span
          aria-hidden="true"
          className={cn(
            'mt-6 block h-0.5 w-full origin-left bg-signal-deep transition-transform duration-700 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)]',
            '[@media(hover:hover)]:motion-safe:scale-x-[0.18]',
            '[@media(hover:hover)]:group-hover:scale-x-100',
          )}
        />
      </div>

      {/* 3. Proof drawer: the dark strip rises from behind the button row. */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 bottom-full overflow-hidden">
          <div
            id={drawerId}
            data-surface="dark"
            className={cn(
              'pointer-events-auto flex min-h-16 flex-wrap items-center gap-2 bg-forest-dark px-6 py-3 text-paper transition-[transform,visibility] duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] md:px-8',
              open
                ? 'visible translate-y-0'
                : 'invisible translate-y-full [@media(hover:hover)]:group-hover:visible [@media(hover:hover)]:group-hover:translate-y-0',
            )}
          >
            <span className="relative mr-1 flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
              <span className="relative h-2 w-2 rounded-full bg-signal" />
            </span>
            <span className="sr-only">In practice:</span>
            {chips.map((chip) => (
              <span key={chip} className="shrink-0 rounded-full border border-paper/15 px-2.5 py-1 font-mono text-[11px] text-paper">
                {chip}
              </span>
            ))}
          </div>
        </div>
        <div className="relative flex min-h-16 items-center justify-between border-t border-ink/10 bg-paper px-6 md:px-8">
          <span className="font-mono text-xs text-ink/65">Proof</span>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={drawerId}
            onClick={(event) => toggle(event.currentTarget)}
            className="-mr-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-ink/75 transition-colors duration-200 hover:text-ink"
          >
            {open ? 'Hide' : 'Show'}
            <span className="sr-only"> proof for {principle.title}</span>
            <ChevronUp
              className={cn('h-4 w-4 transition-transform duration-300', open && 'rotate-180')}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}
