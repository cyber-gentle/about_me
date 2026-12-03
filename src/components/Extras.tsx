import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Icon } from '@/components/Icon';
import { useContent } from '@/components/providers/content-provider';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { ThemeMode } from '@/lib/use-portfolio-effects';
import type {
  AboutStatItem,
  ContactLinkItem,
  ExperienceItem,
  GithubRepoItem,
  ProcessStepItem,
  WritingPostItem,
} from '@/lib/content-types';

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Go: '#00ADD8',
  Python: '#3572A5',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#563d7c',
};

export const DEFAULT_PROCESS_STEPS: ProcessStepItem[] = [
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
];

/* ---------- Page-load transition ---------- */
export function LoadScreen() {
  const [phase, setPhase] = useState<'in' | 'out' | 'gone'>(() =>
    typeof window !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'gone'
      : 'in'
  );

  useEffect(() => {
    if (phase === 'gone') return;
    const a = window.setTimeout(() => setPhase('out'), 1100);
    const b = window.setTimeout(() => setPhase('gone'), 1900);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      className={phase === 'out' ? 'load-screen out' : 'load-screen'}
      aria-hidden="true"
    >
      <div className="load-mark">
        MC<span>.</span>
      </div>
      <div className="load-bar" />
    </div>
  );
}

/* ---------- Scroll progress + back to top + theme toggle ---------- */
export function FloatingUI({
  theme,
  resolvedTheme,
  blueprint = false,
  onToggleTheme,
  onToggleBlueprint,
}: {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  blueprint?: boolean;
  onToggleTheme: () => void;
  onToggleBlueprint?: () => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const tipTimer = useRef<number | null>(null);
  const [showTop, setShowTop] = useState(false);
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      setShowTop(scrollY > 700);
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      if (tipTimer.current) clearTimeout(tipTimer.current);
    };
  }, []);

  const tipText =
    theme === 'system'
      ? `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`
      : theme === 'dark'
        ? 'Dark'
        : 'Light';

  const iconName =
    theme === 'system' ? 'monitor' : theme === 'dark' ? 'moon' : 'sun';

  return (
    <>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-bar" ref={bar} />
      </div>
      <div className="floating-ui">
        <button
          className={showTop ? 'float-btn visible' : 'float-btn'}
          type="button"
          aria-label="Back to top"
          tabIndex={showTop ? 0 : -1}
          onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <Icon name="up" size={18} />
        </button>
        {blueprint && onToggleBlueprint && (
          <button
            className="float-btn visible blueprint-active-btn"
            type="button"
            aria-label="Turn off Blueprint grid"
            title="Blueprint grid is ON — click to turn off"
            onClick={onToggleBlueprint}
          >
            <Icon name="grid" size={17} />
            <span className="float-tip" aria-hidden="true">
              Blueprint · ON
            </span>
          </button>
        )}
        <button
          className={showTip ? 'float-btn visible tip-open' : 'float-btn visible'}
          type="button"
          aria-label={`Theme: ${tipText}. Click to switch theme mode.`}
          title={`Theme: ${tipText}`}
          onClick={() => {
            onToggleTheme();
            setShowTip(true);
            if (tipTimer.current) clearTimeout(tipTimer.current);
            tipTimer.current = window.setTimeout(() => setShowTip(false), 1500);
          }}
        >
          <Icon name={iconName} size={18} />
          <span className="float-tip" aria-hidden="true">
            {tipText}
          </span>
        </button>
      </div>
    </>
  );
}

/* ---------- Cursor ---------- */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      matchMedia('(pointer: fine)').matches &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (!enabled || !ring.current) return;
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    const el = ring.current;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add('on');
      const t = e.target as Element | null;
      el.classList.toggle(
        'active',
        !!t?.closest('a, button, input, textarea, label, [data-cursor]')
      );
    };
    const leave = () => el.classList.remove('on');
    const tick = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      el.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(tick);
    };
    tick();
    addEventListener('pointermove', move);
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className="cursor" ref={ring} aria-hidden="true">
      <span />
    </div>
  );
}

