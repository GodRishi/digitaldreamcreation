import React from 'react';
import { STUDIO_INFO } from '../data/studioData';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0A0A0B] hairline-t py-14 px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-3 max-w-md">
          <div className="flex items-center gap-3">
            <img
              src="/assets/images/brand-logo.png"
              alt="Digital Dream Creation logo"
              className="w-9 h-9 rounded-full object-cover border border-[rgba(217,179,108,0.35)] bg-[#F4F0E8] shrink-0"
            />
            <p className="font-display text-2xl text-[#F4F0E8]">{STUDIO_INFO.brandName}</p>
          </div>
          <p className="text-xs text-[#898782] font-light leading-relaxed">
            Wedding film editing &amp; post-production studio in {STUDIO_INFO.location}. Transforming supplied footage into timeless cinema.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs tracking-[0.08em] text-[#898782]"
        >
          <a href="#work" className="hover:text-[#F4F0E8] transition-colors">
            Work
          </a>
          <a href="#albums" className="hover:text-[#F4F0E8] transition-colors">
            Albums
          </a>
          <a href="#services" className="hover:text-[#F4F0E8] transition-colors">
            Services
          </a>
          <a href="#transformation" className="hover:text-[#F4F0E8] transition-colors">
            Transformation
          </a>
          <a href="#process" className="hover:text-[#F4F0E8] transition-colors">
            Process
          </a>
          <a href="#about" className="hover:text-[#F4F0E8] transition-colors">
            About
          </a>
          <a href="#contact" className="hover:text-[#F4F0E8] transition-colors">
            Contact
          </a>
        </nav>
      </div>

      <div className="max-w-[1440px] mx-auto mt-10 pt-6 border-t border-[rgba(244,240,232,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#898782]">
        <p>
          © {year} {STUDIO_INFO.brandName}. All rights reserved.
        </p>
        <p className="font-mono-code text-[11px] text-[#898782]">
          Post-Production &amp; Colour Grading Studio
        </p>
      </div>
    </footer>
  );
}
