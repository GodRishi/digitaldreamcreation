import React, { useEffect, useRef, Suspense, lazy } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, ArrowRight } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { STUDIO_INFO } from '../data/studioData';

gsap.registerPlugin(ScrollTrigger);

const CinemaStage3D = lazy(() => import('../three/CinemaStage3D'));

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-title-line', {
        y: 36,
        opacity: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-meta-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.8,
        delay: 0.35,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-between bg-[#0A0A0B] overflow-hidden pt-28 pb-10 px-6 md:px-12"
    >
      {/* Background: Subtle Atmospheric Still + Signature 3D Anamorphic Aperture */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src="/assets/frames/frame-045.webp"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-20 scale-105"
        />
        <div className="absolute inset-0 bg-radial from-[#0A0A0B]/30 via-[#0A0A0B]/80 to-[#0A0A0B]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0B]/85 via-transparent to-[#0A0A0B]" />
      </div>

      {/* Centered 3D Anamorphic Aperture Stage */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        {!reducedMotion && (
          <div className="w-full h-full max-w-5xl max-h-[760px] opacity-85">
            <Suspense fallback={null}>
              <CinemaStage3D scrollProgressRef={scrollProgressRef} />
            </Suspense>
          </div>
        )}
      </div>

      {/* Top Cinema Letterbox Hairline */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex items-center justify-between text-xs font-mono-code text-[#898782] pt-2">
        <span className="text-[#D9B36C]">Wedding film editing studio</span>
        <span className="hidden sm:inline">Post-production only · 2K mastering</span>
      </div>

      {/* Center Theatrical Title Sequence */}
      <div className="relative z-10 max-w-5xl mx-auto text-center my-auto py-12 md:py-16 space-y-8">
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] leading-[1.02] tracking-[-0.02em] text-[#F4F0E8]">
          <span className="hero-title-line block">Every moment deserves</span>
          <span className="hero-title-line block">
            to become a <span className="text-[#D9B36C]">masterpiece</span>
          </span>
        </h1>

        <p className="hero-meta-reveal text-base sm:text-lg text-[#F4F0E8]/75 max-w-2xl mx-auto leading-relaxed font-light">
          We transform your supplied wedding footage into cinematic stories through thoughtful editing, refined colour grading, and immersive sound design.
        </p>

        <div className="hero-meta-reveal flex flex-wrap items-center justify-center gap-4 pt-2">
          <a
            href="#work"
            className="btn-cinema inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#D9B36C] text-[#0A0A0B] hover:bg-[#E4C382] text-xs font-semibold"
          >
            <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
            <span>Explore our work</span>
          </a>

          <a
            href="#contact"
            className="btn-cinema inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg border border-[rgba(244,240,232,0.24)] text-[#F4F0E8] hover:border-[#D9B36C] hover:text-[#D9B36C] text-xs font-medium"
          >
            <span>Start a project</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </a>
        </div>
      </div>

      {/* Bottom Cinema HUD Strip */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-6 border-t border-[rgba(244,240,232,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="hero-meta-reveal flex flex-wrap items-center gap-8 sm:gap-12">
          <div>
            <p className="font-mono-code text-base text-[#F4F0E8]">
              {STUDIO_INFO.filmsEdited}
            </p>
            <p className="text-xs text-[#898782]">Films edited</p>
          </div>
          <div>
            <p className="font-mono-code text-base text-[#F4F0E8]">
              {STUDIO_INFO.experienceYears}
            </p>
            <p className="text-xs text-[#898782]">Post-production craft</p>
          </div>
          <div>
            <p className="font-mono-code text-base text-[#F4F0E8]">Kolkata</p>
            <p className="text-xs text-[#898782]">Serving studios worldwide</p>
          </div>
        </div>

        <a
          href="#introduction"
          className="hero-meta-reveal font-mono-code text-xs text-[#898782] hover:text-[#D9B36C] transition-colors"
        >
          Scroll to enter suite ↓
        </a>
      </div>
    </section>
  );
}
