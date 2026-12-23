import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ExternalLink, X, Github } from 'lucide-react';
import { useLenis } from '../hooks/useLenis';
import Folder from '../components/Folder';

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
interface Project {
  id: string;
  title: string;
  category: 'react' | 'reactnative'; //| 'fullstack'
  year: string;
  description: string;
  tech: string[];
  github?: string;
  live?: string;
}

/* ─────────────────────────────────────────────
   9 Projects — 3 per category. These are
   ONLY used on this page; the main page's
   Featured Projects section uses config.ts
   and is completely untouched.
───────────────────────────────────────────── */
const PROJECTS: Project[] = [
  // ── React ──────────────────────────────────
  {
    id: 'r1',
    title: 'TaskFlow Dashboard',
    category: 'react',
    year: '2024',
    description:
      'A productivity dashboard with task management, calendar integration, and real-time notifications powered by Firebase and React Query.',
    tech: ['React', 'TypeScript', 'Firebase', 'React Query'],
    github: '#',
    live: '#',
  },
  {
    id: 'r2',
    title: 'Portfolio Website',
    category: 'react',
    year: '2025',
    description:
      'A modern, animated personal portfolio built with React, GSAP scroll animations, and a deep forest dark theme.',
    tech: ['React', 'GSAP', 'Tailwind CSS', 'Vite'],
    github: '#',
    live: '#',
  },
  {
    id: 'r3',
    title: 'UI Component Library',
    category: 'react',
    year: '2025',
    description:
      'A reusable, accessible React component library with Storybook docs and comprehensive Jest test coverage.',
    tech: ['React', 'Storybook', 'Jest', 'TypeScript'],
    github: '#',
  },

  // ── React Native ────────────────────────────
  {
    id: 'rn1',
    title: 'WeatherNow App',
    category: 'reactnative',
    year: '2025',
    description:
      'Cross-platform mobile weather app with location-based hourly forecasts, animated charts, and gradient UI.',
    tech: ['React Native', 'Expo', 'OpenWeather API'],
    github: '#',
    live: '#',
  },
  {
    id: 'rn2',
    title: 'FitTrack Mobile',
    category: 'reactnative',
    year: '2025',
    description:
      'A fitness tracker that lets users log workouts, visualise progress with Victory charts, and hit daily goals.',
    tech: ['React Native', 'AsyncStorage', 'Victory Native'],
    github: '#',
  },
  {
    id: 'rn3',
    title: 'SelfSync',
    category: 'reactnative',
    year: '2025',
    description:
      'A personal app with AI-powered calorie tracking and workout tracking using Groq AI and SQLite.',
    tech: ['React Native', 'Groq AI', 'SQLite'],
    github: '#',
    live: '#',
  },

  // ── Full Stack ──────────────────────────────
  // {
  //   id: 'fs1',
  //   title: 'ShopEase E-commerce',
  //   category: 'fullstack',
  //   year: '2024',
  //   description:
  //     'Full-stack e-commerce platform with React frontend, Node.js REST API, Stripe payments, and an admin dashboard.',
  //   tech: ['React', 'Node.js', 'MongoDB', 'Stripe'],
  //   github: '#',
  //   live: '#',
  // },
  // {
  //   id: 'fs2',
  //   title: 'DevCollab Platform',
  //   category: 'fullstack',
  //   year: '2025',
  //   description:
  //     'A collaboration platform for devs with real-time chat via Socket.io, project boards, and GitHub OAuth integration.',
  //   tech: ['React', 'Express', 'PostgreSQL', 'Socket.io'],
  //   github: '#',
  // },
  // {
  //   id: 'fs3',
  //   title: 'BlogCraft CMS',
  //   category: 'fullstack',
  //   year: '2025',
  //   description:
  //     'A headless CMS with rich-text editor, SEO tooling, Cloudinary image optimisation, and a Next.js storefront.',
  //   tech: ['Next.js', 'Prisma', 'PostgreSQL', 'Cloudinary'],
  //   github: '#',
  //   live: '#',
  // },
];

/* ─────────────────────────────────────────────
   Category definitions
   Colours chosen to complement the forest-dark
   (#0d1310) theme without matching any existing
   palette entry.
───────────────────────────────────────────── */

// Icons always render in white so they're visible on the coloured folder face
const ReactIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-label="React">
    <circle cx="12" cy="12" r="2.2" fill="#fff" />
    <ellipse cx="12" cy="12" rx="9.5" ry="3.5" stroke="#fff" strokeWidth="1.5" fill="none" />
    <ellipse cx="12" cy="12" rx="9.5" ry="3.5" stroke="#fff" strokeWidth="1.5" fill="none"
      transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="9.5" ry="3.5" stroke="#fff" strokeWidth="1.5" fill="none"
      transform="rotate(120 12 12)" />
  </svg>
);

const ReactNativeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-label="React Native">
    <circle cx="12" cy="10.5" r="2.2" fill="#fff" />
    <ellipse cx="12" cy="10.5" rx="9.5" ry="3.5" stroke="#fff" strokeWidth="1.5" fill="none" />
    <ellipse cx="12" cy="10.5" rx="9.5" ry="3.5" stroke="#fff" strokeWidth="1.5" fill="none"
      transform="rotate(60 12 10.5)" />
    <ellipse cx="12" cy="10.5" rx="9.5" ry="3.5" stroke="#fff" strokeWidth="1.5" fill="none"
      transform="rotate(120 12 10.5)" />
    <rect x="9.5" y="18" width="5" height="3.5" rx="1" fill="#fff" opacity="0.7" />
  </svg>
);

// const FullStackIcon = () => (
//   <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-label="Full Stack">
//     <rect x="2.5" y="3" width="19" height="4.5" rx="1.2" stroke="#fff" strokeWidth="1.5" fill="none" />
//     <rect x="2.5" y="9.5" width="19" height="4.5" rx="1.2" stroke="#fff" strokeWidth="1.5" fill="none" />
//     <rect x="2.5" y="16" width="19" height="4.5" rx="1.2" stroke="#fff" strokeWidth="1.5" fill="none" />
//     <circle cx="5.8" cy="5.25" r="1" fill="#fff" />
//     <circle cx="5.8" cy="11.75" r="1" fill="#fff" />
//     <circle cx="5.8" cy="18.25" r="1" fill="#fff" />
//   </svg>
// );

const CATEGORIES = [
  {
    id: 'react' as const,
    label: 'React',
    subtitle: 'Web Apps',
    color: '#4E8C7A',   // muted forest teal — echoes the green theme
    icon: <ReactIcon />,
  },
  {
    id: 'reactnative' as const,
    label: 'React Native',
    subtitle: 'Mobile Apps',
    color: '#7B6EAA',   // dusty slate-violet — cool contrast without clashing
    icon: <ReactNativeIcon />,
  },
  // {
  //   id: 'fullstack' as const,
  //   label: 'Full Stack',
  //   subtitle: 'End-to-End',
  //   color: '#A8825C',   // warm copper — earthy depth on dark bg
  //   icon: <FullStackIcon />,
  // },
];

