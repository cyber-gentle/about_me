import type {
  AboutPillarItem,
  AboutStatItem,
  ContactLinkItem,
  ExperienceItem,
  GithubLanguageItem,
  GithubRepoItem,
  GithubStatItem,
  ProjectItem,
  SkillRow,
  TechItem,
  TestimonialItem,
} from '@/lib/content-types';

/* Defaults are shown when Supabase is not configured or a table is empty,
   so the site always renders complete content. */

export const DEFAULT_TECHS: TechItem[] = [
  { id: 't1', name: 'Go', short: 'Go', sort_order: 0 },
  { id: 't2', name: 'JavaScript', short: 'JS', sort_order: 1 },
  { id: 't3', name: 'TypeScript', short: 'TS', sort_order: 2 },
  { id: 't4', name: 'HTML', short: 'HTML', sort_order: 3 },
  { id: 't5', name: 'CSS', short: 'CSS', sort_order: 4 },
  { id: 't6', name: 'Git', short: 'Git', sort_order: 5 },
  { id: 't7', name: 'GitHub', short: 'GH', sort_order: 6 },
  { id: 't8', name: 'Docker', short: 'Dkr', sort_order: 7 },
  { id: 't9', name: 'Linux', short: 'Linux', sort_order: 8 },
  { id: 't10', name: 'MySQL', short: 'SQL', sort_order: 9 },
  { id: 't11', name: 'PostgreSQL', short: 'PG', sort_order: 10 },
  { id: 't12', name: 'REST API', short: 'API', sort_order: 11 },
  { id: 't13', name: 'JSON', short: 'JSON', sort_order: 12 },
  { id: 'python', name: 'Python', short: 'Python', sort_order: 14 },
  { id: 't14', name: 'VS Code', short: 'VS', sort_order: 13 },
];

export const DEFAULT_SKILLS: SkillRow[] = [
  { id: 's1', category: 'Backend', name: 'Go (Golang)', level: 95, sort_order: 0 },
  { id: 's2', category: 'Backend', name: 'REST APIs', level: 92, sort_order: 1 },
  { id: 's3', category: 'Backend', name: 'gRPC', level: 85, sort_order: 2 },
  { id: 's4', category: 'Backend', name: 'Microservices', level: 88, sort_order: 3 },
  { id: 's5', category: 'Frontend', name: 'React / Next.js', level: 84, sort_order: 4 },
  { id: 's6', category: 'Frontend', name: 'TypeScript', level: 86, sort_order: 5 },
  { id: 's7', category: 'Frontend', name: 'Tailwind CSS', level: 90, sort_order: 6 },
  { id: 's8', category: 'Frontend', name: 'Framer Motion', level: 78, sort_order: 7 },
  { id: 's9', category: 'Databases', name: 'PostgreSQL', level: 90, sort_order: 8 },
  { id: 's10', category: 'Databases', name: 'MySQL', level: 88, sort_order: 9 },
  { id: 's11', category: 'Databases', name: 'Redis', level: 82, sort_order: 10 },
  { id: 's12', category: 'Databases', name: 'MongoDB', level: 75, sort_order: 11 },
  { id: 's13', category: 'Cloud', name: 'Docker', level: 90, sort_order: 12 },
  { id: 's14', category: 'Cloud', name: 'Kubernetes', level: 78, sort_order: 13 },
  { id: 's15', category: 'Cloud', name: 'AWS', level: 82, sort_order: 14 },
  { id: 's16', category: 'Cloud', name: 'CI/CD', level: 85, sort_order: 15 },
  { id: 's17', category: 'Tools', name: 'Git / GitHub', level: 94, sort_order: 16 },
  { id: 's18', category: 'Tools', name: 'Linux', level: 88, sort_order: 17 },
  { id: 's19', category: 'Tools', name: 'VS Code', level: 92, sort_order: 18 },
  { id: 's20', category: 'Tools', name: 'Postman', level: 90, sort_order: 19 },
  { id: 's21', category: 'Languages', name: 'Go', level: 95, sort_order: 20 },
  { id: 's22', category: 'Languages', name: 'TypeScript', level: 86, sort_order: 21 },
  { id: 's23', category: 'Languages', name: 'JavaScript', level: 88, sort_order: 22 },
  { id: 's24', category: 'Languages', name: 'Python', level: 78, sort_order: 23 },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'spendly', title: 'Spendly',
    description: 'Track income and expenses, set monthly budgets and export transactions to CSV.',
    tech: ['Go', 'JavaScript', 'libSQL'], stars: 0, image: '',
    github_url: 'https://github.com/cyber-gentle/Budget-tracker',
    url: 'https://spendli.vercel.app', sort_order: 0,
  },
  {
    id: 'gen2', title: 'gen2',
    description: 'Reusable Go packages for arithmetic operations and string manipulation.',
    tech: ['Go'], stars: 0, image: '',
    github_url: 'https://github.com/cyber-gentle/gen2', url: '', sort_order: 1,
  },
];

