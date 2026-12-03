export type CaseStudy = {
  slug: string;
  role: string;
  year: string;
  duration: string;
  overview: string;
  challenge: string;
  solution: string;
  highlights: string[];
  results: { value: string; label: string }[];
};

export const caseStudies: Record<string, CaseStudy> = {
  Atlas: {
    slug: 'atlas',
    role: 'Design & Engineering',
    year: '2024',
    duration: '5 months',
    overview:
      'Atlas is a collaborative travel planner that gathers saved links, screenshots, and half-formed ideas into a single itinerary a group can edit together.',
    challenge:
      'Groups plan trips across chats, notes, and spreadsheets. Decisions get lost, and nobody can see what is confirmed, what is still open, and what comes next.',
    solution:
      "A map-first timeline where every idea becomes a card that can be dragged into a day. Live cursors, comment threads, and a clear 'up next' view keep everyone aligned without extra meetings.",
    highlights: [
      'Offline-first itineraries that sync when the connection returns',
      'Route-aware scheduling that warns about unrealistic travel times',
      'Shareable read-only links that look great on any phone',
    ],
    results: [
      { value: '38k', label: 'Trips planned' },
      { value: '4.8', label: 'App store rating' },
      { value: '-60%', label: 'Planning time reported' },
    ],
  },
  Relay: {
    slug: 'relay',
    role: 'Product Design & Frontend',
    year: '2023',
    duration: '7 months',
    overview:
      'Relay is a focused project workspace for small creative teams, built to keep momentum visible without adding noise.',
    challenge:
      'Existing tools are built for large organisations. Small studios ended up with dashboards full of fields nobody used and status meetings that existed only to read them aloud.',
    solution:
      'One calm view per project: what is moving, what is blocked, and what shipped this week. Progress is derived from real activity, so updating the board stops being a chore.',
    highlights: [
      'Keyboard-first navigation with a command palette',
      'Weekly digests generated from actual project activity',
      'A component library shared between product and marketing site',
    ],
    results: [
      { value: '120', label: 'Teams onboarded' },
      { value: '92%', label: 'Weekly active rate' },
      { value: '3x', label: 'Faster status updates' },
    ],
  },
  Tide: {
    slug: 'tide',
    role: 'Mobile Design & Development',
    year: '2022',
    duration: '4 months',
    overview:
      "Tide is a mindful habit companion that nudges gently, celebrates small wins, and adapts to the rhythm of a person's day.",
    challenge:
      'Habit apps lean on streaks and guilt. Users abandoned them the first time life got in the way, which is exactly when support mattered most.',
    solution:
      'A forgiving model built around tides instead of streaks. Good days and quiet days are both part of the pattern, and the interface reflects that with soft motion and kind language.',
    highlights: [
      'Adaptive reminders based on when you actually complete habits',
      'Reflection prompts that take under thirty seconds',
      'Fully accessible with dynamic type and reduced-motion support',
    ],
    results: [
      { value: '71%', label: '30-day retention' },
      { value: '52k', label: 'Downloads' },
      { value: '4.9', label: 'Average rating' },
    ],
  },
};
