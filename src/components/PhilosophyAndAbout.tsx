import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin } from 'lucide-react';
import { PHILOSOPHY_PILLARS, STUDIO_INFO } from '../data/studioData';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function PhilosophyAndAbout() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 md:px-12 bg-[#111113] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Lead Editor Portrait & Studio Dossier */}
        <div className="lg:col-span-5 about-reveal space-y-6">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#0A0A0B] border border-[rgba(244,240,232,0.1)]">
            <img
              src="/assets/images/editor-rishav.jpg"
              alt={`${STUDIO_INFO.editorName} — ${STUDIO_INFO.role}`}
              loading="lazy"
              className="w-full h-full object-cover object-[68%_25%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-transparent opacity-85" />
            <div className="absolute bottom-6 left-6 right-6 space-y-1">
              <p className="font-display text-3xl text-[#F4F0E8]">
                {STUDIO_INFO.editorName}
              </p>
              <p className="font-mono-code text-xs uppercase tracking-[0.12em] text-[#D9B36C]">
                {STUDIO_INFO.role}
              </p>
              <p className="text-xs text-[#898782] pt-1 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D9B36C]" strokeWidth={1.5} />
                <span>{STUDIO_INFO.location}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 surface-charcoal p-6">
            <div>
              <p className="font-display text-3xl text-[#D9B36C]">
                {STUDIO_INFO.filmsEdited}
              </p>
              <p className="text-xs text-[#898782] mt-1">Films Edited</p>
            </div>
            <div>
              <p className="font-display text-3xl text-[#F4F0E8]">
                {STUDIO_INFO.experienceYears}
              </p>
              <p className="text-xs text-[#898782] mt-1">Focused Craft</p>
            </div>
            <div>
              <p className="font-display text-3xl text-[#F4F0E8]">100%</p>
              <p className="text-xs text-[#898782] mt-1">Direct Editing</p>
            </div>
          </div>
        </div>

        {/* Right: Why Digital Dream Creation + Differentiator Matrix */}
        <div className="lg:col-span-7 space-y-10 about-reveal">
          <div className="space-y-5">
            <p className="font-mono-code text-xs text-[#D9B36C]">
              Chapter 06 · Why Digital Dream Creation
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] text-[#F4F0E8]">
              The difference lives in{' '}
              <span className="text-[#D9B36C]">the details</span>
            </h2>
            <blockquote className="font-display text-2xl sm:text-3xl text-[#F4F0E8]/90 leading-snug border-l-2 border-[#D9B36C] pl-6 py-1">
              “Every cut, colour grade, and sound transition is shaped by hand so the finished film carries genuine emotional weight.”
            </blockquote>
            <p className="text-base text-[#898782] font-light leading-relaxed">
              Operating from {STUDIO_INFO.location}, {STUDIO_INFO.editorName} is a solo, self-taught film editor with {STUDIO_INFO.experienceYears} of dedicated post-production experience and {STUDIO_INFO.filmsEdited} edited films delivered. Every timeline is crafted directly without outsourcing, ensuring consistent visual quality for wedding studios and independent filmmakers.
            </p>
          </div>

          {/* 2x2 Hairline Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[rgba(244,240,232,0.09)]">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <div
                key={pillar.code}
                className="p-7 border-r border-b border-[rgba(244,240,232,0.09)] bg-[#0A0A0B]/40 space-y-3"
              >
                <span className="font-mono-code text-xs text-[#D9B36C]">
                  {pillar.code}
                </span>
                <h3 className="font-display text-2xl text-[#F4F0E8]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#898782] font-light leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
