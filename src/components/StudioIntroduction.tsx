import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CRAFT_PILLARS } from '../data/studioData';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function StudioIntroduction() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activePillar, setActivePillar] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.intro-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="introduction"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 md:px-12 bg-[#0A0A0B] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto space-y-14">
        {/* Top Editorial Manifesto Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7 space-y-4 intro-reveal">
            <p className="font-mono-code text-xs text-[#D9B36C]">
              Chapter 01 · Studio philosophy
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] text-[#F4F0E8]">
              More than an edit,{' '}
              <span className="text-[#D9B36C]">a story that stays</span>
            </h2>
          </div>

          <div className="lg:col-span-5 intro-reveal">
            <p className="text-base text-[#898782] leading-relaxed font-light">
              Digital Dream Creation is exclusively a wedding film editing and post-production studio. We do not shoot on location—we partner with wedding filmmakers, photographers, and production studios to transform supplied footage into emotionally resonant cinema.
            </p>
          </div>
        </div>

        {/* Full-Width 21:9 Widescreen Timeline Screening Frame */}
        <div className="intro-reveal relative aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden bg-[#111113] border border-[rgba(244,240,232,0.09)]">
          <video
            src="/assets/timeline-assembly.mp4"
            autoPlay
            muted
            loop
            playsInline
            poster="/assets/frames/frame-030.webp"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/80 via-transparent to-[#0A0A0B]/30 pointer-events-none" />

          <div className="absolute top-5 left-5 right-5 flex items-center justify-between font-mono-code text-xs text-[#F4F0E8]/80 pointer-events-none">
            <span>Suite 01 · Timeline assembly</span>
            <span className="text-[#D9B36C]">Rec.709 / Log pipeline</span>
          </div>

          <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 pointer-events-none">
            <p className="font-display text-xl sm:text-2xl text-[#F4F0E8]">
              {CRAFT_PILLARS[activePillar].label}
            </p>
            <p className="text-xs sm:text-sm text-[#F4F0E8]/80 max-w-md">
              {CRAFT_PILLARS[activePillar].detail}
            </p>
          </div>
        </div>

        {/* Interactive 4-Pillar Chapter Strip */}
        <div className="intro-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-[rgba(244,240,232,0.09)]">
          {CRAFT_PILLARS.map((pillar, idx) => {
            const isActive = idx === activePillar;
            return (
              <button
                key={pillar.code}
                type="button"
                onClick={() => setActivePillar(idx)}
                className={`text-left py-6 px-5 border-b lg:border-b-0 lg:border-r last:border-r-0 border-[rgba(244,240,232,0.09)] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#171717] text-[#F4F0E8]'
                    : 'bg-transparent text-[#898782] hover:bg-[#111113] hover:text-[#F4F0E8]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`font-mono-code text-xs ${
                      isActive ? 'text-[#D9B36C]' : 'text-[#898782]'
                    }`}
                  >
                    {pillar.code}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive ? 'bg-[#D9B36C]' : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-display text-xl text-[#F4F0E8] mb-1.5">
                  {pillar.label}
                </h3>
                <p className="text-xs text-[#898782] leading-relaxed font-light">
                  {pillar.detail}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
