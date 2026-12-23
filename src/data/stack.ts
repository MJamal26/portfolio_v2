/**
 * The technologies shown in the About section: the tech marquee and the
 * three-tier stack diagram. Icons are self-hosted copies of Devicon v2.17.0
 * (MIT) in `public/tech/`, so nothing depends on a CDN at runtime.
 */

export type TechId =
  | 'react'
  | 'react-native'
  | 'typescript'
  | 'javascript'
  | 'flutter'
  | 'dart'
  | 'python'
  | 'fastapi'
  | 'nodejs'
  | 'graphql'
  | 'mongodb'
  | 'tailwindcss'
  | 'digitalocean'
  | 'git';

export interface Tech {
  id: TechId;
  name: string;
  icon: string;
}

const icon = (file: string) => `/tech/${file}.svg`;

export const tech: Record<TechId, Tech> = {
  react: { id: 'react', name: 'React', icon: icon('react') },
  // React Native uses the React mark.
  'react-native': { id: 'react-native', name: 'React Native', icon: icon('react') },
  typescript: { id: 'typescript', name: 'TypeScript', icon: icon('typescript') },
  javascript: { id: 'javascript', name: 'JavaScript', icon: icon('javascript') },
  flutter: { id: 'flutter', name: 'Flutter', icon: icon('flutter') },
  dart: { id: 'dart', name: 'Dart', icon: icon('dart') },
  python: { id: 'python', name: 'Python', icon: icon('python') },
  fastapi: { id: 'fastapi', name: 'FastAPI', icon: icon('fastapi') },
  nodejs: { id: 'nodejs', name: 'Node.js', icon: icon('nodejs') },
  graphql: { id: 'graphql', name: 'GraphQL', icon: icon('graphql') },
  mongodb: { id: 'mongodb', name: 'MongoDB', icon: icon('mongodb') },
  tailwindcss: { id: 'tailwindcss', name: 'Tailwind CSS', icon: icon('tailwindcss') },
  digitalocean: { id: 'digitalocean', name: 'DigitalOcean', icon: icon('digitalocean') },
  git: { id: 'git', name: 'Git', icon: icon('git') },
};

/** Marquee order: client side first, then backend, data and tooling. */
export const marqueeTech: TechId[] = [
  'react',
  'react-native',
  'typescript',
  'flutter',
  'dart',
  'javascript',
  'tailwindcss',
  'python',
  'fastapi',
  'nodejs',
  'graphql',
  'mongodb',
  'digitalocean',
  'git',
];

export interface StackTier {
  id: string;
  label: string;
  items: TechId[];
}

/** Clients ⇄ APIs ⇄ Data & cloud. */
export const stackTiers: StackTier[] = [
  { id: 'clients', label: 'Clients', items: ['react', 'react-native', 'flutter'] },
  { id: 'apis', label: 'APIs', items: ['nodejs', 'graphql', 'fastapi'] },
  { id: 'data', label: 'Data & cloud', items: ['mongodb', 'digitalocean'] },
];

/** Which client talks to which API, and which API runs on what. */
export const stackLinks: [TechId, TechId][] = [
  ['react', 'nodejs'],
  ['react', 'graphql'],
  ['react-native', 'graphql'],
  ['flutter', 'fastapi'],
  ['nodejs', 'mongodb'],
  ['graphql', 'mongodb'],
  ['fastapi', 'mongodb'],
  ['nodejs', 'digitalocean'],
  ['fastapi', 'digitalocean'],
];
