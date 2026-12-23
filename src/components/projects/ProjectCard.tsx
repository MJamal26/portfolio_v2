import { ArrowUpRight } from 'lucide-react';
import { categoryLabel, isTeamProject, type Project } from '@/data/projects';
import { cn } from '@/lib/utils';
import { ProjectPreview } from './ProjectPreview';

interface ProjectCardProps {
  project: Project;
  onOpen: () => void;
  /** `wide` puts the preview beside the text from `lg` (for browser previews). */
  layout?: 'stacked' | 'wide';
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

/**
 * Project card on a dark surface: device preview, meta, title, summary and a
 * "Case study" button that covers the whole card. On hover only the inner
 * preview surface lifts, so the hit area never moves under the pointer.
 */
export function ProjectCard({ project, onOpen, layout = 'stacked', headingLevel = 'h3', className }: ProjectCardProps) {
  const Heading = headingLevel;
  const wide = layout === 'wide';
  const phone = project.deviceType === 'phone';

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl border border-paper/10 bg-forest-mid',
        'transition-colors duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal has-[:focus-visible]:ring-offset-4 has-[:focus-visible]:ring-offset-forest-dark [@media(hover:hover)]:hover:border-paper/20',
        wide && 'lg:grid lg:grid-cols-2',
        className,
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden bg-gradient-to-b from-forest-light/50 to-forest-mid',
          wide ? 'aspect-[16/11] lg:order-2 lg:aspect-auto lg:min-h-[26rem]' : 'aspect-square sm:aspect-[5/4] lg:aspect-auto lg:h-[26rem]',
        )}
      >
        <div className="absolute inset-0 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:-translate-y-2">
          {phone ? (
            <div className="absolute left-1/2 top-[9%] h-[112%] -translate-x-1/2">
              <ProjectPreview project={project} className="h-full w-auto" />
            </div>
          ) : (
            <div className="absolute left-[8%] top-[12%] w-[118%]">
              <ProjectPreview project={project} />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <p className="font-mono text-xs text-paper/60">
          <span className="text-signal">[{project.index}]</span> {categoryLabel(project.category)}
          {project.year && <span className="tabular-nums"> · {project.year}</span>}
          {isTeamProject(project) && <span> · Team project</span>}
        </p>
        <Heading className="mt-3 text-2xl font-bold tracking-[-0.025em] md:text-3xl">{project.title}</Heading>
        <p className="mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-paper/70 md:text-base">
          {project.summary}
        </p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-6">
          <p className="font-mono text-xs text-paper/60">{project.tech.join(' · ')}</p>
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-paper/20 px-4 text-sm font-semibold transition-colors duration-200 after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none group-hover:border-paper/40"
          >
            Case study<span className="sr-only">: {project.title}</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