/* ---------- Stats ---------- */
function Count({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(() =>
    typeof window !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
      ? to
      : 0
  );

  useEffect(() => {
    if (!ref.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (t: number) => {
        const p = Math.min((t - start) / 1200, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [to]);

  return (
    <span ref={ref}>
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatsStrip({ stats }: { stats: AboutStatItem[] }) {
  if (stats.length === 0) return null;
  return (
    <section className="stats section-pad" aria-label="Highlights">
      {stats.map((s) => (
        <div key={s.id}>
          <strong>
            <Count to={s.value} suffix={s.suffix} />
          </strong>
          <span>{s.label}</span>
        </div>
      ))}
    </section>
  );
}

/* ---------- Process ---------- */
export function Process({
  n,
  steps,
  surface = 'surface-paper',
}: {
  n: string;
  steps: ProcessStepItem[];
  surface?: string;
}) {
  const list = steps.length > 0 ? steps : DEFAULT_PROCESS_STEPS;
  return (
    <section className={`process section-pad ${surface}`} id="process">
      <div className="section-label">
        <span>{n}</span>
        How I work
      </div>
      <h2>
        A simple process, <em>done carefully</em>.
      </h2>
      <ol className="process-grid">
        {list.map((s, i) => (
          <li key={`${s.title}-${i}`} data-reveal style={{ '--i': i } as CSSProperties}>
            <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <span className="step-out">{s.out}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Experience ---------- */
export function Experience({
  n,
  jobs,
  surface = 'surface-alt',
}: {
  n: string;
  jobs: ExperienceItem[];
  surface?: string;
}) {
  if (jobs.length === 0) return null;
  return (
    <section className={`experience section-pad ${surface}`} id="experience">
      <div className="section-label">
        <span>{n}</span>
        Experience
      </div>
      <h2>
        Where I&apos;ve <em>worked</em>.
      </h2>
      <ol className="timeline">
        {jobs.map((j) => (
          <li key={j.id}>
            <span className="tl-years">{j.period}</span>
            <div>
              <h3>{j.role}</h3>
              {j.company && <p className="tl-co">{j.company}</p>}
              <p>{j.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Open source ---------- */
function formatStars(stars: number) {
  if (stars >= 1000) {
    return `${(stars / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(stars);
}

type HeatmapCell = {
  level: 0 | 1 | 2 | 3 | 4;
  date: string;
  count: number;
};

const DAY_FMT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

type HeatmapData = { total: number; weeks: HeatmapCell[][] };

type LiveGithubRepo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
  updated_at: string;
};

function parseGithubUsername(link?: ContactLinkItem): string | null {
  if (!link) return null;
  const hrefMatch = link.href.match(/github\.com\/([^/?#]+)/i);
  if (hrefMatch?.[1]) return hrefMatch[1];
  const val = link.value?.replace(/^@/, '').trim();
  if (val && !val.includes(' ') && !val.includes('/')) return val;
  return null;
}

export function OpenSource({
  n,
  repos,
  githubLink,
  surface = 'surface-alt',
}: {
  n: string;
  repos: GithubRepoItem[];
  githubLink?: ContactLinkItem;
  surface?: string;
}) {
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null);
  const [liveRepos, setLiveRepos] = useState<Record<string, LiveGithubRepo>>(
    {}
  );
  const [previewRepoId, setPreviewRepoId] = useState<string | null>(null);
  const [copiedClone, setCopiedClone] = useState(false);
  const [realHeatmap, setRealHeatmap] = useState<HeatmapData | null>(null);

  const ghUsername = useMemo(() => parseGithubUsername(githubLink), [githubLink]);

  useEffect(() => {
    if (!ghUsername || ghUsername.toLowerCase() === 'mayachen') return;
    const ctrl = new AbortController();
    fetch(
      `https://api.github.com/users/${encodeURIComponent(ghUsername)}/repos?sort=updated&per_page=20`,
      { signal: ctrl.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveGithubRepo[] | null) => {
        if (!Array.isArray(data)) return;
        const map: Record<string, LiveGithubRepo> = {};
        data.forEach((repo) => {
          if (repo.name) map[repo.name.toLowerCase()] = repo;
        });
        setLiveRepos(map);
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [ghUsername]);

  // Fallback pattern used until live data arrives (or if the fetch fails)
  const fallbackWeeks = useMemo<HeatmapCell[][]>(() => {
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const totalDays = 52 * 7;
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - (totalDays - 1));

    return Array.from({ length: 52 }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const dayDate = new Date(start);
        dayDate.setDate(start.getDate() + w * 7 + d);
        const busy = 0.45 + 0.25 * Math.sin(w / 5);
        let level: 0 | 1 | 2 | 3 | 4 = 0;
        if (d === 0 || d === 6) {
          level =
            rand() < busy * 0.3
              ? ((1 + Math.floor(rand() * 2)) as 1 | 2)
              : 0;
        } else {
          const r = rand();
          level =
            r > busy
              ? 0
              : r > busy * 0.6
                ? 1
                : r > busy * 0.3
                  ? 2
                  : r > busy * 0.1
                    ? 3
                    : 4;
        }
        return {
          level,
          date: DAY_FMT.format(dayDate),
          count: level * 2,
        };
      })
    );
  }, []);

  // Real contribution calendar, served by the github-contributions
  // Supabase Edge Function (the GitHub token stays server-side).
  useEffect(() => {
    if (!supabaseConfigured) return;
    let cancelled = false;
    supabase.functions
      .invoke('github-contributions')
      .then(({ data, error }) => {
        if (cancelled || error || !Array.isArray(data?.weeks)) return;
        const weeks = (data.weeks as {
          days: { date: string; count: number; level: number }[];
        }[])
          .map((week) =>
            week.days.map((day) => ({
              level: Math.min(
                4,
                Math.max(0, Math.round(day.level))
              ) as HeatmapCell['level'],
              date: DAY_FMT.format(new Date(`${day.date}T00:00:00`)),
              count: day.count,
            }))
          )
          .filter((week) => week.length > 0);
        if (weeks.length === 0) return;
        setRealHeatmap({
          total: typeof data.total === 'number' ? data.total : 0,
          weeks,
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (repos.length === 0) return null;

  const weeks = realHeatmap?.weeks ?? fallbackWeeks;
  const total =
    realHeatmap?.total ?? weeks.flat().reduce((a, cell) => a + cell.count, 0);
  const ghHref = githubLink?.href || 'https://github.com/cyber-gentle';
  const ghBase = ghHref.replace(/\/+$/, '');
  const ghHandle = githubLink?.value
    ? githubLink.value.startsWith('@')
      ? githubLink.value
      : `@${githubLink.value.replace(/^\/+/, '')}`
    : '@cyber-gentle';

  const previewTarget = repos.find((r) => r.id === previewRepoId) ?? null;
  const previewLive = previewTarget
    ? liveRepos[previewTarget.name.toLowerCase()]
    : undefined;
  const previewUrl = previewTarget
    ? previewLive?.html_url ||
      `${ghBase}/${encodeURIComponent(previewTarget.name)}`
    : '';
  const previewClone = previewUrl ? `git clone ${previewUrl}.git` : '';

  return (
    <section className={`oss section-pad ${surface}`} id="open-source">
      <div className="section-label">
        <span>{n}</span>
        Open source
      </div>
      <h2>
        Building <em>in public</em>.
      </h2>
      <div className="gh-card">
        <div className="gh-head">
          <span>
            <strong>{total.toLocaleString()}</strong> contributions in the last
            year
          </span>
          <a href={ghHref} target="_blank" rel="noopener noreferrer">
            <Icon name="github" size={16} /> {ghHandle}
          </a>
        </div>
        <div className="gh-scroll">
          <div
            className="gh-grid"
            role="group"
            aria-label="Contribution activity over the last year"
          >
            {weeks.map((week, w) => (
              <div key={w}>
                {week.map((cell, d) => (
                  <button
                    key={d}
                    type="button"
                    className={`gh-cell lvl-${cell.level}`}
                    aria-label={`${cell.count} contributions on ${cell.date}`}
                    title={`${cell.count} contributions · ${cell.date}`}
                    onMouseEnter={() => setHoveredCell(cell)}
                    onFocus={() => setHoveredCell(cell)}
                    onClick={() => setHoveredCell(cell)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="gh-legend">
          <span className="gh-readout" aria-live="polite">
            {hoveredCell
              ? `${hoveredCell.count} contribution${hoveredCell.count === 1 ? '' : 's'} · ${hoveredCell.date}`
              : 'Hover or tap a day to inspect activity'}
          </span>
          <div className="gh-scale" aria-hidden="true">
            Less
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className={`lvl-${l}`} />
            ))}
            More
          </div>
        </div>
      </div>

      {previewTarget && (
        <div className="repo-preview-panel">
          <div className="repo-preview-head">
            <div>
              <span className="repo-preview-kicker">
                {previewLive ? 'Live from GitHub' : 'Repository preview'}
              </span>
              <h3>{previewTarget.name}</h3>
            </div>
            <button
              type="button"
              className="repo-preview-close"
              onClick={() => setPreviewRepoId(null)}
              aria-label="Close repository preview"
            >
              <Icon name="x" size={15} />
              Close
            </button>
          </div>
          <p className="repo-preview-desc">
            {previewLive?.description || previewTarget.description}
          </p>
          <div className="repo-clone-row">
            <code>{previewClone}</code>
            <button
              type="button"
              className="repo-copy-btn"
              onClick={() => {
                navigator.clipboard?.writeText(previewClone).catch(() => undefined);
                setCopiedClone(true);
                window.setTimeout(() => setCopiedClone(false), 1600);
              }}
            >
              <Icon name={copiedClone ? 'check' : 'copy'} size={14} />
              {copiedClone ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="repo-preview-foot">
            <div className="repo-stats-inline">
              <span>
                <i
                  style={{
                    background:
                      LANG_COLORS[
                        previewLive?.language || previewTarget.language
                      ] || '#4e7458',
                  }}
                />
                {previewLive?.language || previewTarget.language}
              </span>
              <span>
                <Icon name="star" size={14} />{' '}
                {formatStars(previewLive?.stargazers_count ?? previewTarget.stars)}
              </span>
              <span>
                <Icon name="fork" size={14} />{' '}
                {previewLive?.forks_count ?? previewTarget.forks}
              </span>
              {previewLive?.updated_at && (
                <span>
                  Updated{' '}
                  {new Date(previewLive.updated_at).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>
            <a
              className="repo-open-link"
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open on GitHub <Icon name="external" size={14} />
            </a>
          </div>
        </div>
      )}

      <div className="repo-grid">
        {repos.map((r) => {
          const live = liveRepos[r.name.toLowerCase()];
          const repoHref =
            live?.html_url || `${ghBase}/${encodeURIComponent(r.name)}`;
          const lang = live?.language || r.language;
          const stars = live?.stargazers_count ?? r.stars;
          const forks = live?.forks_count ?? r.forks;
          const isOpen = previewRepoId === r.id;

          return (
            <article
              key={r.id}
              className={isOpen ? 'repo is-selected' : 'repo'}
            >
              <div className="repo-card-top">
                <h3>
                  <a
                    href={repoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="repo-title-link"
                  >
                    <Icon name="github" size={16} /> {r.name}
                  </a>
                </h3>
                <button
                  type="button"
                  className="repo-preview-btn"
                  aria-expanded={isOpen}
                  onClick={() => {
                    setCopiedClone(false);
                    setPreviewRepoId((cur) => (cur === r.id ? null : r.id));
                  }}
                >
                  {isOpen ? 'Hide' : 'Preview'}
                </button>
              </div>
              <p>{live?.description || r.description}</p>
              <div className="repo-meta-row">
                <span>
                  <i
                    style={{
                      background: LANG_COLORS[lang] || '#4e7458',
                    }}
                  />{' '}
                  {lang}
                </span>
                <span>
                  <Icon name="star" size={14} /> {formatStars(stars)}
                </span>
                <span>
                  <Icon name="fork" size={14} /> {forks}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Writing ---------- */
export function Writing({
  n,
  posts,
  surface = 'surface-paper',
  onReadArticle,
}: {
  n: string;
  posts: WritingPostItem[];
  surface?: string;
  onReadArticle?: (post: WritingPostItem) => void;
}) {
  if (posts.length === 0) return null;
  return (
    <section className={`writing section-pad ${surface}`} id="writing">
      <div className="section-label">
        <span>{n}</span>
        Writing
      </div>
      <h2>
        Notes from <em>the desk</em>.
      </h2>
      <div className="post-grid">
        {posts.map((p) => {
          const url = p.url?.trim() || '';
          const hasUrl = Boolean(url && !url.startsWith('#'));
          const inner = (
            <>
              <div className="post-meta">
                <span>{p.cat}</span>
                <span>
                  {p.date} · {p.read}
                </span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              {(hasUrl || onReadArticle) && (
                <span className="post-link">
                  Read article <Icon name="arrow" size={16} />
                </span>
              )}
            </>
          );

          if (hasUrl) {
            return (
              <a
                key={p.id}
                className="post"
                href={url}
                target={url.startsWith('http') ? '_blank' : undefined}
                rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
                data-reveal
              >
                {inner}
              </a>
            );
          }

          if (onReadArticle) {
            return (
              <button
                key={p.id}
                type="button"
                className="post post-button"
                onClick={() => onReadArticle(p)}
                data-reveal
              >
                {inner}
              </button>
            );
          }

          return (
            <article key={p.id} className="post" data-reveal>
              {inner}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
export function SiteFooter({
  hasProjects,
  hasTechs,
  hasWork,
  hasWriting,
  resumeUrl,
  onNavigateSection,
}: {
  hasProjects: boolean;
  hasTechs: boolean;
  hasWork: boolean;
  hasWriting: boolean;
  resumeUrl: string;
  onNavigateSection: (sectionId: string) => void;
}) {
  const { contactLinks } = useContent();

  const iconFor = (icon: string) => {
    if (icon === 'github' || icon === 'linkedin' || icon === 'twitter') {
      return icon;
    }
    return 'mail' as const;
  };

  const handleNav = (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigateSection(sectionId);
    }
  };

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <a
            className="brand footer-brand"
            href="/"
            aria-label="Back to top"
            onClick={(e) => handleNav(e, 'top')}
          >
            MC<span>.</span>
          </a>
          <p className="footer-blurb">
            Designing and building thoughtful digital experiences from Toronto.
          </p>
        </div>
        <nav aria-label="Footer">
          <h4>Explore</h4>
          <a href="/" onClick={(e) => handleNav(e, 'about')}>
            About
          </a>
          {hasProjects && (
            <a href="/" onClick={(e) => handleNav(e, 'work')}>
              Work
            </a>
          )}
          {hasTechs && (
            <a href="/" onClick={(e) => handleNav(e, 'stack')}>
              Stack
            </a>
          )}
          {hasWork && (
            <a href="/" onClick={(e) => handleNav(e, 'experience')}>
              Experience
            </a>
          )}
          {hasWriting && (
            <a href="/" onClick={(e) => handleNav(e, 'writing')}>
              Writing
            </a>
          )}
          <a href="/" onClick={(e) => handleNav(e, 'contact')}>
            Contact
          </a>
        </nav>
        <div>
          <h4>Connect</h4>
          {contactLinks.length > 0 && (
            <div className="footer-social">
              {contactLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  aria-label={link.label}
                  target={link.href.startsWith('http') ? '_blank' : undefined}
                  rel={
                    link.href.startsWith('http')
                      ? 'noopener noreferrer'
                      : undefined
                  }
                >
                  <Icon name={iconFor(link.icon)} size={18} />
                </a>
              ))}
            </div>
          )}
          <a className="footer-resume" href={resumeUrl} download>
            <Icon name="download" size={16} /> Download resume
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Maya Chen. All rights reserved.</p>
        <p>
          Built with React, Vite &amp; Tailwind CSS. Set in DM Sans and
          Instrument Serif.
        </p>
      </div>
    </footer>
  );
}
