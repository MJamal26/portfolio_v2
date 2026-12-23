// Site configuration: copy for every section.
// Source of truth for facts: the verified Dec 2026 resume (AGENT_SYNC.md §3).
// Projects live in src/data/projects.ts.
// Portrait in public/hero/: transparent WebP resized from the 1365×2048 original
// (hero.png, removed from the site; it is in git history at 5dd8128).
const heroWidths = [360, 480, 600, 720, 960, 1365];
const heroSrcSet = heroWidths.map((w) => `/hero/hero-${w}.webp ${w}w`).join(", ");

export const profile = {
  name: "Mohamed Jamal",
  headline: "Full-Stack & Mobile Developer",
  location: "Chennai, India",
  email: "mjamal2603@gmail.com",
  github: "https://github.com/MJamal26",
  linkedin: "https://www.linkedin.com/in/mohamed-jamal-dev",
} as const;

export interface SiteConfig {
  language: string;
  siteTitle: string;
  siteDescription: string;
}

export const siteConfig: SiteConfig = {
  language: "en",
  siteTitle: "Mohamed Jamal | Full-Stack & Mobile Developer",
  siteDescription:
    "Mohamed Jamal, full-stack and mobile developer in Chennai. React, React Native and Flutter apps with FastAPI, Node.js and GraphQL backends.",
};

// Hero Section
export interface HeroConfig {
  brandName: string;
  availability: string;
  name: string;
  /** The role line; `roleItalic` is set in Playfair Display italic. */
  roleBefore: string;
  roleItalic: string;
  roleAfter: string;
  intro: string;
  /** Recent work in the hero card; `live` marks the current role with a pulsing dot. */
  milestones: { label: string; detail: string; live?: boolean }[];
  primaryCta: { label: string; href: string };
  heroImage: { src: string; srcSet: string; sizes: string; width: number; height: number };
  heroImageAlt: string;
  /** Section links, in page order. */
  navLinks: { label: string; href: string }[];
}

export const heroConfig: HeroConfig = {
  brandName: "MJ",
  availability: "Open to new opportunities",
  name: "Mohamed Jamal",
  roleBefore: "Full-stack & ",
  roleItalic: "mobile",
  roleAfter: " developer",
  intro:
    "I build React, React Native and Flutter apps, and the FastAPI, Node.js and GraphQL services behind them.",
  milestones: [
    { label: "Cyber Heals", detail: "Flutter & React", live: true },
  ],
  primaryCta: { label: "View projects", href: "#projects" },
  heroImage: {
    src: "/hero/hero-960.webp",
    srcSet: heroSrcSet,
    // Rendered width is about 2/3 of its max height: 80svh on md+, 46svh below.
    sizes: "(min-width: 768px) 54vh, 31vh",
    width: 1365,
    height: 2048,
  },
  heroImageAlt: "Portrait of Mohamed Jamal",
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
};

// About & Stack Section (tech lists: src/data/stack.ts)
export interface AboutCard {
  title: string;
  body: string;
  meta: string;
}

export interface AboutConfig {
  index: string;
  eyebrow: string;
  titleRegular: string;
  titleItalic: string;
  description: string;
  diagramTitle: string;
  diagramBody: string;
  cards: AboutCard[];
}

export const aboutConfig: AboutConfig = {
  index: "01",
  eyebrow: "About",
  titleRegular: "Web and mobile apps,",
  titleItalic: "built to ship",
  description:
    "I'm Mohamed Jamal, a full-stack and mobile developer in Chennai. I build interfaces in React, React Native and Flutter, and the APIs behind them in FastAPI, Node.js and GraphQL. I work as a Junior Software Developer at Cyber Heals, after an internship at BlackDart Labs where I shipped React Native screens used daily on iOS and Android.",
  diagramTitle: "From the screen to the server",
  diagramBody:
    "Most of what I build spans three layers: the client, the API it calls, and where the data and the deploy live.",
  cards: [
    {
      title: "Web",
      body: "React 18 and 19 with TypeScript: routed, typed apps built from reusable UI modules.",
      meta: "React · TypeScript · Tailwind CSS",
    },
    {
      title: "iOS & Android",
      body: "React Native and Flutter apps, from first screen to production release. At BlackDart Labs I added features to Safe Commute, a team product used by 100+ people a day.",
      meta: "React Native · Flutter · Dart",
    },
    {
      title: "APIs & cloud",
      body: "REST and GraphQL services in FastAPI and Node.js, with MongoDB for data and DigitalOcean for deploys.",
      meta: "FastAPI · Node.js · GraphQL · MongoDB",
    },
    {
      title: "Engineer by training",
      body: "B.E. Automobile Engineering, Bannari Amman Institute of Technology. A systems-engineering background, now applied to web and mobile software.",
      meta: "2021–2025",
    },
  ],
};

