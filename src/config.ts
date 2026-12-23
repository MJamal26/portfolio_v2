// Site configuration: copy for every section.
// Source of truth for facts: the verified Dec 2026 resume (AGENT_SYNC.md §3).
// Projects live in src/data/projects.ts.
const hero = "/hero.png";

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
  milestones: { label: string; detail: string }[];
  primaryCta: { label: string; href: string };
  heroImage: string;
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
    { label: "Cyber Heals", detail: "Flutter & React" },
    { label: "Safe Commute", detail: "100+ daily users" },
  ],
  primaryCta: { label: "View projects", href: "#projects" },
  heroImage: hero,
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
      body: "React Native and Flutter apps from first screen to production release. Safe Commute serves 100+ daily active users.",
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

// Featured Projects Section (project data: src/data/projects.ts)
export interface FeaturedProjectsConfig {
  subtitle: string;
  titleRegular: string;
  titleItalic: string;
  viewAllText: string;
}

export const featuredProjectsConfig: FeaturedProjectsConfig = {
  subtitle: "Selected work",
  titleRegular: "Featured",
  titleItalic: "projects",
  viewAllText: "All projects",
};

// Services Section
export interface ServiceItem {
  iconName: string;
  title: string;
  description: string;
}

export interface ServicesConfig {
  subtitle: string;
  titleLine1: string;
  titleLine2Italic: string;
  description: string;
  services: ServiceItem[];
}

export const servicesConfig: ServicesConfig = {
  subtitle: "Capabilities",
  titleLine1: "What I",
  titleLine2Italic: "build",
  description:
    "From the interface on the phone to the API behind it and the server it runs on.",
  services: [
    {
      iconName: "Smartphone",
      title: "Cross-platform mobile",
      description:
        "iOS and Android apps with React Native and Flutter, from first screen to production release.",
    },
    {
      iconName: "Globe",
      title: "Full-stack web",
      description:
        "Responsive web apps in React and TypeScript, with routing, state and reusable UI modules.",
    },
    {
      iconName: "Server",
      title: "Backend & APIs",
      description:
        "REST and GraphQL APIs with FastAPI and Node.js (Express), backed by MongoDB.",
    },
    {
      iconName: "Cloud",
      title: "Cloud & delivery",
      description:
        "Deployments on DigitalOcean, Git and GitHub workflows, and performance work before release.",
    },
  ],
};

// Experience Section (WhyChooseMe; becomes ExperienceTimeline in P3)
export interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

export interface FeatureCard {
  image: string;
  imageAlt: string;
  title: string;
  description: string;
}

export interface WhyChooseMeConfig {
  subtitle: string;
  titleRegular: string;
  titleItalic: string;
  statsLabel: string;
  stats: StatItem[];
  featureCards: FeatureCard[];
  wideImage: string;
  wideImageAlt: string;
  wideTitle: string;
  wideDescription: string;
}

export const whyChooseMeConfig: WhyChooseMeConfig = {
  subtitle: "Experience",
  titleRegular: "Where I've",
  titleItalic: "shipped",
  statsLabel: "In numbers",
  stats: [
    { value: 1, suffix: " yr", label: "Industry experience" },
    { value: 100, suffix: "+", label: "Daily active users on Safe Commute" },
    { value: 3, suffix: "", label: "Platforms: web, iOS and Android" },
    { value: 2, suffix: "", label: "Production stacks: React and Flutter" },
  ],
  featureCards: [
    {
      image: "/feature-1.jpg",
      imageAlt: "Code on a laptop screen",
      title: "Cyber Heals",
      description:
        "Junior Software Developer since Aug 2026. Flutter, React and Python apps, deployed on DigitalOcean.",
    },
    {
      image: "/feature-2.jpg",
      imageAlt: "Developer workspace",
      title: "BlackDart Labs",
      description:
        "Software Engineer Intern, Dec 2025 – Jul 2026. React modules, React Native screens for Safe Commute, REST to GraphQL migration.",
    },
  ],
  wideImage: "/wide-feature.jpg",
  wideImageAlt: "Development workspace",
  wideTitle: "From automobile engineering to software",
  wideDescription:
    "B.E. Automobile Engineering, Bannari Amman Institute of Technology (2021–2025). A systems-engineering background, now applied to web and mobile software.",
};

// Testimonials Section
// Intentionally empty: no placeholder quotes (D-04). The section renders nothing
// until real testimonials are added, and P3 replaces it with "How I ship".
export interface Testimonial {
  id: number;
  name: string;
  role: string;
  image: string;
  quote: string;
}

export interface TestimonialsConfig {
  subtitle: string;
  titleRegular: string;
  titleItalic: string;
  testimonials: Testimonial[];
}

export const testimonialsConfig: TestimonialsConfig = {
  subtitle: "",
  titleRegular: "",
  titleItalic: "",
  testimonials: [],
};

// FAQ Section
export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface FAQConfig {
  subtitle: string;
  titleRegular: string;
  titleItalic: string;
  ctaText: string;
  ctaButtonText: string;
  ctaHref: string;
  faqs: FAQItem[];
}

export const faqConfig: FAQConfig = {
  subtitle: "FAQ",
  titleRegular: "Common",
  titleItalic: "questions",
  ctaText: "Have a project or role in mind?",
  ctaButtonText: "Get in touch",
  ctaHref: "#contact",
  faqs: [
    {
      id: "1",
      question: "What do you work with?",
      answer:
        "React and TypeScript on the web, React Native and Flutter on mobile, and FastAPI, Node.js and GraphQL on the backend, with MongoDB for data and DigitalOcean for deployment.",
    },
    {
      id: "2",
      question: "How much experience do you have?",
      answer:
        "About a year in industry. I've been a Junior Software Developer at Cyber Heals since August 2026. Before that I was a Software Engineer Intern at BlackDart Labs (December 2025 – July 2026), where I shipped React Native screens for Safe Commute, used by 100+ people a day, and helped migrate REST endpoints to GraphQL.",
    },
    {
      id: "3",
      question: "Are you open to new work?",
      answer:
        "Yes. I'm based in Chennai and open to remote work worldwide. The quickest way to reach me is email.",
    },
    {
      id: "4",
      question: "What kind of projects interest you?",
      answer:
        "Cross-platform mobile apps and full-stack web products, especially ones where one API serves both web and mobile clients.",
    },
  ],
};

// Footer Section
export interface SocialLink {
  iconName: string;
  href: string;
  label: string;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterConfig {
  logoText: string;
  contactLabel: string;
  email: string;
  locationText: string;
  navigationLabel: string;
  navLinks: FooterLink[];
  socialLabel: string;
  socialLinks: SocialLink[];
  tagline: string;
  copyright: string;
  bottomLinks: FooterLink[];
}

export const footerConfig: FooterConfig = {
  logoText: "JAMAL",
  contactLabel: "Get in touch",
  email: profile.email,
  locationText: "Chennai, India\nOpen to remote work",
  navigationLabel: "Navigation",
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Services", href: "#services" },
    { label: "FAQ", href: "#faq" },
  ],
  socialLabel: "Elsewhere",
  socialLinks: [
    { iconName: "Github", href: profile.github, label: "GitHub" },
    ...(profile.linkedin
      ? [{ iconName: "Linkedin", href: profile.linkedin, label: "LinkedIn" }]
      : []),
    { iconName: "Mail", href: `mailto:${profile.email}`, label: "Email" },
  ],
  tagline: "Web and mobile apps,\nshipped to production.",
  copyright: `© ${new Date().getFullYear()} Mohamed Jamal`,
  bottomLinks: [],
};
