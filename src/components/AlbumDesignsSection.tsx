import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BookOpen, Check, ArrowRight } from 'lucide-react';
import { ALBUM_DESIGNS } from '../data/studioData';
import type { AlbumDesign } from '../types/studio';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function AlbumDesignsSection() {
  const [albums, setAlbums] = useState<AlbumDesign[]>(ALBUM_DESIGNS);
  const [selectedAlbumIdx, setSelectedAlbumIdx] = useState(0);
  const [selectedSpreadIdx, setSelectedSpreadIdx] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const activeAlbum = albums[selectedAlbumIdx] ?? albums[0];
  const activeSpread = activeAlbum?.spreads?.[selectedSpreadIdx] ?? activeAlbum?.spreads?.[0] ?? '';

  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        const res = await fetch('/api/videos');
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.albums)) {
          setAlbums(data.albums);
        }
      } catch {
        // Silent fallback to ALBUM_DESIGNS
      }
    };
    fetchAlbums();
  }, []);

  useEffect(() => {
    // Preload all album spread images for instant switching
    albums.forEach((album) => {
      album.spreads.forEach((src) => {
        if (src) {
          const img = new Image();
          img.src = src;
        }
      });
    });
  }, [albums]);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.album-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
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

  const handleSelectAlbum = (idx: number) => {
    setSelectedAlbumIdx(idx);
    setSelectedSpreadIdx(0);
  };

  if (albums.length === 0 || !activeAlbum) {
    return null;
  }

  return (
    <section
      id="albums"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 md:px-12 bg-[#111113] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto space-y-14">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end album-reveal">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono-code text-xs text-[#D9B36C]">
              Album design craft
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] text-[#F4F0E8]">
              Tangible heirloom{' '}
              <span className="text-[#D9B36C]">album designs</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base text-[#898782] font-light leading-relaxed">
              Bespoke lay-flat wedding photobooks and editorial spread layouts designed with the same narrative pacing and colour harmony as our films.
            </p>
          </div>
        </div>

        {/* Main Album Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start album-reveal">
          {/* Left: Spread Viewer & Thumbnails */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden surface-charcoal flex items-center justify-center">
              {activeSpread ? (
                <>
                  <img
                    key={`${activeAlbum.id}-${selectedSpreadIdx}`}
                    src={activeSpread}
                    alt={`${activeAlbum.title} — Spread 0${selectedSpreadIdx + 1}`}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/75 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between font-mono-code text-xs text-[#F4F0E8]">
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#D9B36C]" strokeWidth={1.5} />
                      <span>Spread 0{selectedSpreadIdx + 1}</span>
                    </span>
                    <span className="text-[#D9B36C]">{activeAlbum.subtitle}</span>
                  </div>
                </>
              ) : (
                <div className="text-center p-8 space-y-2">
                  <BookOpen className="w-6 h-6 text-[#D9B36C] mx-auto" strokeWidth={1.5} />
                  <p className="font-mono-code text-xs text-[#898782]">
                    No spreads uploaded for this edition yet
                  </p>
                </div>
              )}
            </div>

            {/* Spread Thumbnails */}
            {activeAlbum.spreads.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {activeAlbum.spreads.map((spreadUrl, idx) => {
                  const isSelected = idx === selectedSpreadIdx;
                  return (
                    <button
                      key={`${spreadUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedSpreadIdx(idx)}
                      aria-label={`View spread ${idx + 1} of ${activeAlbum.title}`}
                      className={`relative aspect-[16/10] overflow-hidden border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#D9B36C]'
                          : 'border-[rgba(244,240,232,0.1)] opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={spreadUrl}
                        alt={`${activeAlbum.title} spread thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Edition Selector & Specifications */}
          <div className="lg:col-span-5 space-y-8">
            <div className="flex flex-wrap gap-2">
              {albums.map((album, idx) => {
                const isSelected = idx === selectedAlbumIdx;
                return (
                  <button
                    key={album.id}
                    type="button"
                    onClick={() => handleSelectAlbum(idx)}
                    className={`px-4 py-2.5 rounded-lg text-xs transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-[#D9B36C] text-[#0A0A0B] border-[#D9B36C] font-semibold'
                        : 'bg-transparent text-[#898782] border-[rgba(244,240,232,0.14)] hover:text-[#F4F0E8]'
                    }`}
                  >
                    {album.title}
                  </button>
                );
              })}
            </div>

            <div className="surface-charcoal p-7 sm:p-8 space-y-6">
              <div className="space-y-2 border-b border-[rgba(244,240,232,0.08)] pb-5">
                <p className="font-mono-code text-xs text-[#D9B36C]">
                  {activeAlbum.subtitle}
                </p>
                <h3 className="font-display text-3xl text-[#F4F0E8]">
                  {activeAlbum.title}
                </h3>
                <p className="text-sm text-[#898782] font-light leading-relaxed pt-1">
                  {activeAlbum.description}
                </p>
              </div>

              <ul className="space-y-3">
                {activeAlbum.specs.map((spec) => (
                  <li
                    key={spec}
                    className="flex items-center gap-3 text-sm text-[#F4F0E8]/90 font-light"
                  >
                    <Check className="w-4 h-4 text-[#D9B36C] shrink-0" strokeWidth={1.5} />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <a
                  href="#contact"
                  className="btn-cinema inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#D9B36C] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs font-medium"
                >
                  <span>Inquire about album design</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