export const DEFAULT_EXPERIENCE: ExperienceItem[] = [];
export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [];

export const DEFAULT_GITHUB_REPOS: GithubRepoItem[] = [];

export const DEFAULT_ABOUT_STATS: AboutStatItem[] = [
  { id: 'a1', label: 'Years Learning', value: 2, suffix: '+', sort_order: 0 },
  { id: 'a3', label: 'GitHub Contributions', value: 2300, suffix: '+', sort_order: 2 },
];

export const DEFAULT_ABOUT_PILLARS: AboutPillarItem[] = [
  {
    id: 'ap1',
    title: 'Bio',
    body: 'I build backend systems and web apps in Go and JavaScript through project-based training.',
    sort_order: 0,
  },
  {
    id: 'ap2',
    title: 'Passion',
    body: 'I am obsessed with performance, developer experience, and elegant architecture. Every millisecond matters, and so does every line of code I write.',
    sort_order: 1,
  },
  {
    id: 'ap3',
    title: 'Journey',
    body: 'Started with Go and now explore backend development through hands-on projects.',
    sort_order: 2,
  },
  {
    id: 'ap4',
    title: 'Current Focus',
    body: 'Learning through peer reviews and collaborative projects in the 01Edu curriculum.',
    sort_order: 3,
  },
];

export const DEFAULT_GITHUB_STATS: GithubStatItem[] = [
  { id: 'g1', label: 'Repositories', value: '64', sort_order: 0 },
  { id: 'g2', label: 'Total Stars', value: '1.2k', sort_order: 1 },
  { id: 'g3', label: 'Total Forks', value: '186', sort_order: 2 },
  { id: 'g4', label: 'Followers', value: '540', sort_order: 3 },
];

export const DEFAULT_GITHUB_LANGUAGES: GithubLanguageItem[] = [
  { id: 'gl1', name: 'Go', pct: 62, color: '#4F8BFF', sort_order: 0 },
  { id: 'gl2', name: 'TypeScript', pct: 18, color: '#8A5CFF', sort_order: 1 },
  { id: 'gl3', name: 'Python', pct: 9, color: '#7FE7FF', sort_order: 2 },
  { id: 'gl4', name: 'Other', pct: 11, color: '#888888', sort_order: 3 },
];

export const DEFAULT_CONTACT_LINKS: ContactLinkItem[] = [
  {
    id: 'c1',
    icon: 'mail',
    label: 'Email',
    value: 'info.abdavid@gmail.com',
    href: 'mailto:info.abdavid@gmail.com',
    sort_order: 0,
  },
  {
    id: 'c2',
    icon: 'github',
    label: 'GitHub',
    value: 'cyber-gentle',
    href: 'https://github.com/cyber-gentle',
    sort_order: 1,
  },
  {
    id: 'c3',
    icon: 'linkedin',
    label: 'LinkedIn',
    value: '/in/abraham-david-cyber-gentle',
    href: 'https://www.linkedin.com/in/abraham-david-cyber-gentle/',
    sort_order: 2,
  },
];

export const DEFAULT_SETTINGS = {
  location: 'Lagos State, Nigeria - Remote Worldwide',
};
