// Site Configuration
// Mohamed Jamal - Frontend Developer Portfolio
const hero = "/hero.png";

export interface SiteConfig {
  language: string;
  siteTitle: string;
  siteDescription: string;
}

export const siteConfig: SiteConfig = {
  language: "en",
  siteTitle: "Mohamed Jamal | Frontend Developer",
  siteDescription:
    "Portfolio of Mohamed Jamal - Frontend Developer specializing in React and React Native. Building modern, responsive web applications with passion and dedication.",
};

// Hero Section
export interface HeroConfig {
  backgroundText: string;
  heroImage: string;
  heroImageAlt: string;
  // overlayText: string;
  brandName: string;
  navLinks: { label: string; href: string }[];
}

export const heroConfig: HeroConfig = {
  backgroundText: "MOHAMED JAMAL",
  heroImage: hero,
  heroImageAlt: "Mohamed Jamal - Frontend Developer",
  // overlayText: "Crafted with passion by Mohamed",
  brandName: "MJ",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "About", href: "#about" },
    { label: "Projects", href: "#projects" },
    { label: "Services", href: "#services" },
    { label: "Contact", href: "#contact" },
  ],
};

// Intro Grid Section
export interface PortfolioImage {
  src: string;
  alt: string;
}

export interface IntroGridConfig {
  titleLine1: string;
  titleLine2: string;
  description: string;
  portfolioImages: PortfolioImage[];
  accentText: string;
}

export const introGridConfig: IntroGridConfig = {
  titleLine1: "Building Digital",
  titleLine2: "Experiences",
  description:
    "I'm Mohamed Jamal, a passionate frontend developer with months of professional experience in React development. Currently expanding my skills into React Native to build cross-platform mobile applications. I love creating clean, modern, and user-friendly interfaces that make a difference.",
  portfolioImages: [
    { src: "/portfolio-1.jpg", alt: "React Dashboard Project" },
    { src: "/portfolio-2.jpg", alt: "E-commerce Interface" },
    { src: "/portfolio-3.jpg", alt: "Mobile App Design" },
    { src: "/portfolio-4.jpg", alt: "Landing Page Design" },
    { src: "/portfolio-5.jpg", alt: "Component Library" },
  ],
  accentText: "Selected Works - 2025",
};

// Featured Projects Section
export interface Project {
  id: number;
  title: string;
  category: string;
  year: string;
  image: string;
  description: string;
}

export interface FeaturedProjectsConfig {
  subtitle: string;
  titleRegular: string;
  titleItalic: string;
  viewAllText: string;
  viewAllHref: string;
  viewProjectText: string;
  projects: Project[];
}

export const featuredProjectsConfig: FeaturedProjectsConfig = {
  subtitle: "Featured Work",
  titleRegular: "My",
  titleItalic: "Projects",
  viewAllText: "View All Projects",
  viewAllHref: "#projects",
  viewProjectText: "View Project",
  projects: [
    {
      id: 1,
      title: "TaskFlow Dashboard",
      category: "React Web App",
      year: "2024",
      image: "/project-1.jpg",
      description:
        "A productivity dashboard built with React, featuring task management, calendar integration, and real-time notifications using Firebase.",
    },
    {
      id: 2,
      title: "ShopEase E-commerce",
      category: "Full Stack",
      year: "2024",
      image: "/project-2.jpg",
      description:
        "Modern e-commerce platform with React frontend, shopping cart functionality, and seamless checkout experience.",
    },
    {
      id: 3,
      title: "WeatherNow App",
      category: "React Native",
      year: "2025",
      image: "/project-3.jpg",
      description:
        "Cross-platform mobile weather application built with React Native, featuring location-based forecasts and beautiful UI.",
    },
  ],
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
  subtitle: "What I Offer",
  titleLine1: "Services I",
  titleLine2Italic: "Provide",
  description:
    "As a dedicated frontend developer, I offer a range of services to help bring your digital ideas to life. From responsive web applications to mobile apps, I'm committed to delivering quality work.",
  services: [
    {
      iconName: "Sparkles",
      title: "React Development",
      description:
        "Building modern, responsive web applications using React with clean code and best practices.",
    },
    {
      iconName: "Diamond",
      title: "UI/UX Implementation",
      description:
        "Transforming designs into pixel-perfect, interactive interfaces with attention to detail.",
    },
    {
      iconName: "Users",
      title: "React Native Apps",
      description:
        "Developing cross-platform mobile applications that work seamlessly on iOS and Android.",
    },
    {
      iconName: "Camera",
      title: "Component Libraries",
      description:
        "Creating reusable, well-documented component systems for scalable applications.",
    },
  ],
};