/* ─────────────────────────────────────────────
   Project Detail Modal
───────────────────────────────────────────── */
function ProjectModal({
  project,
  color,
  catLabel,
  onClose,
}: {
  project: Project;
  color: string;
  catLabel: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />

      <div
        className="relative z-10 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-white/10"
        style={{ backgroundColor: '#111a17' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: color }} />

        <div className="p-7">
          {/* Badge row */}
          <div className="flex items-center gap-2 mb-5">
            <span
              className="text-xs font-body uppercase tracking-widest px-3 py-1 rounded-full border"
              style={{ color, borderColor: color + '50', backgroundColor: color + '18' }}
            >
              {catLabel}
            </span>
            <span className="text-white/30 text-xs font-body">{project.year}</span>
          </div>

          <h2 className="text-2xl font-sans font-bold text-white mb-3">{project.title}</h2>
          <p className="text-white/60 font-body text-sm leading-relaxed mb-6">{project.description}</p>

          {/* Tech stack */}
          <div className="mb-7">
            <p className="text-white/30 text-[10px] font-body uppercase tracking-widest mb-2">Tech Stack</p>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="text-xs font-body px-2.5 py-1 rounded-md border border-white/10 text-white/70 bg-white/5"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="flex gap-3 flex-wrap">
            {project.github && (
              <a
                href={project.github}
                className="inline-flex items-center gap-2 text-sm font-body text-white/70 border border-white/15
                  hover:border-white/40 hover:text-white px-4 py-2 rounded-full transition-all duration-300 hover:bg-white/5"
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
            )}
            {project.live && (
              <a
                href={project.live}
                className="inline-flex items-center gap-2 text-sm font-body px-4 py-2 rounded-full
                  transition-all duration-300 hover:opacity-80"
                style={{ borderWidth: 1, borderStyle: 'solid', borderColor: color, backgroundColor: color + '20', color }}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live Demo
              </a>
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 border border-white/15
            flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all duration-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Category Section
   Papers inside the Folder ARE the project cards.
   Clicking a paper fires onSelectProject and the
   data-project-clickable guard in Folder.tsx stops
   the click from also toggling the folder.
───────────────────────────────────────────── */
function CategorySection({
  cat,
  projects,
  onSelectProject,
}: {
  cat: (typeof CATEGORIES)[number];
  projects: Project[];
  onSelectProject: (p: Project) => void;
}) {
  // Each paper = a mini project card that is clickable when the folder is open.
  // Using inline styles (not Tailwind) so they work at any transform scale.
  const papers = projects.map((p) => (
    <button
      key={p.id}
      data-project-clickable="true"
      onClick={() => onSelectProject(p)}
      title={p.title}
      style={{
        all: 'unset',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        padding: '7px 7px 5px',
        cursor: 'pointer',
        borderRadius: '8px',
        boxSizing: 'border-box',
        gap: '4px',
      }}
    >
      {/* Project title */}
      <span style={{
        fontSize: '8px',
        fontWeight: '700',
        color: '#111',
        lineHeight: 1.25,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {p.title}
      </span>

      {/* Tech tags */}
      <div style={{ display: 'flex', gap: '2px', flexWrap: 'wrap', marginTop: 'auto' }}>
        {p.tech.slice(0, 2).map((t) => (
          <span key={t} style={{
            fontSize: '6px',
            backgroundColor: 'rgba(0,0,0,0.1)',
            color: '#444',
            padding: '1px 4px',
            borderRadius: '3px',
            lineHeight: 1.4,
          }}>
            {t}
          </span>
        ))}
      </div>

      {/* View hint */}
      <span style={{
        fontSize: '6px',
        color: cat.color,
        lineHeight: 1,
        marginTop: '2px',
        opacity: 0.9,
      }}>
        tap to view →
      </span>
    </button>
  ));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/*
        marginBottom accounts for transform:scale(2.2) visual overflow.
        Folder layout height ≈ 80px; visual height ≈ 176px.
        Overflow below layout edge ≈ (176-80)/2 = 48px → use 56px for safe gap.
      */}
      <div style={{ marginBottom: '56px' }}>
        <Folder
          color={cat.color}
          size={2.2}
          items={papers}
          icon={cat.icon}
        />
      </div>

      {/* Label — safely below the scaled folder */}
      <div style={{ textAlign: 'center' }}>
        <p style={{
          fontFamily: 'Manrope, sans-serif',
          fontWeight: '700',
          color: '#fff',
          fontSize: '16px',
          lineHeight: 1.2,
          marginBottom: '4px',
        }}>
          {cat.label}
        </p>
        <p style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: cat.color,
          marginBottom: '4px',
        }}>
          {cat.subtitle} · {projects.length} projects
        </p>
        <p style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '10px',
          color: 'rgba(255,255,255,0.3)',
        }}>
          Click folder · tap card for details
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Page
───────────────────────────────────────────── */
export function AllProjectsPage() {
  useLenis();
  const navigate = useNavigate();
  const headerRef = useRef<HTMLDivElement>(null);
  const foldersRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const selectedCat = selectedProject
    ? CATEGORIES.find((c) => c.id === selectedProject.category)!
    : null;

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  // Header enter
  useEffect(() => {
    const ctx = gsap.context(() => {
      const els = headerRef.current?.querySelectorAll('.header-anim');
      if (els) {
        gsap.fromTo(els,
          { y: 55, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.12 }
        );
      }
    }, headerRef);
    return () => ctx.revert();
  }, []);

  // Folder columns enter
  useEffect(() => {
    const ctx = gsap.context(() => {
      const cols = foldersRef.current?.querySelectorAll('.folder-col');
      if (cols?.length) {
        gsap.fromTo(cols,
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.15, delay: 0.35 }
        );
      }
    }, foldersRef);
    return () => ctx.revert();
  }, []);

  return (
    <main className="min-h-screen w-full bg-forest-dark text-white overflow-x-hidden">

      {/* ── Hero Header ── */}
      {/* pt-20 accounts for the fixed GlobalNav height */}
      <div ref={headerRef} className="max-w-7xl mx-auto px-6 md:px-12 pt-20 pb-14 md:pt-28 md:pb-20">
        <p className="header-anim opacity-0 text-white/40 text-sm font-body uppercase tracking-widest mb-5">
          My Work
        </p>
        <h1 className="header-anim opacity-0 text-5xl md:text-6xl lg:text-7xl font-sans font-extrabold tracking-tight leading-none mb-6">
          All <span className="font-serif italic font-normal text-white/70">Projects</span>
        </h1>
        <p className="header-anim opacity-0 text-white/50 font-body text-base md:text-lg max-w-xl leading-relaxed">
          Click a folder to reveal its projects — then click any card to see full details.
        </p>
      </div>

      <div className="w-full h-px bg-white/10" />

      {/* ── 3 Category Folders ── */}
      {/*
        overflow-visible: flying papers extend beyond each column's bounds
        pt-8 accounts for the tab visual overflow that goes above the folder
      */}
      <div
        ref={foldersRef}
        className="max-w-7xl mx-auto px-6 md:px-12 py-20 md:py-28 overflow-visible
          grid grid-cols-1 md:grid-cols-3 gap-32 md:gap-12 items-start"
      >
        {CATEGORIES.map((cat) => {
          const catProjects = PROJECTS.filter((p) => p.category === cat.id);
          return (
            <div key={cat.id} className="folder-col opacity-0">
              <CategorySection
                cat={cat}
                projects={catProjects}
                onSelectProject={setSelectedProject}
              />
            </div>
          );
        })}
      </div>

      {/* ── Footer ── */}
      <div className="border-t border-white/10 px-6 md:px-12 py-8 flex flex-col md:flex-row
        items-center justify-between gap-4 max-w-7xl mx-auto">
        <p className="text-white/30 font-body text-sm">{PROJECTS.length} projects total</p>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-white/50 hover:text-white transition-colors duration-300 group text-sm font-body"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-300 inline-block">←</span>
          Back to Home
        </button>
      </div>

      {/* ── Project Detail Dialog ── */}
      {selectedProject && selectedCat && (
        <ProjectModal
          project={selectedProject}
          color={selectedCat.color}
          catLabel={selectedCat.label}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </main>
  );
}
