import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSiteData } from '../context/SiteDataContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { settings } = useSiteData();
  const steps = settings.processSteps;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.process-card', {
        y: 24,
        opacity: 0,
        duration: 0.75,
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
      id="process"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 md:px-12 bg-[#0A0A0B] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto space-y-16">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono-code text-xs text-[#D9B36C]">
              Chapter 05 · Client workflow
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] text-[#F4F0E8]">
              An effortless process,{' '}
              <span className="text-[#D9B36C]">a carefully crafted result</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base text-[#898782] font-light leading-relaxed">
              A transparent, studio-grade post-production workflow from initial footage transfer to final 2K master delivery.
            </p>
          </div>
        </div>

        {/* 5-Step Horizontal Connected Rail */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-0 right-0 h-[1px] bg-[rgba(244,240,232,0.1)]"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="process-card surface-stage p-6 sm:p-7 flex flex-col justify-between space-y-6 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#0A0A0B] border border-[#D9B36C] font-mono-code text-xs text-[#D9B36C]">
                    {step.number}
                  </span>
                  <span className="font-mono-code text-[11px] text-[#898782] uppercase tracking-[0.1em]">
                    Step {step.number}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-display text-2xl text-[#F4F0E8]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#898782] font-light leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
