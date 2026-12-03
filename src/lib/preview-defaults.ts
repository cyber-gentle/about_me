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
      url: '',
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
      url: '',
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
      url: '',
      sort_order: 2,
    },
  ],
  experience: [
    {
      id: 'pw-1',
      entry_type: 'work',
      period: '2022 – Present',
      role: 'Senior Product Engineer',
      company: 'Lumen Labs',
      description:
        'Leading the front-end platform for a design-led analytics product used by 40k people. Introduced a shared design system and cut load time in half.',
      tags: [],
      sort_order: 0,
    },
    {
      id: 'pw-2',
      entry_type: 'work',
      period: '2020 – 2022',
      role: 'Frontend Engineer',
      company: 'Northwind',
      description:
        'Built the customer dashboard and onboarding flows. Championed accessibility audits that took the product to WCAG AA.',
      tags: [],
      sort_order: 1,
    },
    {
      id: 'pw-3',
      entry_type: 'work',
      period: '2018 – 2020',
      role: 'Designer-Developer',
      company: 'Studio Parallel',
      description:
        'Designed and shipped websites and campaign experiences for cultural and non-profit clients.',
      tags: [],
      sort_order: 2,
    },
    {
      id: 'pw-4',
      entry_type: 'work',
      period: '2017',
      role: 'Engineering Intern',
      company: 'Hatch',
      description: 'Prototyped internal tools and learned how good teams ship.',
      tags: [],
      sort_order: 3,
    },
    {
      id: 'pe-1',
      entry_type: 'education',
      period: '2014 – 2018',
      company: 'University of Toronto',
      role: 'B.Sc. Computer Science',
      description:
        'Minor in Visual Studies. Graduated with distinction; led the student design society.',
      tags: [],
      sort_order: 4,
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
      sort_order: 5,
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
      sort_order: 6,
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
  githubRepos: [
    {
      id: 'pr-1',
      name: 'paperkit',
      description: 'Tiny design tokens toolkit for warm, editorial interfaces.',
      language: 'TypeScript',
      stars: 1200,
      forks: 84,
      sort_order: 0,
    },
    {
      id: 'pr-2',
      name: 'tidepool',
      description:
        'Accessible, animation-aware habit tracking primitives for React.',
      language: 'TypeScript',
      stars: 640,
      forks: 37,
      sort_order: 1,
    },
    {
      id: 'pr-3',
      name: 'atlas-routes',
      description: 'Route planning helpers with travel-time sanity checks.',
      language: 'JavaScript',
      stars: 315,
      forks: 22,
      sort_order: 2,
    },
  ],
  aboutStats: [
    { id: 'pas-1', value: 7, suffix: '+', label: 'Years of experience', sort_order: 0 },
    { id: 'pas-2', value: 42, suffix: '', label: 'Projects shipped', sort_order: 1 },
    { id: 'pas-3', value: 28, suffix: '', label: 'Happy clients', sort_order: 2 },
    { id: 'pas-4', value: 150, suffix: '+', label: 'Open-source PRs', sort_order: 3 },
  ],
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
      label: 'GitHub',
      value: 'cyber-gentle',
      href: 'https://github.com/cyber-gentle',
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
  settings: {
    location: 'Toronto, Canada',
    resumeUrl: '/maya-chen-resume.pdf',
    timezone: 'America/Toronto',
    deskStatus: 'Building design tooling',
  },
  writingPosts: [
    {
      id: 'post-1',
      cat: 'Design Systems',
      date: 'Mar 2025',
      read: '6 min',
      title: 'Tokens are a conversation, not a spec',
      text: 'How a shared vocabulary between design and code ended our handoff arguments.',
      body: `Design systems rarely break down over hex codes or border radii. They break down when two people mean different things by the same word.

Early on, our Figma library called a warm neutral Surface Secondary while CSS called it --gray-100. Every theme change turned into a translation exercise.

## Naming around intent

Instead of naming tokens after values, we sat together in one spreadsheet for an hour and named them after roles: paper, alt, ink, muted, line. When an element changes purpose, its token name makes the decision explicit.

> Good tokens eliminate half of code review because both sides are already looking at the same mental model.

## Keeping the surface area small

The temptation with tokens is to catalog every possible shade. We did the opposite: kept fewer than twenty core tokens and required a concrete UI need before adding a new one. Less vocabulary meant higher fluency across both teams.`,
    },
    {
      id: 'post-2',
      cat: 'Accessibility',
      date: 'Jan 2025',
      read: '8 min',
      title: 'Accessible by default: lessons from three audits',
      text: 'The patterns that kept showing up, and the small habits that fix them early.',
      body: `Across three independent accessibility audits last year, less than 15% of findings came from obscure ARIA rules. Almost every issue traced back to basics skipped under schedule pressure.

## Keyboard order tells the truth

Tab through your page without looking at the visual layout. Hidden drawers still receiving focus, modal triggers that lose your spot on Escape, and custom controls built from clickable divs accounted for nearly half our fixes.

> If a flow feels predictable with eyes closed and a keyboard, visually sighted users benefit from that clarity too.

## Contrast under real themes

Light-on-light badges, disabled states used on active labels, and dark-mode greens tested on only one monitor were recurring blind spots. Testing both light and dark tokens side by side during component reviews caught those issues before QA ever saw them.`,
    },
    {
      id: 'post-3',
      cat: 'Craft',
      date: 'Nov 2024',
      read: '5 min',
      title: 'Motion that respects people',
      text: 'Designing animation that delights without making anyone feel unwell.',
      body: `Good interface motion works like punctuation: it clarifies relationships without drawing attention to itself.

## Purpose over choreography

Whenever an element slides, scales, or fades, it should answer one question for the visitor: where did this come from, or where did it go? A drawer sliding from the right confirms context; gratuitous parallax across body copy only competes with reading.

## Designing two calm baselines

Supporting prefers-reduced-motion isn't merely deleting transitions in a media query. Opacity fades replace spatial travel, continuous marquees remain readable, and state changes stay crisp even at zero distance.`,
    },
  ],
  processSteps: [
    {
      title: 'Discover',
      text: 'We start with conversations: goals, users, constraints, and what success actually looks like.',
      out: 'Brief & success metrics',
    },
    {
      title: 'Design',
      text: 'Fast sketches turn into clickable prototypes that we test with real people before a line of code ships.',
      out: 'Prototype & design system',
    },
    {
      title: 'Build',
      text: 'Accessible, performant, well-tested code in weekly increments you can see and use.',
      out: 'Working product',
    },
    {
      title: 'Ship',
      text: 'Launch, measure, and refine. I stay close after release to turn feedback into improvements.',
      out: 'Launch & iteration plan',
    },
  ],
};
