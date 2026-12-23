/**
 * Single source of truth for projects, used by the home page (FeaturedProjects) and
 * by /projects. Facts come from the verified Dec 2026 resume (AGENT_SYNC.md §3).
 * Unknown facts are left out rather than guessed: add repo/live URLs, years and
 * case-study text as they become available.
 */

export type ProjectCategory = 'mobile' | 'fullstack-web';

export interface ProjectLinks {
  repo?: string;
  live?: string;
}

/** Problem → Approach → Impact write-up, shown in the P3 case-study view once filled in. */
export interface CaseStudy {
  problem: string;
  approach: string;
  impact: string;
}

export interface Project {
  id: string;
  /** Display index, e.g. "01". */
  index: string;
  title: string;
  category: ProjectCategory;
  year?: string;
  /** One-line summary for cards. */
  summary: string;
  /** Verified, specific facts. Never invented metrics. */
  highlights: string[];
  tech: string[];
  deviceType: 'phone' | 'browser';
  /** Where and in what capacity it was built, when that's part of the story. */
  role?: string;
  /**
   * Only for team projects: what I did on it, kept apart from what the product
   * is, so a team product never reads as built by me alone. Its presence marks
   * the project as a team project.
   */
  contribution?: string[];
  /** Honest availability label, shown when there is no public link. */
  status: string;
  links: ProjectLinks;
  featured: boolean;
  caseStudy?: CaseStudy;
}

export const projectCategories: { id: ProjectCategory; label: string; subtitle: string }[] = [
  { id: 'mobile', label: 'Mobile', subtitle: 'iOS & Android' },
  { id: 'fullstack-web', label: 'Full-stack & web', subtitle: 'Web apps' },
];

export const projects: Project[] = [
  {
    id: 'self-sync',
    index: '01',
    title: 'Self-Sync',
    category: 'mobile',
    year: '2025',
    summary: 'AI personal tracker for habits, spending and nutrition, in one app.',
    highlights: [
      'Habit tracking and expense management',
      'Camera-based calorie and nutrition analysis with Groq Vision AI',
      'Local-first storage with AsyncStorage',
    ],
    tech: ['React Native', 'Groq Vision AI', 'AsyncStorage'],
    deviceType: 'phone',
    status: 'Personal project',
    links: {},
    featured: true,
  },
  {
    id: 'safe-commute',
    index: '02',
    title: 'Safe Commute',
    category: 'mobile',
    year: '2026',
    summary:
      'A team-built platform of three web dashboards and two mobile apps. I added new features to it during my internship at BlackDart Labs.',
    highlights: ['Three web dashboards and two mobile apps, built by a team', 'Used by 100+ people a day on iOS and Android'],
    contribution: ['Added new features in React Native', 'Shipped them through biweekly production releases'],
    tech: ['React Native'],
    deviceType: 'phone',
    role: 'Software Engineer Intern, BlackDart Labs',
    status: 'In production · private repository',
    links: {},
    featured: true,
  },
  {
    id: 'e-commerce',
    index: '03',
    title: 'E-Commerce Platform',
    category: 'fullstack-web',
    summary: 'Responsive storefront with search and filtering, a cart and a multi-step checkout.',
    highlights: [
      'Search and filtering across the catalogue',
      'Cart and multi-step checkout flow',
      'Shared state with the Context API, routing with React Router',
    ],
    tech: ['React 18', 'TypeScript', 'Context API', 'React Router'],
    deviceType: 'browser',
    status: 'Personal project',
    links: {},
    featured: true,
  },
  {
    id: 'weather-now',
    index: '04',
    title: 'Weather Now',
    category: 'mobile',
    year: '2025',
    summary: 'Location-based weather forecasts from the OpenWeather API.',
    highlights: ['GPS-based forecasts for the current location'],
    tech: ['React Native', 'OpenWeather API'],
    deviceType: 'phone',
    status: 'Personal project',
    links: {},
    featured: false,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export const categoryLabel = (id: ProjectCategory): string =>
  projectCategories.find((c) => c.id === id)?.label ?? id;

/** True when the project was built by a team (see `contribution`). */
export const isTeamProject = (project: Project): boolean => Boolean(project.contribution?.length);

/** Projects in a category, or all of them. */
export const projectsIn = (category: ProjectCategory | 'all'): Project[] =>
  category === 'all' ? projects : projects.filter((p) => p.category === category);
