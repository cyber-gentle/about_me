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
  ProcessStepItem,
  ProjectItem,
  SiteSettings,
  SkillRow,
  TechItem,
  TestimonialItem,
  WritingPostItem,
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
  writingPosts: WritingPostItem[];
  processSteps: ProcessStepItem[];
  ready: boolean;
  reload: () => Promise<void>;
};

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>();
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try {
      const next = await loadSiteContent();
      setContent(next);
    } catch {
      // keep existing state when offline or misconfigured
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo<ContentContextValue>(() => {
    return {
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
      writingPosts: content?.writingPosts ?? [],
      processSteps: content?.processSteps ?? [],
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
