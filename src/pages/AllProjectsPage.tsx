import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { profile } from '@/config';
import { categoryLabel, isTeamProject, projects, projectsIn, type Project } from '@/data/projects';
import { CopyEmailPill } from '@/components/fx/CopyEmailPill';
import { LazyCaseStudySheet } from '@/components/projects/LazyCaseStudySheet';
import { FilterBar, type ProjectFilter } from '@/components/projects/FilterBar';
import { FloatingPreview } from '@/components/projects/FloatingPreview';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { useReveal } from '@/hooks/useReveal';
import { useMediaQuery, useSafeMotion } from '@/hooks/useSafeMotion';

const DESKTOP = '(min-width: 1024px)';
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Row curtain: a lime fill wipes in from the edge the pointer entered by and leaves
 * through the edge it exits by. Pure transform; the text colours flip with :hover.
 */
function wipeRow(event: MouseEvent<HTMLLIElement>, entering: boolean) {
  const row = event.currentTarget;
  const curtain = row.querySelector<HTMLElement>('[data-row-curtain]');
  if (!curtain) return;
  const r = row.getBoundingClientRect();
  curtain.style.transformOrigin = event.clientY < r.top + r.height / 2 ? 'top' : 'bottom';
  curtain.style.transform = entering ? 'scaleY(1)' : 'scaleY(0)';
}

/**
 * /projects: every project, filterable by platform. Desktop shows numbered rows
 * with a cursor-tracked preview; smaller screens show cards with the preview
 * inline. Any project opens the shared case-study sheet.
 */
