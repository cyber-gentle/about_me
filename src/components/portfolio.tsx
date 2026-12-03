import {
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Icon, type IconName } from '@/components/Icon';
import { ArticleDrawer } from '@/components/ArticleDrawer';
import { CaseVisualCompare } from '@/components/CaseVisualCompare';
import { CommandPalette } from '@/components/CommandPalette';
import { HeroPlayground } from '@/components/HeroPlayground';
import {
  Cursor,
  Experience,
  FloatingUI,
  LoadScreen,
  OpenSource,
  Process,
  SiteFooter,
  StatsStrip,
  Writing,
} from '@/components/Extras';
import { caseStudies } from '@/caseStudies';
import { useContent } from '@/components/providers/content-provider';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { resolveTechIcon } from '@/lib/tech-icons';
import { useReveal, useTheme } from '@/lib/use-portfolio-effects';
import type {
  ProjectItem,
  TechItem,
  WritingPostItem,
} from '@/lib/content-types';

function TechBadgeIcon({ tech }: { tech: TechItem }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolved = resolveTechIcon(tech);

  if (resolved?.kind === 'svg') {
    return (
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path d={resolved.path} fill="currentColor" />
      </svg>
    );
  }

  if (resolved?.kind === 'url' && !imgFailed) {
    return (
      <img
        src={resolved.url}
        alt=""
        width={28}
        height={28}
        onError={() => setImgFailed(true)}
        className="h-7 w-7 object-contain"
      />
    );
  }

  return (
    <span className="marquee-letter" aria-hidden="true">
      {tech.name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function fillMarqueeRow(items: TechItem[]): TechItem[] {
  if (items.length === 0) return [];
  const out: TechItem[] = [];
  while (out.length < 8) {
    out.push(...items);
  }
  return out;
}

function formatDeskTime(now: Date): string {
  try {
    // No timeZone option → formats in the visitor's device timezone
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(now);
  } catch {
    return '';
  }
}

const SOCIAL_ICON: Record<string, IconName> = {
  mail: 'mail',
  github: 'github',
  linkedin: 'linkedin',
  twitter: 'twitter',
};

function renderProjectVisual(image: string) {
  if (image === 'preview:atlas') {
    return (
      <div className="atlas-ui" aria-hidden="true">
        <div className="atlas-map">
          <span className="map-line line-one" />
          <span className="map-line line-two" />
          <span className="map-dot dot-one" />
          <span className="map-dot dot-two" />
          <span className="map-dot dot-three" />
        </div>
        <div className="atlas-card">
          <span className="visual-kicker">UP NEXT</span>
          <strong>Fushimi Inari</strong>
          <span>Kyoto · 9:30 AM</span>
        </div>
      </div>
    );
  }
  if (image === 'preview:relay') {
    return (
      <div className="relay-ui" aria-hidden="true">
        <div className="relay-sidebar">
          <span className="relay-logo">R</span>
          <span />
          <span />
          <span />
        </div>
        <div className="relay-content">
          <div className="relay-topline">
            <span>Weekly pulse</span>
            <i />
          </div>
          <div className="relay-stats">
            <strong>82%</strong>
            <span>Projects on track</span>
          </div>
          <div className="relay-chart">
            {[38, 52, 44, 68, 58, 79, 88].map((height, idx) => (
              <i key={idx} style={{ height: `${height}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (image === 'preview:tide') {
    return (
      <div className="tide-ui" aria-hidden="true">
        <div className="tide-phone">
          <span className="tide-notch" />
          <div className="tide-screen">
            <span className="visual-kicker">DEEP FOCUS</span>
            <strong>24:18</strong>
            <div className="tide-button">Pause</div>
          </div>
        </div>
        <span className="tide-orbit orbit-one" />
        <span className="tide-orbit orbit-two" />
      </div>
    );
  }
  return null;
}

function ProjectVisualBox({
  project,
  index,
}: {
  project: ProjectItem;
  index: number;
}) {
  const num = String(index + 1).padStart(2, '0');
  return (
    renderProjectVisual(project.image) ??
    (project.image ? (
      <div className="project-photo-frame">
        <img src={project.image} alt={project.title} />
      </div>
    ) : (
      <div
        className={`project-fallback-card ${index % 2 ? 'alt' : ''}`}
        aria-hidden="true"
      >
        <span className="visual-kicker">PROJECT {num}</span>
        <span className="project-fallback-title">{project.title}</span>
        <span className="visual-kicker">
          {project.tech.slice(0, 3).join(' · ') || 'CASE STUDY'}
        </span>
      </div>
    ))
  );
}

function isPlainLeftClick(e: MouseEvent<HTMLAnchorElement>) {
  return !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0;
}

function scrollToSection(sectionId: string, instant = false) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior = instant || reduced ? 'auto' : 'smooth';
  if (!sectionId || sectionId === 'top') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  document.getElementById(sectionId)?.scrollIntoView({ behavior });
}

function ProjectCard({
  project,
  index,
  variant,
  onOpenCase,
}: {
  project: ProjectItem;
  index: number;
  variant: 'stacked' | 'grid';
  onOpenCase: (slug: string) => void;
}) {
  const num = String(index + 1).padStart(2, '0');
  const isStacked = variant === 'stacked';
  const study = caseStudies[project.title];
  const hasInternalCase = Boolean(!project.url && study);
  const caseHref = hasInternalCase && study ? `/work/${study.slug}` : project.url;
  const isExternal = Boolean(caseHref && caseHref.startsWith('http'));

  return (
    <article
      className={isStacked ? 'project' : 'extra-project-card'}
      style={isStacked ? ({ '--stack': index } as CSSProperties) : undefined}
    >
      <div
        className={`${
          isStacked ? 'project-visual' : 'extra-project-visual'
        } tone-${index % 3}`}
      >
        <ProjectVisualBox project={project} index={index} />
      </div>
      <div className="project-info">
        <span className="project-number">{num}</span>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        {project.tech.length > 0 && (
          <div className="project-tags">
            {project.tech.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}
        {(caseHref || project.github_url) && (
          <div className="project-links">
            {caseHref && (
              <a
                href={caseHref}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                aria-label={`View ${project.title} case study`}
                onClick={(e) => {
                  if (hasInternalCase && study && isPlainLeftClick(e)) {
                    e.preventDefault();
                    onOpenCase(study.slug);
                  }
                }}
              >
                View case study <Icon name="external" size={18} />
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.title} source on GitHub`}
              >
                GitHub <Icon name="external" size={18} />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function parseWorkSlug(pathname: string) {
  const m = pathname.match(/^\/work\/([\w-]+)\/?$/);
  return m ? m[1] : null;
}

const CASE_CHAPTERS = [
  { id: 'overview', num: '01', label: 'Overview' },
  { id: 'challenge', num: '02', label: 'Challenge' },
  { id: 'solution', num: '03', label: 'Solution' },
  { id: 'highlights', num: '04', label: 'Highlights' },
  { id: 'results', num: '05', label: 'Results' },
] as const;

type CaseChapterId = (typeof CASE_CHAPTERS)[number]['id'];

function ProjectPage({
  slug,
  projects,
  onNavigateSection,
  onOpenCase,
}: {
  slug: string;
  projects: ProjectItem[];
  onNavigateSection: (sectionId: string) => void;
  onOpenCase: (slug: string) => void;
}) {
  const index = projects.findIndex((p) => caseStudies[p.title]?.slug === slug);
  const project = projects[index];
  if (!project) {
    return (
      <section className="case section-pad">
        <h1>Project not found</h1>
        <a
          className="text-link"
          href="/"
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onNavigateSection('work');
            }
          }}
        >
          Back to work
        </a>
      </section>
    );
  }

  return (
    <ProjectCaseStudy
      project={project}
      index={index}
      projects={projects}
      onNavigateSection={onNavigateSection}
      onOpenCase={onOpenCase}
    />
  );
}

function ProjectCaseStudy({
  project,
  index,
  projects,
  onNavigateSection,
  onOpenCase,
}: {
  project: ProjectItem;
  index: number;
  projects: ProjectItem[];
  onNavigateSection: (sectionId: string) => void;
  onOpenCase: (slug: string) => void;
}) {
  const [activeChapter, setActiveChapter] =
    useState<CaseChapterId>('overview');

  useEffect(() => {
    const sections = CASE_CHAPTERS.map((ch) =>
      document.getElementById(`case-${ch.id}`)
    ).filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (!visible) return;
        const chapter = visible.target.getAttribute(
          'data-chapter'
        ) as CaseChapterId | null;
        if (chapter) setActiveChapter(chapter);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.01 }
    );

    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [project.id]);

  const study = caseStudies[project.title];
  const studyProjects = projects.filter((p) => Boolean(caseStudies[p.title]));
  const studyPos = studyProjects.findIndex((p) => p.id === project.id);
  const next =
    studyProjects[(studyPos + 1) % Math.max(studyProjects.length, 1)] ?? project;
  const nextStudy = caseStudies[next.title];
  const num = String(index + 1).padStart(2, '0');

  const jumpChapter = (chapterId: CaseChapterId) => {
    setActiveChapter(chapterId);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`case-${chapterId}`)?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <article className="case section-pad">
      <a
        className="back-link"
        href="/"
        onClick={(e) => {
          if (isPlainLeftClick(e)) {
            e.preventDefault();
            onNavigateSection('work');
          }
        }}
      >
        <span className="flip">
          <Icon name="arrow" size={16} />
        </span>{' '}
        All work
      </a>
      <div className="case-head">
        <span className="project-number">{num}</span>
        <h1>{project.title}</h1>
        <p className="case-lead">{project.description}</p>
        <dl className="case-meta">
          <div>
            <dt>Role</dt>
            <dd>{study.role}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{study.year}</dd>
          </div>
          <div>
            <dt>Timeline</dt>
            <dd>{study.duration}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{project.tech.join(', ')}</dd>
          </div>
        </dl>
      </div>

      <CaseVisualCompare toneIndex={index % 3}>
        <ProjectVisualBox project={project} index={index} />
      </CaseVisualCompare>

      <div className="case-shell">
        <aside className="case-rail" aria-label="Case study chapters">
          <p className="case-rail-title">Chapters</p>
          <nav>
            {CASE_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={activeChapter === ch.id ? 'active' : undefined}
                onClick={() => jumpChapter(ch.id)}
              >
                <span>{ch.num}</span>
                {ch.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="case-content">
          <div className="case-body">
            <div
              className="case-section"
              id="case-overview"
              data-chapter="overview"
            >
              <h2>Overview</h2>
              <p>{study.overview}</p>
            </div>
            <div
              className="case-section"
              id="case-challenge"
              data-chapter="challenge"
            >
              <h2>The challenge</h2>
              <p>{study.challenge}</p>
            </div>
            <div
              className="case-section"
              id="case-solution"
              data-chapter="solution"
            >
              <h2>The solution</h2>
              <p>{study.solution}</p>
            </div>
            <div
              className="case-section"
              id="case-highlights"
              data-chapter="highlights"
            >
              <h2>Highlights</h2>
              <ul>
                {study.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="case-results"
            id="case-results"
            data-chapter="results"
          >
            {study.results.map((r) => (
              <div key={r.label}>
                <strong>{r.value}</strong>
                <span>{r.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {nextStudy && (
        <a
          className="case-next"
          href={`/work/${nextStudy.slug}`}
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onOpenCase(nextStudy.slug);
            }
          }}
        >
          <span>Next project</span>
          <strong>{next.title}</strong>
          <Icon name="arrow" size={28} />
        </a>
      )}
    </article>
  );
}

export function Portfolio({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: (path: string) => void;
}) {
  const {
    techs,
    skills,
    projects,
    experience,
    testimonials,
    githubRepos,
    aboutStats,
    aboutPillars,
    contactLinks,
    settings,
    writingPosts,
    processSteps,
    ready,
  } = useContent();

  const [menuOpen, setMenuOpen] = useState(false);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [blueprint, setBlueprint] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activePost, setActivePost] = useState<WritingPostItem | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [theme, toggleTheme, resolvedTheme] = useTheme();
  const slug = useMemo(() => parseWorkSlug(pathname), [pathname]);
  const pendingSectionRef = useRef<string | null>(null);
  const prevSlugRef = useRef<string | null>(slug);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (e.key === '/' && !paletteOpen && !activePost) {
        const el = e.target as HTMLElement | null;
        const tag = el?.tagName;
        if (
          tag !== 'INPUT' &&
          tag !== 'TEXTAREA' &&
          tag !== 'SELECT' &&
          !el?.isContentEditable
        ) {
          e.preventDefault();
          setPaletteOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen, activePost]);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState<
    'idle' | 'sending' | 'sent' | 'error'
  >('idle');
  const [contactFeedback, setContactFeedback] = useState('');

  // Testimonial submission form state
  const [testimonyOpen, setTestimonyOpen] = useState(false);
  const [testimonyForm, setTestimonyForm] = useState({
    name: '',
    role: '',
    quote: '',
  });
  const [testimonyStatus, setTestimonyStatus] = useState<
    'idle' | 'sending' | 'sent' | 'error'
  >('idle');
  const [testimonyError, setTestimonyError] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash) return;
    const workMatch = hash.match(/^#\/work\/([\w-]+)/);
    if (workMatch) {
      const nextPath = `/work/${workMatch[1]}`;
      window.history.replaceState(null, '', nextPath);
      onNavigate(nextPath);
      return;
    }
    const targetId = hash.slice(1);
    if (targetId) {
      pendingSectionRef.current = targetId;
      window.history.replaceState(null, '', window.location.pathname || '/');
    }
  }, [onNavigate]);

  useEffect(() => {
    const prevSlug = prevSlugRef.current;
    prevSlugRef.current = slug;

    if (slug && prevSlug !== slug) {
      window.scrollTo(0, 0);
      return;
    }

    if (!slug && pendingSectionRef.current && ready) {
      const target = pendingSectionRef.current;
      pendingSectionRef.current = null;
      const timer = window.setTimeout(() => {
        scrollToSection(target, prevSlug === slug);
      }, 0);
      return () => clearTimeout(timer);
    }

    if (prevSlug && !slug) {
      window.scrollTo(0, 0);
    }
  }, [slug, ready]);

  const goToSection = useCallback(
    (sectionId: string) => {
      setMenuOpen(false);
      if (slug || pathname !== '/') {
        pendingSectionRef.current = sectionId;
        onNavigate('/');
        return;
      }
      scrollToSection(sectionId);
    },
    [slug, pathname, onNavigate]
  );

  const openCaseStudy = useCallback(
    (targetSlug: string) => {
      setMenuOpen(false);
      onNavigate(`/work/${targetSlug}`);
    },
    [onNavigate]
  );

  const handleSectionLink = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      goToSection(sectionId);
    }
  };

  const workJobs = useMemo(
    () => experience.filter((item) => item.entry_type === 'work'),
    [experience]
  );
  const eduItems = useMemo(
    () => experience.filter((item) => item.entry_type === 'education'),
    [experience]
  );

  const hasProjects = projects.length > 0;
  const featuredProjects = projects.slice(0, 5);
  const extraProjects = projects.slice(5);
  const hasMoreProjects = extraProjects.length > 0;
  const hasWork = workJobs.length > 0;
  const hasTechs = techs.length > 0;
  const hasRepos = githubRepos.length > 0;
  const hasEducation = eduItems.length > 0;
  const hasWriting = writingPosts.length > 0;

  useReveal(`${ready}-${slug ?? 'home'}-${projects.length}-${experience.length}-${writingPosts.length}`);

  const stackRows = useMemo(() => {
    if (techs.length === 0) return [];
    if (techs.length <= 3) return [fillMarqueeRow(techs)];
    const mid = Math.ceil(techs.length / 2);
    return [
      fillMarqueeRow(techs.slice(0, mid)),
      fillMarqueeRow(techs.slice(mid)),
    ];
  }, [techs]);

  const deskTime = formatDeskTime(now);
  const deskStatus = settings.deskStatus?.trim() || '';
  const githubLink = contactLinks.find((l) => l.icon === 'github');
  const mailLink = contactLinks.find(
    (l) => l.icon === 'mail' || l.href.startsWith('mailto:')
  );
  const contactEmail =
    mailLink?.value ||
    mailLink?.href.replace(/^mailto:/i, '') ||
    'hello@mayachen.dev';
  const resumeUrl = settings.resumeUrl?.trim() || '/maya-chen-resume.pdf';

  // Sequential 01..0N labels + alternating paper/alt surfaces across visible sections
  let sectionCounter = 0;
  const emptySlot = { num: '', surface: 'surface-paper' };
  const nextSlot = () => {
    const idx = sectionCounter++;
    return {
      num: String(idx + 1).padStart(2, '0'),
      surface: idx % 2 === 0 ? 'surface-alt' : 'surface-paper',
    };
  };
  const aboutSlot = nextSlot();
  const workSlot = hasProjects ? nextSlot() : emptySlot;
  const stackSlot = hasTechs ? nextSlot() : emptySlot;
  const processSlot = nextSlot();
  const experienceSlot = hasWork ? nextSlot() : emptySlot;
  const educationSlot = hasEducation ? nextSlot() : emptySlot;
  const ossSlot = hasRepos ? nextSlot() : emptySlot;
  const writingSlot = hasWriting ? nextSlot() : emptySlot;
  const testimonialsSlot = nextSlot();
  const contactNum = nextSlot().num;

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = contactForm.name.trim();
    const email = contactForm.email.trim();
    const message = contactForm.message.trim();
    if (!name || !email || !message) return;

    if (!supabaseConfigured) {
      setContactStatus('error');
      setContactFeedback('Contact submissions are unavailable right now.');
      return;
    }

    setContactStatus('sending');
    setContactFeedback('');
    try {
      const { error } = await supabase
        .from('messages')
        .insert({ name, email, message });
      if (error) throw error;
      setContactStatus('sent');
      setContactFeedback(
        'Thanks — your note is ready for the next conversation.'
      );
      setContactForm({ name: '', email: '', message: '' });
      window.setTimeout(() => setContactStatus('idle'), 5000);
    } catch {
      setContactStatus('error');
      setContactFeedback('Could not send right now. Please try again shortly.');
    }
  };

  const handleTestimonySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = testimonyForm.name.trim();
    const role = testimonyForm.role.trim();
    const quote = testimonyForm.quote.trim();
    if (!name || !quote) return;

    if (!supabaseConfigured) {
      setTestimonyStatus('error');
      setTestimonyError('Submissions are currently unavailable.');
      return;
    }

    setTestimonyStatus('sending');
    setTestimonyError('');
    try {
      const { error } = await supabase.from('testimonials').insert({
        name,
        role,
        quote,
        approved: false,
      });
      if (error) throw error;
      setTestimonyStatus('sent');
      setTestimonyForm({ name: '', role: '', quote: '' });
    } catch {
      setTestimonyStatus('error');
      setTestimonyError('Could not submit right now. Please try again later.');
    }
  };

  return (
    <div
      className="site-shell"
      data-blueprint={blueprint ? 'true' : undefined}
    >
      {blueprint && (
        <div className="blueprint-grid" aria-hidden="true">
          <div className="blueprint-rails" />
        </div>
      )}
      <LoadScreen />
      <Cursor />
      <FloatingUI
        theme={theme}
        resolvedTheme={resolvedTheme}
        blueprint={blueprint}
        onToggleTheme={toggleTheme}
        onToggleBlueprint={() => setBlueprint((b) => !b)}
      />

      <header className="site-header">
        <a
          className="brand"
          href="/"
          aria-label="Maya Chen, home"
          onClick={(e) => handleSectionLink(e, 'top')}
        >
          MC<span>.</span>
        </a>
        <nav
          className={menuOpen ? 'nav-links open' : 'nav-links'}
          aria-label="Main navigation"
        >
          <a href="/" onClick={(e) => handleSectionLink(e, 'about')}>
            About
          </a>
          {hasProjects && (
            <a href="/" onClick={(e) => handleSectionLink(e, 'work')}>
              Work
            </a>
          )}
          {hasTechs && (
            <a href="/" onClick={(e) => handleSectionLink(e, 'stack')}>
              Stack
            </a>
          )}
          {hasWork && (
            <a href="/" onClick={(e) => handleSectionLink(e, 'experience')}>
              Experience
            </a>
          )}
          {hasWriting && (
            <a href="/" onClick={(e) => handleSectionLink(e, 'writing')}>
              Writing
            </a>
          )}
          <a href="/" onClick={(e) => handleSectionLink(e, 'contact')}>
            Contact
          </a>
          <button
            type="button"
            className="cmd-trigger"
            aria-label="Open command palette (⌘K)"
            onClick={() => {
              setMenuOpen(false);
              setPaletteOpen(true);
            }}
          >
            <Icon name="search" size={13} />
            <kbd>⌘K</kbd>
          </button>
          <a
            className="nav-resume"
            href="/"
            onClick={(e) => handleSectionLink(e, 'contact')}
          >
            Let&apos;s talk <Icon name="arrow" size={16} />
          </a>
        </nav>
        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <Icon name={menuOpen ? 'x' : 'menu'} />
        </button>
      </header>

      <main>
        {slug ? (
          <ProjectPage
            key={slug}
            slug={slug}
            projects={projects}
            onNavigateSection={goToSection}
            onOpenCase={openCaseStudy}
          />
        ) : (
          <>
            <section className="hero section-pad" id="top">
              <div className="hero-copy">
                <div className="availability">
                  <span className="status-dot" />
                  <span>Available for work</span>
                  {(deskTime || deskStatus) && (
                    <>
                      <span className="availability-sep" aria-hidden="true" />
                      <span className="availability-meta">
                        {deskTime}
                        {deskTime && deskStatus ? ' · ' : ''}
                        {deskStatus}
                      </span>
                    </>
                  )}
                </div>
                <h1>
                  I design and build <em>thoughtful</em> digital experiences.
                </h1>
                <p className="hero-intro">
                  I&apos;m Maya, a creative developer based in Toronto. I turn
                  complex ideas into useful, memorable products.
                </p>
                <div className="hero-actions">
                  <a
                    className="button button-primary"
                    href="/"
                    onClick={(e) =>
                      handleSectionLink(e, hasProjects ? 'work' : 'contact')
                    }
                  >
                    {hasProjects ? 'Explore my work' : 'Get in touch'}{' '}
                    <Icon name="arrow" />
                  </a>
                  <a
                    className="text-link resume-link"
                    href={resumeUrl}
                    download
                  >
                    <Icon name="download" size={16} /> Download resume
                  </a>
                </div>
              </div>

              <HeroPlayground
                blueprint={blueprint}
                onToggleBlueprint={() => setBlueprint((b) => !b)}
                onOpenPalette={() => setPaletteOpen(true)}
              />
            </section>

            <StatsStrip stats={aboutStats} />

            <section
              className={`about section-pad ${aboutSlot.surface}`}
              id="about"
            >
              <div className="section-label">
                <span>{aboutSlot.num}</span>
                About me
              </div>
              <div className="about-grid">
                <h2>
                  Equal parts <em>designer</em> and developer.
                </h2>
                <div className="about-copy">
                  {aboutPillars.length > 0 ? (
                    aboutPillars.map((pillar, index) => (
                      <p
                        key={pillar.id}
                        className={index === 0 ? 'lead' : undefined}
                      >
                        {pillar.body}
                      </p>
                    ))
                  ) : (
                    <>
                      <p className="lead">
                        I care about the space where design, technology, and
                        human behavior overlap.
                      </p>
                      <p>
                        For the past 7 years, I&apos;ve helped startups and
                        product teams ship digital experiences that feel simple,
                        perform beautifully, and make a real difference.
                        I&apos;m happiest moving between Figma and code, shaping
                        both the idea and the details.
                      </p>
                      <p>
                        When I&apos;m not at my desk, you&apos;ll find me
                        collecting print magazines, cycling around the city, or
                        trying to perfect homemade noodles.
                      </p>
                    </>
                  )}
                </div>
              </div>
              {skills.length > 0 && (
                <div className="skill-row">
                  {skills.map((skill) => (
                    <span key={skill.id}>{skill.name}</span>
                  ))}
                </div>
              )}
            </section>

            {hasProjects && (
              <section
                className={`work section-pad ${workSlot.surface}`}
                id="work"
              >
                <div className="work-heading">
                  <div>
                    <div className="section-label">
                      <span>{workSlot.num}</span>
                      Selected work
                    </div>
                    <h2>Projects with purpose.</h2>
                  </div>
                  <p>
                    A selection of products I&apos;ve designed and built, from
                    first sketch to final commit.
                  </p>
                </div>
                <div className="project-list">
                  {featuredProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                      variant="stacked"
                      onOpenCase={openCaseStudy}
                    />
                  ))}
                </div>
                {hasMoreProjects && showAllProjects && (
                  <div className="extra-projects">
                    {extraProjects.map((project, offset) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        index={offset + 5}
                        variant="grid"
                        onOpenCase={openCaseStudy}
                      />
                    ))}
                  </div>
                )}
                {hasMoreProjects && (
                  <div className="work-more">
                    <p className="work-more-note">
                      Showing{' '}
                      {showAllProjects
                        ? projects.length
                        : featuredProjects.length}{' '}
                      of {projects.length} projects
                    </p>
                    <button
                      type="button"
                      className="button button-primary"
                      aria-expanded={showAllProjects}
                      onClick={() => setShowAllProjects((v) => !v)}
                    >
                      {showAllProjects
                        ? 'Show fewer projects'
                        : `See other projects (${extraProjects.length})`}
                      <Icon name="arrow" size={16} />
                    </button>
                  </div>
                )}
              </section>
            )}

            {hasTechs && (
              <section
                className={`stack section-pad ${stackSlot.surface}`}
                id="stack"
              >
                <div className="section-label">
                  <span>{stackSlot.num}</span>
                  Tech stack
                </div>
                <h2>
                  Tools I <em>reach for</em>.
                </h2>
                <div className="marquee-wrap">
                  {stackRows.map((row, r) => (
                    <div
                      className={r % 2 ? 'marquee reverse' : 'marquee'}
                      key={r}
                      aria-hidden={r > 0 ? true : undefined}
                    >
                      {[0, 1].map((copy) => (
                        <ul
                          className="marquee-track"
                          key={copy}
                          aria-hidden={copy ? true : undefined}
                        >
                          {row.map((tech, idx) => {
                            const resolved = resolveTechIcon(tech);
                            const brandColor =
                              resolved?.kind === 'svg'
                                ? `#${resolved.hex}`
                                : 'var(--green-dark)';
                            return (
                              <li
                                key={`${tech.id}-${idx}`}
                                style={
                                  { '--brand': brandColor } as CSSProperties
                                }
                              >
                                <TechBadgeIcon tech={tech} />
                                <span>{tech.name}</span>
                              </li>
                            );
                          })}
                        </ul>
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <Process
              n={processSlot.num}
              steps={processSteps}
              surface={processSlot.surface}
            />

            <Experience
              n={experienceSlot.num}
              jobs={workJobs}
              surface={experienceSlot.surface}
            />

            {hasEducation && (
              <section
                className={`education section-pad ${educationSlot.surface}`}
                id="education"
              >
                <div className="section-label">
                  <span>{educationSlot.num}</span>
                  Education
                </div>
                <h2>
                  Always <em>learning</em>.
                </h2>
                <ol className="edu-list">
                  {eduItems.map((item) => (
                    <li key={item.id}>
                      <span className="edu-years">{item.period}</span>
                      <div>
                        <h3>{item.company || item.role}</h3>
                        {item.company && (
                          <p className="edu-degree">{item.role}</p>
                        )}
                      </div>
                      <p className="edu-note">{item.description}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <OpenSource
              n={ossSlot.num}
              repos={githubRepos}
              githubLink={githubLink}
              surface={ossSlot.surface}
            />

            <Writing
              n={writingSlot.num}
              posts={writingPosts}
              surface={writingSlot.surface}
              onReadArticle={setActivePost}
            />

            <section
              className={`testimonials section-pad ${testimonialsSlot.surface}`}
              id="testimonials"
              aria-labelledby="testimonials-title"
            >
              <div className="section-label">
                <span>{testimonialsSlot.num}</span>
                Kind words
              </div>
              <h2 id="testimonials-title">
                What people <em>say</em>.
              </h2>

              {testimonials.length > 0 && (
                <div className="quote-grid">
                  {testimonials.map((t) => (
                    <figure key={t.id}>
                      <blockquote>{t.quote}</blockquote>
                      <figcaption>
                        <span className="avatar" aria-hidden="true">
                          {initialsOf(t.name)}
                        </span>
                        <span>
                          <strong>{t.name}</strong>
                          {t.role}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}

              <div className="quote-cta">
                <p>Worked with me?</p>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => {
                    setTestimonyOpen((open) => !open);
                    setTestimonyStatus('idle');
                    setTestimonyError('');
                  }}
                >
                  Leave a testimony
                  <Icon name="arrow" size={16} />
                </button>
              </div>

              {testimonyOpen && (
                <div className="testimony-panel">
                  <div className="testimony-panel-head">
                    <div>
                      <h3>Leave a testimony</h3>
                      <p className="testimony-panel-sub">
                        Submitted testimonials are reviewed before appearing on
                        the site.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTestimonyOpen(false)}
                      aria-label="Close testimonial form"
                      className="text-link"
                    >
                      Close
                    </button>
                  </div>

                  {testimonyStatus === 'sent' ? (
                    <div className="testimony-status">
                      Thank you for sharing! Your testimonial has been submitted
                      and will appear once approved.
                    </div>
                  ) : (
                    <form
                      className="testimony-form"
                      onSubmit={handleTestimonySubmit}
                    >
                      <div className="testimony-fields">
                        <label>
                          Your name *
                          <input
                            type="text"
                            required
                            maxLength={100}
                            placeholder="Jane Doe"
                            value={testimonyForm.name}
                            onChange={(e) =>
                              setTestimonyForm((f) => ({
                                ...f,
                                name: e.target.value,
                              }))
                            }
                          />
                        </label>
                        <label>
                          Role &amp; company
                          <input
                            type="text"
                            maxLength={120}
                            placeholder="Senior Engineer, Acme Corp"
                            value={testimonyForm.role}
                            onChange={(e) =>
                              setTestimonyForm((f) => ({
                                ...f,
                                role: e.target.value,
                              }))
                            }
                          />
                        </label>
                      </div>
                      <label>
                        Your testimonial *
                        <textarea
                          required
                          rows={4}
                          maxLength={800}
                          placeholder="Share what it was like working together..."
                          value={testimonyForm.quote}
                          onChange={(e) =>
                            setTestimonyForm((f) => ({
                              ...f,
                              quote: e.target.value,
                            }))
                          }
                        />
                      </label>
                      {testimonyStatus === 'error' && testimonyError && (
                        <div className="testimony-error">{testimonyError}</div>
                      )}
                      <div className="testimony-form-actions">
                        <button
                          type="button"
                          className="button button-ghost-dark"
                          onClick={() => setTestimonyOpen(false)}
                          disabled={testimonyStatus === 'sending'}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="button button-primary"
                          disabled={testimonyStatus === 'sending'}
                        >
                          {testimonyStatus === 'sending'
                            ? 'Submitting...'
                            : 'Submit testimony'}
                          <Icon name="arrow" size={16} />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </section>

            <section className="contact section-pad" id="contact">
              <div className="contact-intro">
                <div className="section-label light">
                  <span>{contactNum}</span>
                  Get in touch
                </div>
                <h2>
                  Have a good idea? <em>Let&apos;s make it real.</em>
                </h2>
                <p>
                  I&apos;m always interested in thoughtful products, ambitious
                  teams, and problems worth solving.
                </p>
                {(settings.location || deskTime || deskStatus) && (
                  <p className="contact-location">
                    {settings.location}
                    {(settings.location && (deskTime || deskStatus)) ? ' · ' : ''}
                    {deskTime}
                    {deskTime && deskStatus ? ' · ' : ''}
                    {deskStatus}
                  </p>
                )}
                {contactLinks.length > 0 && (
                  <div className="social-links">
                    {contactLinks.map((link) => {
                      const iconName = SOCIAL_ICON[link.icon] ?? 'mail';
                      return (
                        <a
                          key={link.id}
                          href={link.href}
                          aria-label={link.label}
                          target={
                            link.href.startsWith('http') ? '_blank' : undefined
                          }
                          rel={
                            link.href.startsWith('http')
                              ? 'noopener noreferrer'
                              : undefined
                          }
                        >
                          <Icon name={iconName} />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              <form className="contact-form" onSubmit={handleContactSubmit}>
                <label>
                  Your name
                  <input
                    name="name"
                    type="text"
                    placeholder="Jane Smith"
                    required
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    placeholder="jane@company.com"
                    required
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, email: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Tell me about your project
                  <textarea
                    name="message"
                    placeholder="A little about what you're building, your timeline, and how I can help..."
                    rows={5}
                    required
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm((f) => ({
                        ...f,
                        message: e.target.value,
                      }))
                    }
                  />
                </label>
                <button
                  className="button button-light"
                  type="submit"
                  disabled={contactStatus === 'sending'}
                >
                  {contactStatus === 'sending' ? 'Sending...' : 'Send message'}{' '}
                  <Icon name="arrow" />
                </button>
                <p
                  className={`form-note ${
                    contactStatus === 'sent' || contactStatus === 'error'
                      ? 'visible'
                      : ''
                  } ${contactStatus === 'error' ? 'error' : ''}`}
                  aria-live="polite"
                >
                  {contactFeedback}
                </p>
              </form>
            </section>
          </>
        )}
      </main>

      <SiteFooter
        hasProjects={hasProjects}
        hasTechs={hasTechs}
        hasWork={hasWork}
        hasWriting={hasWriting}
        resumeUrl={resumeUrl}
        onNavigateSection={goToSection}
      />

      <ArticleDrawer
        post={activePost}
        posts={writingPosts}
        onClose={() => setActivePost(null)}
        onSelectPost={setActivePost}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={projects}
        visibleSections={{
          hasProjects,
          hasTechs,
          hasWork,
          hasEducation,
          hasRepos,
          hasWriting,
        }}
        theme={theme}
        resolvedTheme={resolvedTheme}
        blueprint={blueprint}
        email={contactEmail}
        resumeUrl={resumeUrl}
        onNavigateSection={goToSection}
        onOpenCase={openCaseStudy}
        onToggleTheme={toggleTheme}
        onToggleBlueprint={() => setBlueprint((b) => !b)}
      />
    </div>
  );
}
