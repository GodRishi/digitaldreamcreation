import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Albums', href: '#albums' },
  { label: 'Services', href: '#services' },
  { label: 'Transformation', href: '#transformation' },
  { label: 'Process', href: '#process' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,padding] duration-300 ${
        scrolled
          ? 'bg-[#0A0A0B]/92 backdrop-blur-md border-b border-[rgba(244,240,232,0.08)] py-3'
          : 'bg-transparent border-b border-transparent py-5'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between gap-6">
        {/* Brand Logo & Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-3 text-[#F4F0E8] hover:text-[#D9B36C] transition-colors shrink-0"
        >
          <img
            src="/assets/images/brand-logo.png"
            alt="Digital Dream Creation logo"
            className="w-9 h-9 rounded-full object-cover border border-[rgba(217,179,108,0.35)] bg-[#F4F0E8] shrink-0"
          />
          <span className="font-display text-lg md:text-xl tracking-wide">
            Digital Dream Creation
          </span>
        </a>

        {/* Centered Floating Cinema Rail (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#111113]/85 border border-[rgba(244,240,232,0.09)] backdrop-blur-md"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-4 py-1.5 rounded-lg text-xs text-[#898782] hover:text-[#F4F0E8] hover:bg-[#1D1D20] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right CTA */}
        <div className="hidden lg:flex items-center shrink-0">
          <a
            href="#contact"
            className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[rgba(217,179,108,0.45)] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs font-medium"
          >
            <span>Start a project</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden w-11 h-11 flex items-center justify-center border border-[rgba(244,240,232,0.12)] rounded-full text-[#F4F0E8] hover:border-[#D9B36C] hover:text-[#D9B36C] transition-colors cursor-pointer"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" strokeWidth={1.5} />
          ) : (
            <Menu className="w-5 h-5" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#0A0A0B]/98 backdrop-blur-lg border-b border-[rgba(244,240,232,0.09)] px-6 py-6 flex flex-col gap-2"
        >
          {NAV_LINKS.map((link, idx) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3 border-b border-[rgba(244,240,232,0.06)] text-base text-[#F4F0E8] hover:text-[#D9B36C] transition-colors"
            >
              <span>{link.label}</span>
              <span className="font-mono-code text-xs text-[#898782]">
                0{idx + 1}
              </span>
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="btn-cinema mt-4 py-3.5 text-center rounded-full bg-[#D9B36C] text-[#0A0A0B] text-xs font-semibold tracking-[0.1em] uppercase"
          >
            Start a Project
          </a>
        </nav>
      )}
    </header>
  );
}
