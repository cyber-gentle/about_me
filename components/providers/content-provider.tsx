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
      // Everything renders from the database only: an empty or unreachable
      // table means an empty section, never hardcoded fallback content.
      techs: content?.techs ?? [],
      skills: content?.skills ?? [],
      projects: content?.projects ?? [],
      experience: content?.experience ?? [],
      testimonials: content?.testimonials ?? [],
      githubRepos: content?.githubRepos ?? [],
      aboutStats: content?.aboutStats ?? [],
      aboutPillars: content?.aboutPillars ?? [],
      githubStats: content?.githubStats ?? [],
      githubLanguages: content?.githubLanguages ?? [],
      contactLinks: (content?.contactLinks ?? []).flatMap((link) => {
        if (link.icon !== 'linkedin' && link.icon !== 'twitter') return [link];
        const profile = URL.canParse(link.href) ? new URL(link.href) : null;
        const path = profile?.pathname.replace(/\/$/, '');
        if (!path) return [];
        return [{ ...link, value: link.icon === 'twitter' ? `@${path.slice(1)}` : path }];
      }),
      settings: content?.settings ?? {},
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
