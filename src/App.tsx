import React, { useState, useEffect } from 'react';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { SiteDataProvider } from './context/SiteDataContext';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import StudioIntroduction from './components/StudioIntroduction';
import SelectedWorks from './components/SelectedWorks';
import AlbumDesignsSection from './components/AlbumDesignsSection';
import ServicesSection from './components/ServicesSection';
import TransformationSection from './components/TransformationSection';
import ProcessSection from './components/ProcessSection';
import PhilosophyAndAbout from './components/PhilosophyAndAbout';
import FaqSection from './components/FaqSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import AdminPanel from './admin/AdminPanel';

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname);
  const [scrollProgress, setScrollProgress] = useState(0);

  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');

  useSmoothScroll(!isAdmin);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isAdmin) return;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / docHeight)));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isAdmin]);

  if (isAdmin) {
    return <AdminPanel />;
  }

  return (
    <SiteDataProvider>
      <div className="min-h-screen bg-[#0A0A0B] text-[#F4F0E8] relative">
        {/* Subtle 2px Top Scroll Progress Indicator */}
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 h-[2px] bg-[#D9B36C] z-50 pointer-events-none origin-left"
          style={{ width: `${scrollProgress * 100}%` }}
        />

        <Navbar />

        <main>
          <HeroSection />
          <StudioIntroduction />
          <SelectedWorks />
          <AlbumDesignsSection />
          <ServicesSection />
          <TransformationSection />
          <ProcessSection />
          <PhilosophyAndAbout />
          <FaqSection />
          <ContactSection />
        </main>

        <Footer />
      </div>
    </SiteDataProvider>
  );
}
