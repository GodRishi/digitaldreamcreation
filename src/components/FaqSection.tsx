import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const { settings } = useSiteData();
  const faqItems = settings.faqs;

  return (
    <section
      id="faq"
      className="py-24 md:py-32 px-6 md:px-12 bg-[#0A0A0B] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Sticky Header */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
          <p className="font-mono-code text-xs text-[#D9B36C]">
            Chapter 07 · Clarity &amp; policies
          </p>
          <h2 className="font-display text-4xl sm:text-5xl text-[#F4F0E8] leading-[1.06]">
            Questions before <span className="text-[#D9B36C]">we begin</span>
          </h2>
          <p className="text-base text-[#898782] font-light leading-relaxed max-w-md">
            Everything filmmakers and studios need to know about footage handoff, editing scope, revisions, and 2K delivery.
          </p>
        </div>

        {/* Right Accordion */}
        <div className="lg:col-span-7 border-t border-[rgba(244,240,232,0.09)]">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-btn-${idx}`;

            return (
              <div
                key={item.q}
                className="border-b border-[rgba(244,240,232,0.09)]"
              >
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full py-6 flex items-center justify-between gap-6 text-left cursor-pointer group"
                >
                  <span className="font-display text-xl sm:text-2xl text-[#F4F0E8] group-hover:text-[#D9B36C] transition-colors">
                    {item.q}
                  </span>
                  <span className="w-10 h-10 rounded-full flex items-center justify-center border border-[rgba(244,240,232,0.14)] text-[#D9B36C] shrink-0">
                    {isOpen ? (
                      <Minus className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <Plus className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="pb-6 pr-12 text-sm sm:text-base text-[#898782] font-light leading-relaxed"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
