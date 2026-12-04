import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MoveHorizontal } from 'lucide-react';
import { TRANSFORMATION_STAGES } from '../data/studioData';
import type { TransformationConfig } from '../types/studio';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_TRANSFORMATION: TransformationConfig = {
  rawImageUrl: '/assets/frames/frame-072.webp',
  gradedImageUrl: '/assets/frames/frame-072.webp',
  rawLabel: 'RAW LOG ORIGINAL',
  gradedLabel: 'FINAL FILMIC GRADE',
  caption: '24.00 FPS · 10-BIT 4:2:2',
};

export default function TransformationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [splitPercent, setSplitPercent] = useState(52);
  const [activeStage, setActiveStage] = useState(0);
  const [config, setConfig] = useState<TransformationConfig>(DEFAULT_TRANSFORMATION);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const fetchTransformation = async () => {
      try {
        const res = await fetch('/api/videos');
        if (!res.ok) return;
        const data = await res.json();
        if (data.transformation) {
          setConfig({
            rawImageUrl: data.transformation.rawImageUrl || DEFAULT_TRANSFORMATION.rawImageUrl,
            gradedImageUrl:
              data.transformation.gradedImageUrl || DEFAULT_TRANSFORMATION.gradedImageUrl,
            rawLabel: data.transformation.rawLabel || DEFAULT_TRANSFORMATION.rawLabel,
            gradedLabel: data.transformation.gradedLabel || DEFAULT_TRANSFORMATION.gradedLabel,
            caption: data.transformation.caption || DEFAULT_TRANSFORMATION.caption,
          });
        }
      } catch {
        // Silent fallback to default frame
      }
    };
    fetchTransformation();
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 65%',
        end: 'bottom 65%',
        scrub: 0.4,
        onUpdate: (self) => {
          const idx = Math.min(
            TRANSFORMATION_STAGES.length - 1,
            Math.floor(self.progress * TRANSFORMATION_STAGES.length)
          );
          setActiveStage(idx);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="transformation"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 md:px-12 bg-[#111113] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto space-y-14">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono-code text-xs text-[#D9B36C]">
              Chapter 04 · The editing transformation
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] text-[#F4F0E8]">
              From raw footage to an{' '}
              <span className="text-[#D9B36C]">unforgettable film</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base text-[#898782] font-light leading-relaxed">
              Drag the colour-grade comparison slider to inspect how flat camera-log originals are transformed into balanced skin tones, deep obsidian shadows, and warm highlights.
            </p>
          </div>
        </div>

        {/* Interactive Split Before/After Colour & Timeline Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Interactive Raw vs Graded Frame */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[rgba(244,240,232,0.12)] bg-[#0A0A0B] select-none">
              {/* Graded Final Layer (Right / Full Base) */}
              <img
                src={config.gradedImageUrl}
                alt="Final colour-graded cinematic wedding frame"
                className="w-full h-full object-cover"
              />

              {/* Raw Log Layer (Left Clipped) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              >
                <img
                  src={config.rawImageUrl}
                  alt="Unedited flat log camera original frame"
                  className={`w-full h-full object-cover ${
                    config.rawImageUrl === config.gradedImageUrl
                      ? 'grayscale-[55%] contrast-[0.68] brightness-[1.08]'
                      : ''
                  }`}
                />
              </div>

              {/* Labels */}
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0A0A0B]/85 border border-[rgba(244,240,232,0.14)] font-mono-code text-[11px] text-[#898782]">
                {config.rawLabel}
              </span>
              <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#0A0A0B]/85 border border-[rgba(217,179,108,0.45)] font-mono-code text-[11px] text-[#D9B36C]">
                {config.gradedLabel}
              </span>

              {/* Vertical Divider Handle */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-[2px] bg-[#D9B36C] pointer-events-none"
                style={{ left: `${splitPercent}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0A0A0B] border border-[#D9B36C] flex items-center justify-center text-[#D9B36C]">
                  <MoveHorizontal className="w-4 h-4" strokeWidth={1.5} />
                </div>
              </div>

              {/* Accessible Range Slider Overlay */}
              <input
                type="range"
                min={5}
                max={95}
                value={splitPercent}
                aria-label="Compare raw log footage and final colour grade"
                onChange={(e) => setSplitPercent(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>

            <div className="flex items-center justify-between font-mono-code text-xs text-[#898782]">
              <span>SPLIT COMPARISON: {splitPercent}% RAW / {100 - splitPercent}% GRADED</span>
              <span className="text-[#D9B36C]">{config.caption}</span>
            </div>
          </div>

          {/* Right: 6-Stage Transformation Timeline */}
          <div className="lg:col-span-5 border-t border-[rgba(244,240,232,0.09)]">
            {TRANSFORMATION_STAGES.map((stage, idx) => {
              const isActive = idx === activeStage;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  className={`w-full text-left py-4 px-4 border-b border-[rgba(244,240,232,0.09)] transition-colors cursor-pointer ${
                    isActive ? 'bg-[#171717]' : 'bg-transparent hover:bg-[#171717]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono-code text-xs ${
                          isActive ? 'text-[#D9B36C]' : 'text-[#898782]'
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span className="font-display text-xl text-[#F4F0E8]">
                        {stage.title}
                      </span>
                    </div>
                    <span className="font-mono-code text-[11px] text-[#898782]">
                      {stage.timecode}
                    </span>
                  </div>
                  <p className="text-xs text-[#898782] font-light leading-relaxed pl-7">
                    {stage.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
