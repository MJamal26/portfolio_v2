# Mohamed Jamal — Portfolio

The personal site of Mohamed Jamal, a full-stack and mobile developer in Chennai, India. It is built with React 19, TypeScript and Vite.

[GitHub](https://github.com/MJamal26) · [LinkedIn](https://www.linkedin.com/in/mohamed-jamal-dev)

## What's on the site

One long home page and a projects page:

| Route | Content |
| --- | --- |
| `/` | Hero with an interactive portrait, then About & stack, Services, Experience, Selected work, Engineering principles, FAQ and Contact |
| `/projects` | Every project, filterable by Mobile or Full-stack & web, each opening a detail sheet |

## Highlights

- **WebGL2 hero.** The portrait sits on a small fluid simulation and topographic contour lines. The cursor leaves a wake through it, and a toggle sweeps in an alternate portrait. The engine is hand-written (`src/components/hero/`): shaders compile in the background, the simulation sleeps when idle, and nothing draws while it is offscreen.
- **Graceful fallbacks.** Phones, reduced motion, Save-Data and low-core devices get the static portrait and SVG contours, and never download the WebGL code. Any WebGL failure falls back the same way.
- **Intro loader.** It draws an MJ monogram on every load of the home page, can be skipped, and can be replayed from the footer.
- **Sakuga FX.** An opt-in "Sakuga" mode (next to the default "Subtle") adds hand-drawn-style impact frames to a few interactions. They are drawn on one canvas that only runs while an effect is alive.
- **Accessible by default.** Every animation respects `prefers-reduced-motion`. Hover-only effects are limited to real pointers, and focus rings follow the surface colour. Text meets WCAG AA contrast on both the dark and the light sections.
- **Fast first load.** Fonts and tech icons are self-hosted. The portrait is served as responsive WebP. `/projects`, the project sheet and the hero canvas are lazy chunks.

## Tech stack

- **UI:** React 19, TypeScript, Tailwind CSS 3
- **Build:** Vite 7
- **Motion:** GSAP 3 (ScrollTrigger), Motion 12, Lenis smooth scroll
- **Graphics:** raw WebGL2 (no 3D library) for the hero, a 2D canvas for Sakuga FX
- **Components:** Radix UI (accordion, dialog), vaul (drawer), lucide-react icons
- **Routing:** React Router 7

## Getting started

Requires Node.js 20.19+ or 22.12+ (the versions Vite 7 supports).

```bash
npm install
npm run dev       # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check (`tsc -b`), then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Editing content

All copy and data live in a few files:

- `src/config.ts`: profile, links and the text of every section
- `src/data/projects.ts`: every project on `/projects`; `featured: true` also puts one on the home page. A project can also carry an optional `caseStudy`. A team project gets a `contribution` field, which says what I did on it, so the site never presents a team product as a solo build.
- `src/data/stack.ts`: the technologies shown in the About section
- `public/hero/`: the portrait at six widths (`hero-*.webp`) and the alternate portrait (`hero-alt-*.webp`)
- `public/tech/`: technology icons
- `public/crew/`: the AI-crew emblems (384×384 transparent WebP), fetched only once the thunder button is pressed

## Project structure

```
src/
  sections/     page sections, in page order (Hero … Footer)
  pages/        the /projects page
  components/   hero engine, navigation, project cards, contact, UI pieces
  hooks/        motion, media-query and scroll helpers
  lib/          GSAP setup, intro state, Sakuga FX, motion tokens
  data/         projects and tech stack
  providers/    Lenis smooth scroll
```

## Deploying

`npm run build` outputs a static site in `dist/`, which any static host can serve. The site uses client-side routing, so the host must serve `index.html` for `/projects` too: a rewrite or SPA fallback rule.

## Credits

- Tech icons: [Devicon](https://devicon.dev) v2.17.0 (MIT), self-hosted.
- Fonts: Manrope, Playfair Display and JetBrains Mono, via Fontsource.
- The Sakuga FX approach follows [sakuga-vfx](https://github.com/finktheartist/sakuga-vfx) by Justin Finkelman (MIT). The version here is an independent, smaller implementation; no code or artwork is copied from it.
