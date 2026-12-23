/**
 * Illustrative app screens for the device frames. Built from real elements (no
 * screenshots, no generated images), so every label is spelled right and the
 * mockup scales with its frame: sizes are `em` off a `cqw` root.
 * Numbers on these screens are sample UI states, not claims.
 *
 * `.preview-anim` elements carry a small loop in `--preview-anim` that plays only
 * while the card is hovered or marked active (see index.css). Their base style is
 * the resting frame.
 */
import type { CSSProperties } from 'react';
import { Cloud, MapPin, Search, ShoppingBag, Sun } from 'lucide-react';

/** Inline loop for one element, e.g. when the delay depends on its index. */
const loop = (animation: string) => ({ '--preview-anim': animation }) as CSSProperties;

function StatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-[1.5em] pt-[0.9em] text-[0.72em] font-semibold ${dark ? 'text-paper' : 'text-ink'}`}>
      <span className="tabular-nums">9:41</span>
      <span className="flex items-end gap-[0.18em]">
        {[0.45, 0.65, 0.85, 1].map((h) => (
          <span key={h} className={`w-[0.28em] rounded-[0.1em] ${dark ? 'bg-paper' : 'bg-ink'}`} style={{ height: `${h * 0.8}em` }} />
        ))}
      </span>
    </div>
  );
}

function TabBar({ items, active }: { items: string[]; active: number }) {
  return (
    <div className="mt-auto flex justify-around border-t border-ink/10 bg-paper px-[1em] pb-[1.3em] pt-[0.7em] text-[0.68em]">
      {items.map((item, i) => (
        <span key={item} className={`flex flex-col items-center gap-[0.35em] ${i === active ? 'font-bold text-signal-deep' : 'text-ink/50'}`}>
          <span className={`h-[0.5em] w-[0.5em] rounded-full ${i === active ? 'bg-signal-deep' : 'bg-ink/25'}`} />
          {item}
        </span>
      ))}
    </div>
  );
}

/** Self-Sync: camera food scan with the nutrition read-out. */
export function SelfSyncScreen() {
  const macros = [
    { label: 'Protein', value: '32 g', fill: '62%', color: 'bg-signal-deep' },
    { label: 'Carbs', value: '58 g', fill: '78%', color: 'bg-[#d9a441]' },
    { label: 'Fat', value: '18 g', fill: '40%', color: 'bg-[#cf6a3f]' },
  ];
  return (
    <div aria-hidden="true" className="flex h-full flex-col bg-paper text-[5.4cqw] leading-tight text-ink">
      <StatusBar />
      <div className="px-[1.4em] pt-[1.1em]">
        <p className="text-[0.72em] text-ink/55">Today</p>
        <p className="text-[1.45em] font-extrabold tracking-[-0.03em]">Food scan</p>
      </div>
      <div className="relative mx-[1.4em] mt-[0.8em] grid aspect-[5/4] place-items-center overflow-hidden rounded-[1.1em] bg-forest-dark">
        <div className="relative aspect-square h-[72%] rounded-full bg-paper-raised shadow-[0_0.4em_1em_rgba(13,19,16,0.35)]">
          <div className="absolute inset-[12%] rounded-full bg-[#efe3c4]" />
          <div className="absolute left-[22%] top-[24%] h-[30%] w-[30%] rounded-full bg-[#cf6a3f]" />
          <div className="absolute right-[20%] top-[30%] h-[26%] w-[26%] rounded-full bg-signal-deep" />
          <div className="absolute bottom-[20%] left-[34%] h-[24%] w-[34%] rounded-full bg-[#d9a441]" />
        </div>
        {[
          { at: 'left-[8%] top-[10%] border-l-2 border-t-2', dx: 1, dy: 1 },
          { at: 'right-[8%] top-[10%] border-r-2 border-t-2', dx: -1, dy: 1 },
          { at: 'bottom-[10%] left-[8%] border-b-2 border-l-2', dx: 1, dy: -1 },
          { at: 'bottom-[10%] right-[8%] border-b-2 border-r-2', dx: -1, dy: -1 },
        ].map(({ at, dx, dy }) => (
          <span
            key={at}
            className={`preview-anim absolute h-[14%] w-[11%] rounded-[0.2em] border-signal [--preview-anim:corner-breathe_2.4s_ease-in-out_infinite] ${at}`}
            style={{ '--dx': dx, '--dy': dy } as CSSProperties}
          />
        ))}
        <span className="preview-anim absolute inset-x-[8%] top-[10%] h-[80%] opacity-0 [--preview-anim:scan-sweep_3.2s_ease-in-out_infinite]">
          <span className="absolute inset-x-0 top-0 h-[2px] rounded-full bg-signal shadow-[0_0_0.6em_0.12em_rgba(200,245,59,0.55)]" />
        </span>
        <span className="absolute bottom-[6%] flex items-center gap-[0.4em] rounded-full bg-paper/15 px-[0.7em] py-[0.25em] text-[0.62em] font-semibold text-paper">
          <span className="preview-anim h-[0.55em] w-[0.55em] rounded-full bg-signal [--preview-anim:soft-blink_1.1s_ease-in-out_infinite]" />
          Vision AI
        </span>
      </div>
      <div className="mx-[1.4em] mt-[0.8em] rounded-[1em] bg-paper-raised p-[0.9em]">
        <div className="flex items-baseline justify-between">
          <span className="text-[0.85em] font-bold">Lunch</span>
          <span className="text-[1.15em] font-extrabold tabular-nums">540 kcal</span>
        </div>
        <div className="mt-[0.7em] space-y-[0.5em]">
          {macros.map((m, i) => (
            <div key={m.label} className="text-[0.66em]">
              <div className="flex justify-between text-ink/65">
                <span>{m.label}</span>
                <span className="tabular-nums">{m.value}</span>
              </div>
              <div className="mt-[0.3em] h-[0.45em] rounded-full bg-ink/10">
                <div
                  className={`preview-anim h-full origin-left rounded-full ${m.color}`}
                  style={{ width: m.fill, ...loop(`bar-grow 3.2s cubic-bezier(0.65, 0.05, 0, 1) ${i * 0.15}s infinite`) }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <TabBar items={['Habits', 'Spend', 'Food']} active={2} />
    </div>
  );
}

const ROUTE = 'M20 96 C26 84 33 80 36 70 C39 58 50 56 62 50 C70 46 70 34 78 24';

/** Safe Commute: a route on the map with the trip card. */
export function SafeCommuteScreen() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col bg-[#e4e9df] text-[5.4cqw] leading-tight text-ink">
      <StatusBar />
      <div className="relative flex-1">
        <svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <g stroke="#f4f4ed" strokeLinecap="round" fill="none">
            <path d="M-5 30 L105 18" strokeWidth="5" />
            <path d="M-5 78 L105 92" strokeWidth="6" />
            <path d="M28 -5 L36 125" strokeWidth="4" />
            <path d="M72 -5 L64 125" strokeWidth="5" />
            <path d="M-5 54 C30 50 60 62 105 56" strokeWidth="3" />
          </g>
          <rect x="40" y="26" width="18" height="16" rx="2" fill="#d3dccb" />
          <rect x="8" y="60" width="16" height="12" rx="2" fill="#d3dccb" />
          <rect x="76" y="66" width="16" height="18" rx="2" fill="#d3dccb" />
          <path d={ROUTE} stroke="#1f6e52" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path
            d={ROUTE}
            pathLength={1}
            stroke="#c8f53b"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="0.14 0.86"
            fill="none"
            className="preview-anim opacity-0 [--preview-anim:route-pulse_2.2s_linear_infinite]"
          />
          <circle cx="20" cy="96" r="3.2" fill="#f4f4ed" stroke="#1f6e52" strokeWidth="2" />
          <circle
            cx="50"
            cy="55"
            r="4.5"
            fill="none"
            stroke="#1f6e52"
            strokeWidth="1.2"
            className="preview-anim opacity-0 [transform-box:fill-box] [transform-origin:center] [--preview-anim:radar-ping_1.8s_cubic-bezier(0.22,1,0.36,1)_infinite]"
          />
          <circle cx="50" cy="55" r="4.5" fill="#1f6e52" />
          <circle cx="50" cy="55" r="1.8" fill="#f4f4ed" />
        </svg>
        <MapPin className="absolute left-[73%] top-[11%] h-[1.7em] w-[1.7em] fill-signal-deep text-paper" strokeWidth={1.5} />
      </div>
      <div className="rounded-t-[1.3em] bg-paper px-[1.4em] pb-[1.6em] pt-[0.7em] shadow-[0_-0.4em_1.2em_rgba(17,23,20,0.12)]">
        <span className="mx-auto block h-[0.3em] w-[2.6em] rounded-full bg-ink/15" />
        <p className="mt-[0.8em] text-[0.7em] text-ink/55">Your commute</p>
        <div className="mt-[0.15em] flex items-baseline justify-between">
          <span className="text-[1.3em] font-extrabold tracking-[-0.02em]">On route</span>
          <span className="text-[0.95em] font-bold tabular-nums text-signal-deep">12 min</span>
        </div>
        <div className="mt-[0.7em] h-[0.4em] rounded-full bg-ink/10">
          <div className="preview-anim h-full w-[58%] origin-left rounded-full bg-signal-deep [--preview-anim:eta-advance_2.6s_ease-in-out_infinite_alternate]" />
        </div>
        <div className="mt-[0.9em] flex gap-[0.6em] text-[0.68em]">
          <span className="flex-1 rounded-[0.8em] bg-paper-raised px-[0.8em] py-[0.6em]">
            <span className="block text-ink/55">From</span>
            <span className="font-semibold">Home</span>
          </span>
          <span className="flex-1 rounded-[0.8em] bg-paper-raised px-[0.8em] py-[0.6em]">
            <span className="block text-ink/55">To</span>
            <span className="font-semibold">Office</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** Weather Now: the forecast for the current location. */
export function WeatherScreen() {
  const hours = [
    ['Now', '31°'],
    ['1 PM', '32°'],
    ['2 PM', '33°'],
    ['3 PM', '32°'],
    ['4 PM', '30°'],
  ];
  return (
    <div aria-hidden="true" className="flex h-full flex-col bg-gradient-to-b from-[#20453a] to-forest-dark text-[5.4cqw] leading-tight text-paper">
      <StatusBar dark />
      <div className="flex items-center gap-[0.4em] px-[1.4em] pt-[1.4em] text-[0.75em] text-paper/75">
        <MapPin className="h-[1.1em] w-[1.1em]" strokeWidth={2} />
        Current location
      </div>
      <div className="relative px-[1.4em] pt-[0.6em]">
        <p className="text-[4.4em] font-extrabold leading-none tracking-[-0.05em] tabular-nums">31°</p>
        <p className="mt-[0.3em] text-[0.95em] font-semibold">Partly cloudy</p>
        <p className="text-[0.75em] text-paper/65 tabular-nums">H 33° · L 26°</p>
        <span className="absolute right-[1.2em] top-[0.6em] h-[3.2em] w-[3.2em]">
          <Sun
            className="preview-anim absolute right-0 top-0 h-[2.4em] w-[2.4em] text-[#f2c14e] [--preview-anim:spin-slow_14s_linear_infinite]"
            strokeWidth={1.75}
          />
          <Cloud
            className="preview-anim absolute bottom-0 left-0 h-[2.2em] w-[2.2em] fill-paper text-paper [--preview-anim:cloud-glide_3.6s_ease-in-out_infinite]"
            strokeWidth={1.5}
          />
        </span>
      </div>
      <div className="mx-[1.4em] mt-[1.4em] grid grid-cols-5 rounded-[1em] bg-paper/10 px-[0.4em] py-[0.8em] text-center text-[0.68em]">
        {hours.map(([time, temp], i) => (
          <span
            key={time}
            className="preview-anim flex flex-col items-center gap-[0.45em]"
            style={loop(`hour-ripple 2.4s ease-in-out ${i * 0.12}s infinite`)}
          >
            <span className="text-paper/65">{time}</span>
            {i < 3 ? <Sun className="h-[1.3em] w-[1.3em] text-[#f2c14e]" strokeWidth={2} /> : <Cloud className="h-[1.3em] w-[1.3em] text-paper/80" strokeWidth={2} />}
            <span className="font-bold tabular-nums">{temp}</span>
          </span>
        ))}
      </div>
      <div className="mx-[1.4em] mb-[1.6em] mt-auto rounded-[1em] bg-paper/10 p-[0.9em] text-[0.7em] text-paper/75">
        Forecast from OpenWeather for your GPS location.
      </div>
    </div>
  );
}

/** E-commerce storefront: search, filters, product grid and the checkout step. */
export function StorefrontScreen() {
  const tiles = ['bg-[#d9c9a8]', 'bg-[#b9cbb4]', 'bg-[#e1b7a0]', 'bg-[#c4d0c9]', 'bg-[#e6d7b5]', 'bg-[#a9bfae]'];
  return (
    <div aria-hidden="true" className="flex h-full flex-col bg-paper text-[1.9cqw] leading-tight text-ink">
      <div className="flex items-center gap-[1.2em] border-b border-ink/10 px-[1.6em] py-[0.9em]">
        <span className="text-[1.15em] font-extrabold tracking-[-0.03em]">Storefront</span>
        <span className="flex flex-1 items-center gap-[0.5em] rounded-full bg-paper-raised px-[0.9em] py-[0.45em] text-ink/50">
          <Search className="h-[1em] w-[1em]" strokeWidth={2} />
          <span className="preview-anim -mr-[0.3em] h-[1.1em] w-px bg-ink/70 opacity-0 [--preview-anim:caret-blink_1s_linear_infinite]" />
          Search products
        </span>
        <span className="relative">
          <ShoppingBag className="h-[1.5em] w-[1.5em]" strokeWidth={1.75} />
          <span className="preview-anim absolute -right-[0.5em] -top-[0.4em] grid h-[1.2em] w-[1.2em] place-items-center rounded-full bg-signal-deep text-[0.7em] font-bold text-paper [--preview-anim:badge-pop_2.4s_ease-out_infinite]">
            2
          </span>
        </span>
      </div>
      <div className="flex min-h-0 flex-1 gap-[1.4em] px-[1.6em] py-[1.2em]">
        <div className="w-[18%] shrink-0 space-y-[0.5em] text-[0.85em]">
          <p className="font-bold">Category</p>
          {['All', 'Bags', 'Home', 'Desk'].map((c, i) => (
            <span key={c} className={`block rounded-full px-[0.8em] py-[0.35em] ${i === 0 ? 'bg-ink text-paper' : 'bg-paper-raised text-ink/70'}`}>
              {c}
            </span>
          ))}
          <p className="pt-[0.6em] font-bold">Price</p>
          <span className="block h-[0.35em] rounded-full bg-ink/10">
            <span className="block h-full w-[60%] rounded-full bg-signal-deep" />
          </span>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-[1em]">
          {tiles.map((tile, i) => (
            <div
              key={tile}
              className="preview-anim flex flex-col gap-[0.45em]"
              style={loop(`tile-lift 2.4s ease-in-out ${i * 0.12}s infinite`)}
            >
              <div className={`flex-1 rounded-[0.7em] ${tile}`} />
              <span className="h-[0.55em] w-[75%] rounded-full bg-ink/20" />
              <span className="h-[0.55em] w-[35%] rounded-full bg-ink/40" />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-[4%] right-[3%] flex items-center gap-[0.8em] rounded-full bg-ink px-[1.1em] py-[0.6em] text-[0.9em] text-paper shadow-lg">
        <span className="font-semibold">Checkout</span>
        <span className="flex gap-[0.3em]">
          {[true, true, false].map((done, i) =>
            done ? (
              <span key={i} className="h-[0.5em] w-[1.6em] rounded-full bg-signal" />
            ) : (
              <span key={i} className="relative h-[0.5em] w-[1.6em] overflow-hidden rounded-full bg-paper/30">
                <span className="preview-anim absolute inset-0 origin-left scale-x-0 rounded-full bg-signal [--preview-anim:step-fill_2.4s_cubic-bezier(0.65,0.05,0,1)_infinite]" />
              </span>
            ),
          )}
        </span>
        <span className="text-paper/70">Step 2 of 3</span>
      </div>
    </div>
  );
}
