import { useRef } from 'react';
import { ArrowUpRight, Github, Linkedin, Mail, type LucideIcon } from 'lucide-react';
import type { SocialLink } from '@/config';
import { useMagnetic } from '@/hooks/useMagnetic';

const ICONS: Record<SocialLink['iconName'], LucideIcon> = { Github, Linkedin, Mail };

/** Short handle shown under the label: @user for GitHub, the path for other profiles, the address for email. */
function handleFor(link: SocialLink): string {
  if (link.href.startsWith('mailto:')) return link.href.slice('mailto:'.length);
  try {
    const path = new URL(link.href).pathname.replace(/\/+$/, '');
    return link.iconName === 'Github' ? `@${path.slice(1)}` : path;
  } catch {
    return link.href;
  }
}

/** Hover-only motion: gated on a real pointer so taps do not leave tiles stuck "hovered". */
const ARROW = 'h-4 w-4 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)]';

/**
 * Contact link as a tile: icon, slot-rolling label, handle, and a round arrow badge that
 * leans toward the pointer (the tile itself stays put) while one arrow flies out and a
 * second flies in. A local spotlight follows the pointer.
 */
export function SocialTile({ link }: { link: SocialLink }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref, '[data-magnetic]', 4);
  const Icon = ICONS[link.iconName];
  const external = /^https?:/.test(link.href);

  return (
    <a
      ref={ref}
      href={link.href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className="group relative flex min-h-[72px] items-center gap-4 overflow-hidden rounded-2xl border border-ink/[0.12] bg-paper-raised py-3 pl-4 pr-3 text-ink transition-colors duration-300 hover:border-signal-deep/45 focus-visible:border-signal-deep/45 sm:pl-5"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100"
        style={{
          background: 'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(31,110,82,0.12), transparent 65%)',
        }}
      />
      <span
        aria-hidden="true"
        className="relative hidden h-10 w-10 shrink-0 place-items-center rounded-xl border border-ink/10 bg-paper text-ink/70 transition-colors duration-300 group-hover:text-signal-deep group-focus-visible:text-signal-deep min-[380px]:grid"
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </span>
      <span className="relative flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="slot-roll text-[17px] font-semibold">
          <span>{link.label}</span>
        </span>
        <span className="truncate font-mono text-xs text-ink/65">{handleFor(link)}</span>
      </span>
      <span
        data-magnetic
        aria-hidden="true"
        className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-ink/15 text-ink transition-colors duration-300 group-focus-visible:border-forest-dark group-focus-visible:bg-forest-dark group-focus-visible:text-signal [@media(hover:hover)]:group-hover:border-forest-dark [@media(hover:hover)]:group-hover:bg-forest-dark [@media(hover:hover)]:group-hover:text-signal"
      >
        <ArrowUpRight
          className={`${ARROW} group-focus-visible:-translate-y-6 group-focus-visible:translate-x-6 [@media(hover:hover)]:group-hover:-translate-y-6 [@media(hover:hover)]:group-hover:translate-x-6`}
          strokeWidth={2}
        />
        <ArrowUpRight
          className={`${ARROW} absolute -translate-x-6 translate-y-6 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:translate-y-0`}
          strokeWidth={2}
        />
      </span>
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}
