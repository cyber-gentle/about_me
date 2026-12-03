import type { SiteContent } from '@/lib/content';

/**
 * Local test preview data matching the reference Figma Make template.
 * Used ONLY when Supabase env vars are not configured (!supabaseConfigured),
 * so production/configured deployments still strictly reflect database tables.
 */
export const PREVIEW_CONTENT: SiteContent = {
  techs: [
    { id: 'pt-1', name: 'TypeScript', short: 'TS', icon: 'typescript', sort_order: 0 },
    { id: 'pt-2', name: 'JavaScript', short: 'JS', icon: 'javascript', sort_order: 1 },
    { id: 'pt-3', name: 'React', short: 'React', icon: 'react', sort_order: 2 },
    { id: 'pt-4', name: 'Next.js', short: 'Next', icon: 'nextdotjs', sort_order: 3 },
    { id: 'pt-5', name: 'Tailwind CSS', short: 'TW', icon: 'tailwindcss', sort_order: 4 },
    { id: 'pt-6', name: 'Framer Motion', short: 'Framer', icon: 'framer', sort_order: 5 },
    { id: 'pt-7', name: 'Three.js', short: 'Three', icon: 'threedotjs', sort_order: 6 },
    { id: 'pt-8', name: 'Vite', short: 'Vite', icon: 'vite', sort_order: 7 },
    { id: 'pt-9', name: 'HTML5', short: 'HTML', icon: 'html5', sort_order: 8 },
    { id: 'pt-10', name: 'CSS', short: 'CSS', icon: 'css', sort_order: 9 },
    { id: 'pt-11', name: 'Node.js', short: 'Node', icon: 'nodedotjs', sort_order: 10 },
    { id: 'pt-12', name: 'PostgreSQL', short: 'PG', icon: 'postgresql', sort_order: 11 },
    { id: 'pt-13', name: 'GraphQL', short: 'GQL', icon: 'graphql', sort_order: 12 },
    { id: 'pt-14', name: 'Redis', short: 'Redis', icon: 'redis', sort_order: 13 },
    { id: 'pt-15', name: 'Supabase', short: 'Supa', icon: 'supabase', sort_order: 14 },
    { id: 'pt-16', name: 'Python', short: 'Py', icon: 'python', sort_order: 15 },
    { id: 'pt-17', name: 'Docker', short: 'Dkr', icon: 'docker', sort_order: 16 },
    { id: 'pt-18', name: 'Git', short: 'Git', icon: 'git', sort_order: 17 },
    { id: 'pt-19', name: 'Figma', short: 'Figma', icon: 'figma', sort_order: 18 },
    { id: 'pt-20', name: 'Storybook', short: 'SB', icon: 'storybook', sort_order: 19 },
    { id: 'pt-21', name: 'Vercel', short: 'Vercel', icon: 'vercel', sort_order: 20 },
  ],
  skills: [
    { id: 'ps-1', category: 'Core', name: 'JavaScript / TypeScript', level: 95, sort_order: 0 },
    { id: 'ps-2', category: 'Core', name: 'React / Next.js', level: 92, sort_order: 1 },
    { id: 'ps-3', category: 'Core', name: 'Node.js', level: 88, sort_order: 2 },
    { id: 'ps-4', category: 'Design', name: 'Design systems', level: 90, sort_order: 3 },
    { id: 'ps-5', category: 'Design', name: 'Accessible UI', level: 90, sort_order: 4 },
    { id: 'ps-6', category: 'Craft', name: 'Creative development', level: 86, sort_order: 5 },
  ],
  projects: [
    {
      id: 'pp-1',
      title: 'Atlas',
      description:
        'A collaborative travel planner that turns scattered ideas into beautifully organized, shareable itineraries.',
      tech: ['React', 'TypeScript', 'Mapbox'],
      stars: 0,
      image: 'preview:atlas',
      url: '#contact',
      sort_order: 0,
    },
    {
      id: 'pp-2',
      title: 'Relay',
      description:
        'A focused project workspace for small creative teams, designed to keep momentum visible without adding noise.',
      tech: ['Next.js', 'Postgres', 'Framer Motion'],
      stars: 0,
      image: 'preview:relay',
      url: '#contact',
      sort_order: 1,
    },
    {
      id: 'pp-3',
      title: 'Tide',
      description:
        'A mindful focus timer with ambient soundscapes, gentle analytics, and an interface that stays out of the way.',
      tech: ['React Native', 'Expo', 'Supabase'],
      stars: 0,
      image: 'preview:tide',
      url: '#contact',
      sort_order: 2,
    },
  ],
  experience: [
    {
      id: 'pe-1',
      entry_type: 'education',
      period: '2014 – 2018',
      company: 'University of Toronto',
      role: 'B.Sc. Computer Science',
      description:
        'Minor in Visual Studies. Graduated with distinction; led the student design society.',
      tags: [],
      sort_order: 0,
    },
    {
      id: 'pe-2',
      entry_type: 'education',
      period: '2019',
      company: 'Recurse Center',
      role: 'Self-directed residency',
      description:
        'Twelve weeks of pair programming, graphics experiments, and open-source contributions.',
      tags: [],
      sort_order: 1,
    },
    {
      id: 'pe-3',
      entry_type: 'education',
      period: '2021',
      company: 'Interaction Design Foundation',
      role: 'Certificate in Accessible Design',
      description:
        'Inclusive patterns, assistive technology testing, and WCAG practice.',
      tags: [],
      sort_order: 2,
    },
  ],
  testimonials: [
    {
      id: 'pq-1',
      quote:
        'Maya turned a vague idea into a product our customers actually love. She is rare: a designer who ships and a developer who sweats the details.',
      name: 'Priya Nair',
      role: 'Head of Product, Atlas',
      approved: true,
      sort_order: 0,
    },
    {
      id: 'pq-2',
      quote:
        'Working with her felt effortless. Clear communication, thoughtful decisions, and an interface that passed accessibility review on the first try.',
      name: 'Daniel Okafor',
      role: 'CTO, Relay',
      approved: true,
      sort_order: 1,
    },
    {
      id: 'pq-3',
      quote:
        'She raised the bar for our whole team. Our design system is calmer, faster, and far easier to build with because of her.',
      name: 'Sofia Lindqvist',
      role: 'Design Lead, Tide',
      approved: true,
      sort_order: 2,
    },
  ],
  githubRepos: null,
  aboutStats: null,
  aboutPillars: null,
  githubStats: null,
  githubLanguages: null,
  contactLinks: [
    {
      id: 'pc-1',
      icon: 'mail',
      label: 'Email Maya',
      value: 'hello@mayachen.dev',
      href: 'mailto:hello@mayachen.dev',
      sort_order: 0,
    },
    {
      id: 'pc-2',
      icon: 'github',
      label: 'Maya on GitHub',
      value: 'github.com',
      href: 'https://github.com',
      sort_order: 1,
    },
    {
      id: 'pc-3',
      icon: 'linkedin',
      label: 'Maya on LinkedIn',
      value: '/in/mayachen',
      href: 'https://linkedin.com/in/mayachen',
      sort_order: 2,
    },
  ],
  settings: null,
};