// Section headers share one shape: `[index] eyebrow`, then a title with an italic part.
export interface SectionHeading {
  index: string;
  eyebrow: string;
  titleRegular: string;
  titleItalic: string;
  description?: string;
}

// Services Section (dark)
export interface ServiceItem {
  iconName: "Smartphone" | "Globe" | "Server" | "Cloud";
  title: string;
  description: string;
  /** Tools, shown in mono under the description. */
  meta: string;
}

export const servicesConfig: SectionHeading & { services: ServiceItem[] } = {
  index: "02",
  eyebrow: "Services",
  titleRegular: "What I",
  titleItalic: "build",
  description:
    "From the interface on the phone to the API behind it and the server it runs on.",
  services: [
    {
      iconName: "Smartphone",
      title: "Cross-platform mobile",
      description:
        "iOS and Android apps with React Native and Flutter, from first screen to production release.",
      meta: "React Native · Flutter · Dart",
    },
    {
      iconName: "Globe",
      title: "Full-stack web",
      description:
        "Responsive web apps in React and TypeScript, with routing, state and reusable UI modules.",
      meta: "React · TypeScript · Tailwind CSS",
    },
    {
      iconName: "Server",
      title: "Backend & APIs",
      description:
        "REST and GraphQL APIs with FastAPI and Node.js (Express), backed by MongoDB.",
      meta: "FastAPI · Node.js · GraphQL · MongoDB",
    },
    {
      iconName: "Cloud",
      title: "Cloud & delivery",
      description:
        "Deployments on DigitalOcean, Git and GitHub workflows, and performance work before release.",
      meta: "DigitalOcean · Git · GitHub",
    },
  ],
};

// Experience Section (light)
export interface ExperienceStat {
  value: string;
  label: string;
}

export interface ExperienceEntry {
  period: string;
  role: string;
  org: string;
  /** City, or for education the university and grade. */
  detail: string;
  points: string[];
  tech: string[];
}

export const experienceConfig: SectionHeading & {
  stats: ExperienceStat[];
  entries: ExperienceEntry[];
} = {
  index: "03",
  eyebrow: "Experience",
  titleRegular: "Where I've",
  titleItalic: "shipped",
  description:
    "About a year in industry across two companies, after a degree in automobile engineering.",
  stats: [
    { value: "1 yr", label: "In industry" },
    { value: "100+", label: "Daily users of Safe Commute (team project)" },
    { value: "3", label: "Platforms: web, iOS and Android" },
    { value: "2", label: "Production stacks: React and Flutter" },
  ],
  entries: [
    {
      period: "Aug 2026 – Present",
      role: "Junior Software Developer",
      org: "Cyber Heals",
      detail: "Chennai",
      points: [
        "Build and ship Flutter (Dart), React and Python apps for web and mobile.",
        "Deploy and run services on DigitalOcean.",
        "Work in Git and GitHub workflows.",
      ],
      tech: ["Flutter", "Dart", "React", "Python", "DigitalOcean"],
    },
    {
      period: "Dec 2025 – Jul 2026",
      role: "Software Engineer Intern",
      org: "BlackDart Labs",
      detail: "Chennai",
      points: [
        "Built reusable React 18 UI modules.",
        "Added new features in React Native to Safe Commute, a team-built platform of three web dashboards and two mobile apps, used by 100+ people a day.",
        "Helped migrate REST endpoints to GraphQL and worked on performance for biweekly production releases.",
      ],
      tech: ["React 18", "React Native", "GraphQL"],
    },
    {
      period: "Nov 2021 – May 2025",
      role: "B.E. Automobile Engineering",
      org: "Bannari Amman Institute of Technology",
      detail: "Anna University · CGPA 7.5/10",
      points: [
        "A systems-engineering foundation, now applied to web and mobile software.",
      ],
      tech: [],
    },
  ],
};

