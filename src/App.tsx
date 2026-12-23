import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import PageLoader from './components/PageLoader';
import { GlobalNav } from './components/nav/GlobalNav';
import { ScrollRail } from './components/nav/ScrollRail';
import { SmoothScroll } from './providers/SmoothScroll';
import { Hero } from './sections/Hero';
import { AboutAndStack } from './sections/AboutAndStack';
import { Services } from './sections/Services';
import { ExperienceTimeline } from './sections/ExperienceTimeline';
import { FeaturedProjects } from './sections/FeaturedProjects';
import { EngineeringPrinciples } from './sections/EngineeringPrinciples';
import { FAQ } from './sections/FAQ';
import { Footer } from './sections/Footer';
import { siteConfig } from './config';

const AllProjectsPage = lazy(() => import('./pages/AllProjectsPage').then((m) => ({ default: m.AllProjectsPage })));

function HomePage() {
  useEffect(() => {
    if (siteConfig.siteTitle) document.title = siteConfig.siteTitle;
    if (siteConfig.siteDescription) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', siteConfig.siteDescription);
    }
    if (siteConfig.language) document.documentElement.lang = siteConfig.language;
  }, []);

  return (
    <main className="relative w-full overflow-x-clip">
      <Hero />
      <AboutAndStack />
      <Services />
      <ExperienceTimeline />
      <FeaturedProjects />
      <EngineeringPrinciples />
      <FAQ />
      <Footer />
    </main>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <PageLoader />
        <GlobalNav />
        <ScrollRail />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/projects"
            element={
              <Suspense fallback={null}>
                <AllProjectsPage />
              </Suspense>
            }
          />
        </Routes>
      </SmoothScroll>
    </MotionConfig>
  );
}

export default App;
