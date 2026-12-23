import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { featuredProjectsConfig } from '../config';
import { featuredProjects, projectCategories, type Project } from '@/data/projects';

const categoryLabel = (id: Project['category']) =>
  projectCategories.find((c) => c.id === id)?.label ?? id;

export function FeaturedProjects() {
  if (!featuredProjectsConfig.titleRegular && featuredProjects.length === 0) return null;
  return <FeaturedProjectsSection />;
}

function FeaturedProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header — slide up
      ScrollTrigger.create({
        trigger: headerRef.current,
        start: 'top 85%',
        onEnter: () => {
          gsap.fromTo(
            headerRef.current,
            { y: 60, opacity: 0 },
            { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }
          );
        },
        once: true,
      });

      // Project cards — clip-path reveal + text stagger
      const projectCards = projectsRef.current?.querySelectorAll('.project-card');
      projectCards?.forEach((card, index) => {
        const visual = card.querySelector('.project-visual') as HTMLElement | null;
        const content = card.querySelector('.project-content') as HTMLElement | null;
        const textEls = content?.querySelectorAll('.project-text-item');

        // Alternate clip-path direction: even from left, odd from right
        const fromClip = index % 2 === 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';

        if (visual) {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 80%',
            onEnter: () => {
              gsap.set(visual, { opacity: 1 });
              gsap.fromTo(
                visual,
                { clipPath: fromClip },
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut' }
              );
            },
            once: true,
          });
        }

        if (content) {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 75%',
            onEnter: () => {
              gsap.set(content, { opacity: 1 });
              if (textEls && textEls.length) {
                gsap.fromTo(
                  textEls,
                  { y: 50, opacity: 0 },
                  { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.4 }
                );
              }
            },
            once: true,
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative w-full py-24 md:py-32 bg-forest-dark"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div ref={headerRef} className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 md:mb-20 opacity-0">
          <div>
            {featuredProjectsConfig.subtitle && (
              <p className="text-paper/60 text-sm font-body uppercase tracking-widest mb-4">
                {featuredProjectsConfig.subtitle}
              </p>
            )}
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-sans font-bold text-paper tracking-tight text-balance">
              {featuredProjectsConfig.titleRegular} <span className="font-serif italic font-normal text-paper/80">{featuredProjectsConfig.titleItalic}</span>
            </h2>
          </div>
          {featuredProjectsConfig.viewAllText && (
            <Link
              to="/projects"
              className="mt-6 md:mt-0 inline-flex items-center gap-2 text-paper/70 hover:text-paper font-body text-sm transition-colors duration-300 group"
            >
              {featuredProjectsConfig.viewAllText}
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
            </Link>
          )}
        </div>

        {/* Projects */}
        <div ref={projectsRef} className="space-y-20 md:space-y-32">
          {featuredProjects.map((project, index) => {
            const flipped = index % 2 === 1;
            const primaryLink = project.links.live ?? project.links.repo;
            return (
              <article
                key={project.id}
                className="project-card grid md:grid-cols-2 gap-8 md:gap-12 items-center"
              >
                {/* Visual — placeholder panel until P3 device-frame mockups */}
                <div
                  className={`project-visual relative overflow-hidden rounded-lg opacity-0 ${flipped ? 'md:order-2' : ''}`}
                >
                  <div className="aspect-[4/3] bg-forest-mid border border-paper/10 rounded-lg flex flex-col justify-between p-6 md:p-10">
                    <span className="font-mono text-sm text-signal tabular-nums">[{project.index}]</span>
                    <div>
                      <p className="font-sans font-extrabold text-paper text-4xl md:text-5xl tracking-tighter text-balance">
                        {project.title}
                      </p>
                      <p className="mt-4 font-mono text-xs text-paper/60">
                        {project.tech.join(' · ')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className={`project-content opacity-0 ${flipped ? 'md:order-1 md:text-right' : ''}`}>
                  <div className={`project-text-item flex items-center gap-3 mb-4 ${flipped ? 'md:justify-end' : ''}`}>
                    <span className="text-paper/60 font-body text-sm">{categoryLabel(project.category)}</span>
                    {project.year && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-paper/30" aria-hidden="true" />
                        <span className="text-paper/60 font-body text-sm tabular-nums">{project.year}</span>
                      </>
                    )}
                  </div>
                  <h3 className="project-text-item text-2xl md:text-3xl lg:text-4xl font-sans font-bold text-paper tracking-tight mb-4">
                    {project.title}
                  </h3>
                  <p className="project-text-item text-paper/70 font-body text-base md:text-lg leading-relaxed mb-6 text-pretty">
                    {project.summary}
                  </p>
                  {primaryLink ? (
                    <a
                      href={primaryLink}
                      target="_blank"
                      rel="noreferrer"
                      className={`project-text-item inline-flex items-center gap-2 text-paper font-body text-sm border-b border-paper/30 pb-1 hover:border-paper transition-colors duration-300 group/link ${flipped ? 'md:flex-row-reverse' : ''}`}
                    >
                      {project.links.live ? 'View live' : 'View source'}
                      <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform duration-300" />
                    </a>
                  ) : (
                    <p className="project-text-item font-mono text-xs text-paper/60">{project.status}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
