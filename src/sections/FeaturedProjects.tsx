import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { featuredProjectsConfig } from '@/config';
import { featuredProjects, projects } from '@/data/projects';
import { SectionHeader } from '@/components/SectionHeader';
import { LazyCaseStudySheet } from '@/components/projects/LazyCaseStudySheet';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectCursorPill } from '@/components/projects/ProjectCursorPill';
import { useReveal } from '@/hooks/useReveal';
import { useSafeMotion } from '@/hooks/useSafeMotion';

/** Placement on large screens (12 columns), matched to `featuredProjects` order. */
const SPANS = ['md:col-span-1 lg:col-span-7', 'md:col-span-1 lg:col-span-5', 'md:col-span-2 lg:col-span-12'];

export function FeaturedProjects() {
  if (featuredProjects.length === 0) return null;
  return <FeaturedProjectsSection />;
}

/** Selected work (dark surface): device-framed cards that open a case study. */
function FeaturedProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { canHover, reducedMotion } = useSafeMotion();
  useReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-title"
      className="relative bg-forest-dark py-24 text-paper md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeader heading={featuredProjectsConfig} titleId="projects-title" tone="dark" />
          <Link
            to="/projects"
            data-reveal
            className="group inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border border-paper/20 px-5 text-sm font-semibold transition-colors duration-200 hover:border-paper/40 md:self-auto"
          >
            {featuredProjectsConfig.viewAllText}
            <span className="font-mono text-xs font-normal text-paper/60 tabular-nums">[{String(projects.length).padStart(2, '0')}]</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div data-reveal-stagger className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {featuredProjects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              layout={project.deviceType === 'browser' ? 'wide' : 'stacked'}
              onOpen={() => setOpenIndex(i)}
              className={SPANS[i]}
            />
          ))}
        </div>
      </div>

      {canHover && !reducedMotion && openIndex === null && <ProjectCursorPill />}
      <LazyCaseStudySheet projects={featuredProjects} index={openIndex} onIndexChange={setOpenIndex} />
    </section>
  );
}
