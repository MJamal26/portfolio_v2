import { useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { useLenis } from 'lenis/react';
import PageLoader from './components/PageLoader';
import { SmoothScroll } from './providers/SmoothScroll';
import { Hero } from './sections/Hero';
import { IntroGrid } from './sections/IntroGrid';
import { Services } from './sections/Services';
import { WhyChooseMe } from './sections/WhyChooseMe';
import { FeaturedProjects } from './sections/FeaturedProjects';
import { Testimonials } from './sections/Testimonials';
import { FAQ } from './sections/FAQ';
import { Footer } from './sections/Footer';
import { AllProjectsPage } from './pages/AllProjectsPage';
import { siteConfig, heroConfig } from './config';

/* ─────────────────────────────────────────────
  Global Nav — fixed, centered, glass pill.
  Always visible across every page.
───────────────────────────────────────────── */
function GlobalNav() {
  const location = useLocation();
  const lenis = useLenis();
  const isProjects = location.pathname === '/projects';
  const scrollToTop = () => lenis?.scrollTo(0);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-3 pb-2 pointer-events-none">
      <nav
        className="w-full max-w-4xl flex items-center justify-between px-5 py-3 rounded-2xl pointer-events-auto"
        style={{
          background: 'rgba(13, 19, 16, 0.60)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          border: '1px solid rgba(244,244,237,0.10)',
          boxShadow: '0 4px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(244,244,237,0.08)',
        }}
      >
        {/* Brand */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            scrollToTop();
          }}
          className="text-paper font-sans font-bold text-base tracking-tight select-none hover:opacity-80 transition-opacity duration-200 cursor-pointer"
        >
          {heroConfig.brandName}
        </a>

        {/* Nav links — hide on /projects since it has Back Home */}
        {!isProjects && heroConfig.navLinks.length > 0 && (
          <div className="hidden md:flex items-center gap-8">
            {heroConfig.navLinks.map((link) => {
              const isRoute = !link.href.startsWith('#');
              const baseClass = `relative text-sm font-body text-paper/60 hover:text-paper transition-colors duration-300
                after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-paper
                after:transition-all after:duration-300 hover:after:w-full`;
              return isRoute ? (
                <Link key={link.label} to={link.href} className={baseClass} onClick={scrollToTop}>
                  {link.label}
                </Link>
              ) : (
                // Hash links are smooth-scrolled by Lenis (`anchors` option in SmoothScroll).
                <a key={link.label} href={link.href} className={baseClass}>
                  {link.label}
                </a>
              );
            })}
          </div>
        )}

        {/* Mobile hamburger (home only) — drawer arrives in P2 */}
        {!isProjects && (
          <button className="md:hidden text-paper/60 hover:text-paper transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
      </nav>
    </div>
  );
}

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
      <IntroGrid />
      <Services />
      <WhyChooseMe />
      <FeaturedProjects />
      <Testimonials />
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
        {/* Single global nav — fixed center-top across all routes */}
        <GlobalNav />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<AllProjectsPage />} />
        </Routes>
      </SmoothScroll>
    </MotionConfig>
  );
}

export default App;
