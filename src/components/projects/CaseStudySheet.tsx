import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock, X } from 'lucide-react';
import { categoryLabel, isTeamProject, type Project } from '@/data/projects';
import { useMediaQuery } from '@/hooks/useSafeMotion';
import { useScrollLock } from '@/hooks/useScrollLock';
import { cn } from '@/lib/utils';
import { ProjectPreview } from './ProjectPreview';

/** Dialog and drawer each need their own Title/Description parts for labelling. */
type TextPart = ComponentType<{ className?: string; children?: ReactNode }>;

interface CaseStudySheetProps {
  projects: Project[];
  /** Index into `projects` of the open case study; null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

const DESKTOP = '(min-width: 768px)';

/**
 * One case study at a time, with previous/next. A centred dialog from 768px, a
 * swipe-down bottom sheet below. Both trap focus, close on Escape, return focus
 * to the card that opened them and hold the page scroll lock.
 */
export function CaseStudySheet({ projects, index, onIndexChange }: CaseStudySheetProps) {
  const isDesktop = useMediaQuery(DESKTOP);
  const open = index !== null;
  // Keep the last project on screen while the sheet animates closed.
  const [shown, setShown] = useState(index ?? 0);
  if (index !== null && index !== shown) setShown(index);
  const [announcement, setAnnouncement] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  // Radix returns focus to a Dialog.Trigger; this sheet is opened from cards, so keep the opener ourselves.
  const opener = useRef<HTMLElement | null>(null);
  useScrollLock(open);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [shown]);

  const project = projects[shown];
  if (!project) return null;

  const total = projects.length;
  const go = (step: number) => {
    const next = (shown + step + total) % total;
    setAnnouncement(`${projects[next].title}, project ${next + 1} of ${total}`);
    onIndexChange(next);
  };
  const onOpenChange = (next: boolean) => {
    if (!next) {
      setAnnouncement('');
      onIndexChange(null);
    }
  };
  const focusProps = {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      opener.current?.focus({ preventScroll: true });
    },
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (total < 2) return;
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  };

  const body = (Title: TextPart, Description: TextPart) => (
    <CaseStudyBody
      project={project}
      Title={Title}
      Description={Description}
      prev={total > 1 ? projects[(shown - 1 + total) % total] : undefined}
      next={total > 1 ? projects[(shown + 1) % total] : undefined}
      onPrev={() => go(-1)}
      onNext={() => go(1)}
      announcement={announcement}
    />
  );

  if (isDesktop) {
    return (
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          {/* Radix's scrollable-overlay pattern: the overlay scrolls and centres the panel. */}
          <Dialog.Overlay
            ref={scrollRef}
            data-lenis-prevent
            className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto overscroll-contain bg-forest-dark/80 px-6 py-10 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:duration-200 data-[state=open]:duration-300"
          >
            <Dialog.Content
              {...focusProps}
              onKeyDown={onKeyDown}
              className="relative w-full max-w-5xl rounded-3xl border border-paper/10 bg-forest-mid text-paper shadow-[0_40px_120px_-30px_rgba(13,19,16,0.9)] outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:zoom-out-[0.98] data-[state=open]:zoom-in-[0.98] data-[state=open]:slide-in-from-bottom-3 data-[state=closed]:duration-200 data-[state=open]:duration-300"
            >
              {body(Dialog.Title, Dialog.Description)}
              <Dialog.Close
                aria-label="Close case study"
                className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-xl text-paper/70 transition-colors duration-200 hover:bg-paper/10 hover:text-paper"
              >
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} autoFocus>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[60] bg-forest-dark/80" />
        <Drawer.Content
          {...focusProps}
          onKeyDown={onKeyDown}
          className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[94dvh] flex-col rounded-t-[1.75rem] border-t border-paper/10 bg-forest-mid text-paper outline-none"
        >
          <div aria-hidden="true" className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-paper/25" />
          <Drawer.Close
            aria-label="Close case study"
            className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-xl text-paper/70 hover:bg-paper/10 hover:text-paper"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </Drawer.Close>
          <div
            ref={scrollRef}
            data-lenis-prevent
            className="overflow-y-auto overscroll-contain"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            {body(Drawer.Title, Drawer.Description)}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-pretty text-[15px] leading-relaxed text-paper/85">
          <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
          {item}
        </li>
      ))}
    </ul>
  );
}