// Featured Projects Section (dark; project data: src/data/projects.ts)
export const featuredProjectsConfig: SectionHeading & { viewAllText: string } = {
  index: "04",
  eyebrow: "Projects",
  titleRegular: "Selected",
  titleItalic: "work",
  description: "Two mobile apps and a web storefront. Open one for the details.",
  viewAllText: "All projects",
};

// Engineering Principles Section (light; replaces the old testimonials)
// TODO(Mohamed): review the wording; each principle is tied to a fact from the resume.
export interface Principle {
  title: string;
  body: string;
  /** Where it shows up in real work, in mono. */
  proof: string;
}

/** Real quotes only. Empty = the quotes row is not rendered. */
export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export const principlesConfig: SectionHeading & {
  principles: Principle[];
  testimonials: Testimonial[];
} = {
  index: "05",
  eyebrow: "Principles",
  titleRegular: "How I",
  titleItalic: "ship",
  principles: [
    {
      title: "Cross-platform parity",
      body: "Web, iOS and Android should get the same features from one API. I build the clients in React, React Native and Flutter against a shared contract.",
      proof: "React · React Native · Flutter",
    },
    {
      title: "Typed end to end",
      body: "TypeScript on the client and typed schemas on the server, so a changed field breaks the build instead of a screen. At BlackDart Labs I helped move REST endpoints to GraphQL.",
      proof: "TypeScript · GraphQL · FastAPI",
    },
    {
      title: "Production discipline",
      body: "Work that ships on a schedule: biweekly production releases at BlackDart Labs, and Git workflows with DigitalOcean deploys at Cyber Heals.",
      proof: "Biweekly releases · DigitalOcean",
    },
  ],
  testimonials: [],
};

// FAQ Section (dark)
export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const faqConfig: SectionHeading & {
  ctaText: string;
  ctaButtonText: string;
  ctaHref: string;
  faqs: FAQItem[];
} = {
  index: "06",
  eyebrow: "FAQ",
  titleRegular: "Common",
  titleItalic: "questions",
  ctaText: "Have a project or role in mind?",
  ctaButtonText: "Get in touch",
  ctaHref: "#contact",
  faqs: [
    {
      id: "stack",
      question: "What do you work with?",
      answer:
        "React and TypeScript on the web, React Native and Flutter on mobile, and FastAPI, Node.js and GraphQL on the backend, with MongoDB for data and DigitalOcean for deployment.",
    },
    {
      id: "experience",
      question: "How much experience do you have?",
      answer:
        "About a year in industry. I've been a Junior Software Developer at Cyber Heals since August 2026. Before that I was a Software Engineer Intern at BlackDart Labs (December 2025 – July 2026), where I added React Native features to Safe Commute, a team-built product used by 100+ people a day, and helped migrate REST endpoints to GraphQL.",
    },
    {
      id: "availability",
      question: "Are you open to new work?",
      answer:
        "Yes. I'm based in Chennai and open to remote work worldwide. The quickest way to reach me is email.",
    },
    {
      id: "projects",
      question: "What kind of projects interest you?",
      answer:
        "Cross-platform mobile apps and full-stack web products, especially ones where one API serves both web and mobile clients.",
    },
  ],
};

// Footer Section (light, id="contact")
export interface FooterLink {
  label: string;
  href: string;
}

export interface SocialLink {
  iconName: "Github" | "Linkedin" | "Mail";
  href: string;
  label: string;
}

export const footerConfig = {
  titleRegular: "Let's build something",
  titleItalic: "reliable.",
  description: "Tell me about the product, the team or the role. Email is the quickest way to reach me.",
  email: profile.email,
  location: ["Chennai, India", "Open to remote work"],
  navigationLabel: "Sections",
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "FAQ", href: "#faq" },
  ] satisfies FooterLink[],
  socialLabel: "Elsewhere",
  socialLinks: [
    { iconName: "Github", href: profile.github, label: "GitHub" },
    ...(profile.linkedin
      ? [{ iconName: "Linkedin", href: profile.linkedin, label: "LinkedIn" } as const]
      : []),
    { iconName: "Mail", href: `mailto:${profile.email}`, label: "Email" },
  ] satisfies SocialLink[],
  wordmark: "Mohamed Jamal",
  copyright: `© ${new Date().getFullYear()} Mohamed Jamal`,
};
