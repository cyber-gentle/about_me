import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/Icon';
import { caseStudies } from '@/caseStudies';
import type { ProjectItem } from '@/lib/content-types';
import type { ThemeMode } from '@/lib/use-portfolio-effects';

export type PaletteCommand = {
  id: string;
  group: 'Sections' | 'Case studies' | 'Actions';
  label: string;
  hint: string;
  icon: IconName;
  keywords?: string;
  keepOpen?: boolean;
  run: () => void;
};

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  visibleSections: {
    hasProjects: boolean;
    hasTechs: boolean;
    hasWork: boolean;
    hasEducation: boolean;
    hasRepos: boolean;
    hasWriting: boolean;
  };
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  blueprint: boolean;
  email: string;
  resumeUrl: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenCase: (slug: string) => void;
  onToggleTheme: () => void;
  onToggleBlueprint: () => void;
};

export function CommandPalette(props: CommandPaletteProps) {
  if (!props.open) return null;
  return <CommandPaletteDialog {...props} />;
}

function CommandPaletteDialog({
  onClose,
  projects,
  visibleSections,
  theme,
  resolvedTheme,
  blueprint,
  email,
  resumeUrl,
  onNavigateSection,
  onOpenCase,
  onToggleTheme,
  onToggleBlueprint,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      prevFocused?.focus?.();
    };
  }, []);

  const commands = useMemo<PaletteCommand[]>(() => {
    const sections: PaletteCommand[] = [
      {
        id: 'sec-top',
        group: 'Sections',
        label: 'Hero & Highlights',
        hint: 'Top',
        icon: 'up',
        keywords: 'home hero intro start',
        run: () => onNavigateSection('top'),
      },
      {
        id: 'sec-about',
        group: 'Sections',
        label: 'About me',
        hint: 'Section',
        icon: 'arrow',
        keywords: 'bio skills story',
        run: () => onNavigateSection('about'),
      },
      ...(visibleSections.hasProjects
        ? [
            {
              id: 'sec-work',
              group: 'Sections' as const,
              label: 'Selected work',
              hint: 'Section',
              icon: 'arrow' as const,
              keywords: 'projects portfolio',
              run: () => onNavigateSection('work'),
            },
          ]
        : []),
      ...(visibleSections.hasTechs
        ? [
            {
              id: 'sec-stack',
              group: 'Sections' as const,
              label: 'Tech stack',
              hint: 'Section',
              icon: 'code' as const,
              keywords: 'tools technologies frameworks',
              run: () => onNavigateSection('stack'),
            },
          ]
        : []),
      {
        id: 'sec-process',
        group: 'Sections',
        label: 'How I work',
        hint: 'Section',
        icon: 'arrow',
        keywords: 'process discover design build ship',
        run: () => onNavigateSection('process'),
      },
      ...(visibleSections.hasWork
        ? [
            {
              id: 'sec-experience',
              group: 'Sections' as const,
              label: 'Experience',
              hint: 'Section',
              icon: 'arrow' as const,
              keywords: 'career jobs timeline work history',
              run: () => onNavigateSection('experience'),
            },
          ]
        : []),
      ...(visibleSections.hasEducation
        ? [
            {
              id: 'sec-education',
              group: 'Sections' as const,
              label: 'Education',
              hint: 'Section',
              icon: 'arrow' as const,
              keywords: 'degree learning university',
              run: () => onNavigateSection('education'),
            },
          ]
        : []),
      ...(visibleSections.hasRepos
        ? [
            {
              id: 'sec-oss',
              group: 'Sections' as const,
              label: 'Open source',
              hint: 'Section',
              icon: 'github' as const,
              keywords: 'github repos code',
              run: () => onNavigateSection('open-source'),
            },
          ]
        : []),
      ...(visibleSections.hasWriting
        ? [
            {
              id: 'sec-writing',
              group: 'Sections' as const,
              label: 'Writing',
              hint: 'Section',
              icon: 'arrow' as const,
              keywords: 'articles essays blog notes',
              run: () => onNavigateSection('writing'),
            },
          ]
        : []),
      {
        id: 'sec-testimonials',
        group: 'Sections',
        label: 'Kind words',
        hint: 'Section',
        icon: 'star',
        keywords: 'testimonials reviews feedback',
        run: () => onNavigateSection('testimonials'),
      },
      {
        id: 'sec-contact',
        group: 'Sections',
        label: 'Get in touch',
        hint: 'Section',
        icon: 'mail',
        keywords: 'email message hire',
        run: () => onNavigateSection('contact'),
      },
    ];

    const studyItems: PaletteCommand[] = projects
      .filter((p) => Boolean(caseStudies[p.title]))
      .map((p) => {
        const study = caseStudies[p.title];
        return {
          id: `case-${study.slug}`,
          group: 'Case studies' as const,
          label: p.title,
          hint: study.year,
          icon: 'external' as const,
          keywords: `${study.role} ${p.tech.join(' ')}`,
          run: () => onOpenCase(study.slug),
        };
      });

    const themeLabel =
      theme === 'system'
        ? `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`
        : theme === 'dark'
          ? 'Dark'
          : 'Light';

    const actions: PaletteCommand[] = [
      {
        id: 'act-theme',
        group: 'Actions',
        label: 'Switch color theme',
        hint: themeLabel,
        icon:
          theme === 'system' ? 'monitor' : theme === 'dark' ? 'moon' : 'sun',
        keywords: 'dark light system appearance mode',
        keepOpen: true,
        run: onToggleTheme,
      },
      {
        id: 'act-blueprint',
        group: 'Actions',
        label: blueprint ? 'Turn off Blueprint grid' : 'Turn on Blueprint grid',
        hint: blueprint ? 'On' : 'Off',
        icon: 'grid',
        keywords: 'wireframe layout inspect grid overlay debug',
        keepOpen: true,
        run: onToggleBlueprint,
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: copiedEmail ? 'Copied to clipboard' : 'Copy email address',
        hint: copiedEmail ? 'Copied' : email,
        icon: copiedEmail ? 'check' : 'copy',
        keywords: 'mail contact address clipboard',
        keepOpen: true,
        run: () => {
          navigator.clipboard?.writeText(email).catch(() => undefined);
          setCopiedEmail(true);
          window.setTimeout(() => setCopiedEmail(false), 1800);
        },
      },
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'Download resume PDF',
        hint: 'PDF',
        icon: 'download',
        keywords: 'cv pdf',
        run: () => {
          const a = document.createElement('a');
          a.href = resumeUrl;
          a.download = '';
          a.click();
        },
      },
    ];

    return [...sections, ...studyItems, ...actions];
  }, [
    projects,
    visibleSections,
    theme,
    resolvedTheme,
    blueprint,
    email,
    resumeUrl,
    copiedEmail,
    onNavigateSection,
    onOpenCase,
    onToggleTheme,
    onToggleBlueprint,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        (c.keywords && c.keywords.toLowerCase().includes(q))
    );
  }, [commands, query]);

  const clampedIndex =
    filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-cmd-index="${clampedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [clampedIndex]);

  const execute = (cmd: PaletteCommand) => {
    cmd.run();
    if (!cmd.keepOpen) {
      onClose();
    }
  };

  const groups = (['Sections', 'Case studies', 'Actions'] as const).filter(
    (g) => filtered.some((item) => item.group === g)
  );

  return (
    <div
      className="cmd-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="cmd-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (filtered.length > 0) {
              setActiveIndex((i) => (i + 1) % filtered.length);
            }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (filtered.length > 0) {
              setActiveIndex(
                (i) => (i - 1 + filtered.length) % filtered.length
              );
            }
          } else if (e.key === 'Enter' && filtered[clampedIndex]) {
            e.preventDefault();
            execute(filtered[clampedIndex]);
          }
        }}
      >
        <div className="cmd-head">
          <Icon name="search" size={16} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to section, case study, or action..."
            aria-label="Search commands"
          />
          <button
            type="button"
            className="cmd-esc"
            onClick={onClose}
            aria-label="Close command palette"
          >
            Esc
          </button>
        </div>

        <div className="cmd-list" ref={listRef} role="listbox">
          {filtered.length === 0 ? (
            <p className="cmd-empty">No matching sections or commands.</p>
          ) : (
            groups.map((group) => {
              const items = filtered.filter((c) => c.group === group);
              return (
                <div className="cmd-group" key={group}>
                  <p className="cmd-group-title">{group}</p>
                  {items.map((item) => {
                    const flatIdx = filtered.indexOf(item);
                    const isActive = flatIdx === clampedIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        data-cmd-index={flatIdx}
                        className={isActive ? 'cmd-item active' : 'cmd-item'}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => execute(item)}
                      >
                        <span className="cmd-item-left">
                          <Icon name={item.icon} size={15} />
                          <span>{item.label}</span>
                        </span>
                        <span className="cmd-item-hint">{item.hint}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="cmd-foot" aria-hidden="true">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>⌘K / Esc Close</span>
        </div>
      </div>
    </div>
  );
}