interface CaseStudyBodyProps {
  project: Project;
  Title: TextPart;
  Description: TextPart;
  prev?: Project;
  next?: Project;
  onPrev: () => void;
  onNext: () => void;
  announcement: string;
}

function CaseStudyBody({ project, Title, Description, prev, next, onPrev, onNext, announcement }: CaseStudyBodyProps) {
  const phone = project.deviceType === 'phone';
  const team = isTeamProject(project);
  const facts: [string, string][] = [
    ['Platform', categoryLabel(project.category)],
    ...(project.year ? ([['Year', project.year]] as [string, string][]) : []),
    ...(project.role ? ([['Role', project.role]] as [string, string][]) : []),
  ];

  return (
    <div className="grid gap-8 p-5 pt-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:p-8 lg:p-10">
      <div
        className={cn(
          'relative grid place-items-center overflow-hidden rounded-2xl bg-forest-dark',
          phone ? 'px-6 py-8 md:py-10' : 'p-5 md:self-start',
        )}
      >
        <ProjectPreview project={project} className={phone ? 'w-[min(14rem,62%)] md:w-[min(15rem,78%)]' : 'w-full'} />
      </div>

      <div className="flex min-w-0 flex-col">
        <p className="pr-12 font-mono text-xs text-paper/60">
          <span className="text-signal">[{project.index}]</span> {categoryLabel(project.category)}
          {project.year && <span className="tabular-nums"> · {project.year}</span>}
          {team && <span> · Team project</span>}
        </p>
        <Title className="mt-3 text-[clamp(2rem,4vw,3rem)] font-extrabold leading-none tracking-[-0.035em]">
          {project.title}
        </Title>
        <Description className="mt-4 text-pretty text-base leading-relaxed text-paper/75 md:text-lg">
          {project.summary}
        </Description>

        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-paper/10 pt-5 text-[15px]">
          {facts.map(([label, value]) => (
            <div key={label} className={label === 'Role' ? 'col-span-2' : undefined}>
              <dt className="font-mono text-xs text-paper/55">{label}</dt>
              <dd className="mt-1">{value}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-7 font-mono text-xs text-paper/55">Overview</h3>
        <BulletList items={project.highlights} />

        {team && (
          <>
            <h3 className="mt-7 font-mono text-xs text-paper/55">My part</h3>
            <BulletList items={project.contribution ?? []} />
          </>
        )}

        {project.caseStudy && (
          <dl className="mt-7 space-y-4">
            {(['problem', 'approach', 'impact'] as const).map((key) => (
              <div key={key}>
                <dt className="font-mono text-xs capitalize text-paper/55">{key}</dt>
                <dd className="mt-1 text-pretty text-[15px] leading-relaxed text-paper/85">{project.caseStudy?.[key]}</dd>
              </div>
            ))}
          </dl>
        )}

        <h3 className="mt-7 font-mono text-xs text-paper/55">{team ? 'What I used' : 'Built with'}</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {project.tech.map((tech) => (
            <li key={tech} className="rounded-full border border-paper/15 px-3 py-1 text-[13px] text-paper/85">
              {tech}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-signal px-5 text-sm font-semibold text-forest-dark"
            >
              Visit live site <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {project.links.repo && (
            <a
              href={project.links.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/20 px-5 text-sm font-semibold hover:border-paper/40"
            >
              View source <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {!project.links.live && !project.links.repo && (
            <p className="flex items-center gap-2 font-mono text-xs text-paper/65">
              <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.status}
            </p>
          )}
        </div>

        {prev && next && (
          <nav aria-label="More projects" className="mt-8 grid grid-cols-2 gap-3 border-t border-paper/10 pt-5">
            <button
              type="button"
              onClick={onPrev}
              className="flex min-h-11 items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors duration-200 hover:bg-paper/[0.06]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-paper/60" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-mono text-[11px] text-paper/55">Previous</span>
                <span className="block truncate text-sm font-semibold">{prev.title}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={onNext}
              className="flex min-h-11 items-center justify-end gap-3 rounded-xl px-2 py-2 text-right transition-colors duration-200 hover:bg-paper/[0.06]"
            >
              <span className="min-w-0">
                <span className="block font-mono text-[11px] text-paper/55">Next</span>
                <span className="block truncate text-sm font-semibold">{next.title}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-paper/60" aria-hidden="true" />
            </button>
          </nav>
        )}
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </div>
  );
}