export function AllProjectsPage() {
  const pageRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ project: Project; order: number } | null>(null);
  const desktop = useMediaQuery(DESKTOP);
  const { canHover, reducedMotion } = useSafeMotion();
  useReveal(pageRef);

  useEffect(() => {
    document.title = `Projects | ${profile.name}`;
  }, []);

  const list = projectsIn(filter);
  const changeFilter = (next: ProjectFilter) => {
    setFilter(next);
    setOpenIndex(null);
    setHovered(null);
  };

  return (
    <main ref={pageRef} className="min-h-screen bg-forest-dark pb-16 pt-32 text-paper md:pt-40">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <header data-reveal className="max-w-3xl">
          <p className="font-mono text-sm text-paper/65">
            <span className="text-signal">[{pad(projects.length)}]</span> Projects
          </p>
          <h1 className="mt-4 text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.98] tracking-[-0.04em]">
            All <em className="font-serif font-normal italic tracking-[-0.02em]">projects</em>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-paper/70">
            Mobile apps and full-stack web work. Open any project for the details.
          </p>
        </header>

        <div data-reveal className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <FilterBar value={filter} onChange={changeFilter} />
          <p role="status" className="font-mono text-xs text-paper/60">
            Showing {list.length} of {projects.length}
          </p>
        </div>

        {desktop ? (
          <div className="mt-10">
            <div
              aria-hidden="true"
              className="grid grid-cols-[4rem_minmax(0,1.5fr)_minmax(0,1fr)_5rem_minmax(0,1.5fr)_2.75rem] gap-6 px-3 pb-3 font-mono text-xs text-paper/55"
            >
              <span>#</span>
              <span>Project</span>
              <span>Platform</span>
              <span>Year</span>
              <span>Stack</span>
            </div>
            {/* With a mouse, the titles of the rows that are not hovered step back. Only the large titles dim, so every row keeps AA contrast. */}
            <ol
              key={filter}
              className="border-t border-paper/10 [@media(hover:hover)]:[&:has(>li:hover)>li:not(:hover)_h2]:opacity-50"
              onMouseLeave={() => setHovered(null)}
            >
              {list.map((project, i) => (
                <li
                  key={project.id}
                  onMouseEnter={(event) => {
                    // Touch taps also fire mouseenter; the colour flip is hover-only, so the curtain is too.
                    if (canHover) wipeRow(event, true);
                    setHovered({ project, order: i });
                  }}
                  onMouseLeave={(event) => canHover && wipeRow(event, false)}
                  className="group relative isolate grid grid-cols-[4rem_minmax(0,1.5fr)_minmax(0,1fr)_5rem_minmax(0,1.5fr)_2.75rem] items-center gap-6 border-b border-paper/10 px-3 py-7 transition-colors duration-300 animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both has-[:focus-visible]:bg-forest-mid has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-signal"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <span
                    data-row-curtain
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-signal transition-transform duration-500 [transition-timing-function:cubic-bezier(0.65,0.05,0,1)] [transform:scaleY(0)]"
                  />
                  <span className="justify-self-start rounded-full px-1.5 py-0.5 font-mono text-sm text-signal tabular-nums transition-colors duration-300 [@media(hover:hover)]:group-hover:bg-forest-dark">
                    [{project.index}]
                  </span>
                  <div className="min-w-0 [transition:transform_500ms_cubic-bezier(0.65,0.05,0,1),color_250ms_ease-out_100ms] [@media(hover:hover)]:group-hover:translate-x-[14px] [@media(hover:hover)]:group-hover:text-forest-dark">
                    <h2 className="text-[clamp(1.5rem,2.4vw,2.25rem)] font-bold leading-[1.05] tracking-[-0.03em] transition-opacity duration-300">{project.title}</h2>
                    {isTeamProject(project) && (
                      <p className="mt-1 font-mono text-xs text-paper/55 transition-colors duration-300 [@media(hover:hover)]:group-hover:text-forest-dark/75">
                        Team project
                      </p>
                    )}
                  </div>
                  <span className="text-[15px] text-paper/70 transition-colors duration-300 [@media(hover:hover)]:group-hover:text-forest-dark/80">
                    {categoryLabel(project.category)}
                  </span>
                  <span className="text-[15px] text-paper/70 tabular-nums transition-colors duration-300 [@media(hover:hover)]:group-hover:text-forest-dark/80">
                    {project.year ?? <span aria-hidden="true">—</span>}
                  </span>
                  <span className="font-mono text-xs text-paper/60 transition-colors duration-300 [@media(hover:hover)]:group-hover:text-forest-dark/75">
                    {project.tech.join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(i)}
                    aria-haspopup="dialog"
                    aria-label={`Open case study: ${project.title}`}
                    className="grid h-11 w-11 place-items-center rounded-full border border-paper/15 transition-colors duration-300 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-visible:border-signal [@media(hover:hover)]:group-hover:border-forest-dark [@media(hover:hover)]:group-hover:bg-forest-dark [@media(hover:hover)]:group-hover:text-signal"
                  >
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div key={filter} className="mt-10 grid gap-4 md:grid-cols-2">
            {list.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                headingLevel="h2"
                onOpen={() => setOpenIndex(i)}
                className="duration-300 animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both"
              />
            ))}
          </div>
        )}

        <section
          aria-labelledby="projects-contact"
          className="mt-24 flex flex-col gap-6 rounded-3xl border border-paper/10 bg-forest-mid p-6 md:flex-row md:items-center md:justify-between md:p-10"
        >
          <div>
            <h2 id="projects-contact" className="text-2xl font-bold tracking-[-0.025em] md:text-3xl">
              Have a project in mind?
            </h2>
            <p className="mt-2 text-[15px] text-paper/70">Email is the quickest way to reach me.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CopyEmailPill email={profile.email} />
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-paper/80 hover:text-paper"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Back to home
            </Link>
          </div>
        </section>
      </div>

      {desktop && canHover && !reducedMotion && (
        <FloatingPreview project={openIndex === null ? (hovered?.project ?? null) : null} order={hovered?.order ?? 0} />
      )}
      <LazyCaseStudySheet projects={list} index={openIndex} onIndexChange={setOpenIndex} />
    </main>
  );
}
