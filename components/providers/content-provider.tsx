'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loadSiteContent, type SiteContent } from '@/lib/content';
import type {
  AboutPillarItem,
  AboutStatItem,
  ContactLinkItem,
  ExperienceItem,
  GithubLanguageItem,
  GithubRepoItem,
  GithubStatItem,
  ProjectItem,
  SiteSettings,
  SkillRow,
  TechItem,
  TestimonialItem,
} from '@/lib/content-types';
import {
  DEFAULT_ABOUT_PILLARS,
  DEFAULT_ABOUT_STATS,
  DEFAULT_CONTACT_LINKS,
  DEFAULT_EXPERIENCE,
  DEFAULT_GITHUB_LANGUAGES,
  DEFAULT_GITHUB_REPOS,
  DEFAULT_GITHUB_STATS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
  DEFAULT_TECHS,
  DEFAULT_TESTIMONIALS,
} from '@/lib/content-defaults';

type ContentContextValue = {
  techs: TechItem[];
  skills: SkillRow[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  testimonials: TestimonialItem[];
  githubRepos: GithubRepoItem[];
  aboutStats: AboutStatItem[];
  aboutPillars: AboutPillarItem[];
  githubStats: GithubStatItem[];
  githubLanguages: GithubLanguageItem[];
  contactLinks: ContactLinkItem[];
  settings: SiteSettings;
  /** True once the initial load has finished */
  ready: boolean;
  /** Re-fetch all content (e.g. after admin edits) */
  reload: () => Promise<void>;
};

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({ children, initialContent }: { children: React.ReactNode; initialContent?: SiteContent }) {
  const [clientContent, setContent] = useState<SiteContent>();
  const content = initialContent ?? clientContent;
  const [ready, setReady] = useState(Boolean(initialContent));

  const reload = useCallback(async () => {
    try {
      const next = await loadSiteContent();
      setContent(next);
    } catch {
      // keep whatever we have; defaults cover nulls
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!initialContent) void reload();
  }, [initialContent, reload]);

  const value = useMemo<ContentContextValue>(() => {
    return {
      techs: content?.techs ?? DEFAULT_TECHS,
      skills: content?.skills ?? DEFAULT_SKILLS,
      // Projects are fully database-driven: an empty or unreachable table
      // means no projects, never hardcoded fallback data.
      projects: content?.projects ?? [],
      experience: content?.experience ?? DEFAULT_EXPERIENCE,
      testimonials:
        content?.testimonials ?? DEFAULT_TESTIMONIALS,
      githubRepos: content?.githubRepos ?? DEFAULT_GITHUB_REPOS,
      aboutStats: content?.aboutStats ?? DEFAULT_ABOUT_STATS,
      aboutPillars: content?.aboutPillars ?? DEFAULT_ABOUT_PILLARS,
      githubStats: content?.githubStats ?? DEFAULT_GITHUB_STATS,
      githubLanguages:
        content?.githubLanguages ?? DEFAULT_GITHUB_LANGUAGES,
      contactLinks: (content?.contactLinks ?? DEFAULT_CONTACT_LINKS).flatMap((link) => {
        if (link.icon !== 'linkedin' && link.icon !== 'twitter') return [link];
        const profile = URL.canParse(link.href) ? new URL(link.href) : null;
        const path = profile?.pathname.replace(/\/$/, '');
        if (!path) return [];
        return [{ ...link, value: link.icon === 'twitter' ? `@${path.slice(1)}` : path }];
      }),
      settings: { ...DEFAULT_SETTINGS, ...(content?.settings ?? {}) },
      ready,
      reload,
    };
  }, [content, ready, reload]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used within ContentProvider');
  return ctx;
}
