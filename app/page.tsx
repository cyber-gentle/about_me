import { SmoothScroll } from '@/components/providers/smooth-scroll';
import { CustomCursor } from '@/components/providers/custom-cursor';
import { ScrollProgress } from '@/components/providers/scroll-progress';
import { AuroraBackground } from '@/components/providers/aurora-background';
import { LoadingScreen } from '@/components/providers/loading-screen';
import { Navbar } from '@/components/sections/navbar';
import { Hero } from '@/components/sections/hero';
import { About } from '@/components/sections/about';
import { TechStack } from '@/components/sections/tech-stack';
import { Projects } from '@/components/sections/projects';
import { Experience } from '@/components/sections/experience';
import { Testimonials } from '@/components/sections/testimonials';
import { Contact } from '@/components/sections/contact';
import { Footer } from '@/components/sections/footer';

import { ContentProvider } from '@/components/providers/content-provider';
import { loadSiteContent } from '@/lib/content';
import { DEFAULT_PROJECTS } from '@/lib/content-defaults';

export const revalidate = 60;

export default async function Home() {
  const content = await loadSiteContent();
  const hasProjects = (content.projects ?? DEFAULT_PROJECTS).length > 0;
  return (
    <ContentProvider initialContent={content}>
      <SmoothScroll>
        <LoadingScreen />
        <CustomCursor />
        <ScrollProgress />
        <div className="noise" />
        <AuroraBackground />

        <Navbar hasProjects={hasProjects} />

        <main className="relative z-10">
          <Hero hasProjects={hasProjects} />
          <About />
          <TechStack />
          {hasProjects && <Projects />}
          <Experience />
          <Testimonials />
          <Contact />
        </main>

        <Footer />
      </SmoothScroll>
    </ContentProvider>
  );
}