// Why Choose Me Section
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
  subtitle: "Why Work With Me",
  titleRegular: "My",
  titleItalic: "Journey",
  statsLabel: "By The Numbers",
  stats: [
    { value: 8, suffix: "+", label: "Months Experience" },
    { value: 5, suffix: "+", label: "Projects Completed" },
    { value: 100, suffix: "%", label: "Dedication" },
    { value: 24, suffix: "/7", label: "Learning Mode" },
  ],
  featureCards: [
    {
      image: "/feature-1.jpg",
      imageAlt: "Code Quality",
      title: "Clean Code",
      description:
        "I write maintainable, well-structured code following industry best practices and standards.",
    },
    {
      image: "/feature-2.jpg",
      imageAlt: "Continuous Learning",
      title: "Always Learning",
      description:
        "Constantly expanding my skills through courses, documentation, and hands-on practice.",
    },
  ],
  wideImage: "/wide-feature.jpg",
  wideImageAlt: "Development workspace",
  wideTitle: "Passion Meets Code",
  wideDescription:
    "Every project is an opportunity to learn, grow, and create something meaningful. I'm excited to bring fresh ideas and dedicated effort to every challenge.",
};

// Testimonials Section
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
  subtitle: "What People Say",
  titleRegular: "Kind",
  titleItalic: "Words",
  testimonials: [
    {
      id: 1,
      name: "Ahmed Hassan",
      role: "Senior Developer",
      image: "/testimonial-1.jpg",
      quote:
        "Mohamed shows incredible dedication and eagerness to learn. His React skills have grown tremendously in just a few months. He's a valuable team player.",
    },
    {
      id: 2,
      name: "Sarah Mitchell",
      role: "Project Manager",
      image: "/testimonial-2.jpg",
      quote:
        "Working with Mohamed has been a pleasure. He brings fresh perspectives and delivers quality work on time. His enthusiasm is contagious!",
    },
    {
      id: 3,
      name: "Karim El-Sayed",
      role: "Tech Lead",
      image: "/testimonial-3.jpg",
      quote:
        "Despite being new to the field, Mohamed's commitment to writing clean code and his problem-solving abilities are impressive. Great potential!",
    },
  ],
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
  subtitle: "Common Questions",
  titleRegular: "Frequently",
  titleItalic: "Asked",
  ctaText: "Still have questions?",
  ctaButtonText: "Get in Touch",
  ctaHref: "#contact",
  faqs: [
    {
      id: "1",
      question: "What technologies do you work with?",
      answer:
        "I primarily work with React for web development and I'm currently learning React Native for mobile apps. My stack includes JavaScript, TypeScript, HTML5, CSS3, Tailwind CSS, and various React libraries and tools.",
    },
    {
      id: "2",
      question: "How much experience do you have?",
      answer:
        "I have 4 months of professional experience as a frontend developer. While I'm relatively new to the industry, I bring fresh enthusiasm, modern knowledge, and a strong commitment to continuous learning.",
    },
    {
      id: "3",
      question: "Are you available for freelance work?",
      answer:
        "Yes! I'm open to freelance opportunities, internships, and collaborative projects. I'm eager to take on new challenges and expand my portfolio while delivering quality work.",
    },
    {
      id: "4",
      question: "What kind of projects interest you?",
      answer:
        "I'm interested in web applications, mobile apps, and any project that allows me to grow as a developer. I particularly enjoy building user interfaces and learning new technologies.",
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
  logoText: "REACT DEV",
  contactLabel: "Get in Touch",
  email: "mjamal2603@gmail.com",
  locationText: "Available Worldwide\nRemote Friendly",
  navigationLabel: "Navigation",
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Projects", href: "#projects" },
    { label: "Services", href: "#services" },
    { label: "FAQ", href: "#faq" },
  ],
  socialLabel: "Follow Along",
  socialLinks: [
    { iconName: "Linkedin", href: "https://linkedin.com", label: "LinkedIn" },
    { iconName: "Twitter", href: "https://twitter.com", label: "Twitter" },
    {
      iconName: "Instagram",
      href: "https://instagram.com",
      label: "Instagram",
    },
    {
      iconName: "Mail",
      href: "mailto:mjamal2603@gmail.com",
      label: "Email",
    },
  ],
  tagline: "Building the web,\none component at a time.",
  copyright: "© 2026 Mohamed Jamal. All rights reserved.",
  bottomLinks: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
  ],
};
