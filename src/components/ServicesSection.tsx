import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const CINEMA_EASE = [0.22, 1, 0.36, 1] as const;

export default function ServicesSection() {
  const { settings } = useSiteData();
  const services = settings.services;
  const [openIndex, setOpenIndex] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.services-header-reveal', {
        y: 28,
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

      gsap.from('.service-row-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.services-list-container',
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 md:px-12 bg-[#0A0A0B] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto space-y-16">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4 services-header-reveal">
            <p className="font-mono-code text-xs text-[#D9B36C]">
              Chapter 03 · Post-production craft
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] text-[#F4F0E8]">
              Every frame,{' '}
              <span className="text-[#D9B36C]">carefully considered</span>
            </h2>
          </div>

          <div className="lg:col-span-5 services-header-reveal">
            <p className="text-base text-[#898782] font-light leading-relaxed">
              Tailored editing, colour grading, and storytelling services built exclusively for wedding filmmakers, photographers, and production studios.
            </p>
          </div>
        </div>

        {/* Full-Width Interactive Editorial Rows */}
        <div className="services-list-container border-t border-[rgba(244,240,232,0.09)]">
          {services.map((service, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={service.id}
                className={`service-row-reveal relative border-b border-[rgba(244,240,232,0.09)] transition-colors duration-300 ${
                  isOpen ? 'bg-[#111113]' : 'bg-transparent hover:bg-[#111113]/50'
                }`}
              >
                {/* Animated Gold Left Accent Indicator */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    scaleY: isOpen ? 1 : 0,
                    opacity: isOpen ? 1 : 0,
                  }}
                  transition={{ duration: reducedMotion ? 0 : 0.35, ease: CINEMA_EASE }}
                  className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#D9B36C] origin-top"
                />

                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="group w-full py-7 sm:py-8 px-4 sm:px-6 grid grid-cols-12 gap-4 items-center text-left cursor-pointer"
                >
                  <span
                    className={`col-span-2 sm:col-span-1 font-mono-code text-xs transition-colors duration-300 ${
                      isOpen ? 'text-[#D9B36C]' : 'text-[#898782] group-hover:text-[#D9B36C]'
                    }`}
                  >
                    {service.index}
                  </span>

                  <span className="col-span-8 sm:col-span-5 font-display text-2xl sm:text-3xl md:text-4xl text-[#F4F0E8] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5">
                    {service.title}
                  </span>

                  <span className="hidden md:block md:col-span-5 text-sm text-[#898782] font-light pr-6 transition-colors duration-300 group-hover:text-[#F4F0E8]/80">
                    {service.summary}
                  </span>

                  <span className="col-span-2 sm:col-span-1 flex justify-end">
                    <span
                      className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors duration-300 ${
                        isOpen
                          ? 'border-[#D9B36C] bg-[#D9B36C]/10 text-[#D9B36C]'
                          : 'border-[rgba(244,240,232,0.14)] text-[#D9B36C] group-hover:border-[#D9B36C]'
                      }`}
                    >
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: reducedMotion ? 0 : 0.3, ease: CINEMA_EASE }}
                        className="flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" strokeWidth={1.5} />
                      </motion.span>
                    </span>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: reducedMotion ? 0 : 0.32, ease: CINEMA_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-6 pb-8 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <div className="hidden lg:block lg:col-span-1" />
                        <div className="lg:col-span-11 space-y-6">
                          <p className="md:hidden text-sm text-[#898782] font-light">
                            {service.summary}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[rgba(244,240,232,0.08)]">
                            {[
                              { label: 'What you provide', text: service.clientProvides },
                              { label: 'What we deliver', text: service.studioDelivers },
                              { label: 'Studio value', text: service.value },
                            ].map((col, colIdx) => (
                              <motion.div
                                key={col.label}
                                initial={reducedMotion ? false : { y: 12, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{
                                  duration: reducedMotion ? 0 : 0.36,
                                  delay: reducedMotion ? 0 : 0.05 * colIdx,
                                  ease: CINEMA_EASE,
                                }}
                                className="space-y-2"
                              >
                                <p className="font-mono-code text-xs text-[#D9B36C]">
                                  {col.label}
                                </p>
                                <p className="text-sm text-[#F4F0E8]/90 font-light leading-relaxed">
                                  {col.text}
                                </p>
                              </motion.div>
                            ))}
                          </div>

                          <motion.div
                            initial={reducedMotion ? false : { y: 8, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{
                              duration: reducedMotion ? 0 : 0.32,
                              delay: reducedMotion ? 0 : 0.14,
                              ease: CINEMA_EASE,
                            }}
                          >
                            <a
                              href="#contact"
                              className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D9B36C] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs font-medium"
                            >
                              <span>Inquire about {service.title}</span>
                              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </a>
                          </motion.div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
