import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, X, Clock, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { INITIAL_FILMS, FILM_CATEGORIES } from '../data/studioData';
import type { FilmWork } from '../types/studio';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

function toPlayableEmbedUrl(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  // Convert Google Drive /view or /open links into embeddable /preview URLs
  const driveMatch = trimmed.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }
  return trimmed;
}

export default function SelectedWorks() {
  const [films, setFilms] = useState<FilmWork[]>(INITIAL_FILMS);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [activeModalFilm, setActiveModalFilm] = useState<FilmWork | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // Preload all thumbnails immediately so category switches are instant
    films.forEach((film) => {
      if (film.thumbnail) {
        const img = new Image();
        img.src = film.thumbnail;
      }
    });
  }, [films]);

  useEffect(() => {
    const fetchPublishedVideos = async () => {
      try {
        const res = await fetch('/api/videos');
        if (!res.ok) return;
        const data = await res.json();
        if (data.slots && data.slots.length > 0) {
          setFilms(
            data.slots.map((slot: any, idx: number) => {
              const fallback = INITIAL_FILMS.find((f) => f.slotKey === slot.slotKey);
              return {
                id: fallback?.id ?? idx + 1,
                slotKey: slot.slotKey,
                title: slot.title || fallback?.title || 'Untitled Film',
                category: slot.category || fallback?.category || 'Weddings',
                location: slot.location || fallback?.location || 'Kolkata',
                duration: slot.duration || fallback?.duration || '04:00',
                year: slot.year || fallback?.year || '2024',
                tagline: slot.tagline || fallback?.tagline || '',
                videoUrl: slot.videoUrl || fallback?.videoUrl || '',
                thumbnail: slot.thumbnailUrl || fallback?.thumbnail || '',
              };
            })
          );
        }
      } catch {
        // Silent fallback to curated studio dataset
      }
    };
    fetchPublishedVideos();
  }, []);

  useEffect(() => {
    if (!activeModalFilm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalFilm(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModalFilm]);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.work-reveal', {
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

  const filteredFilms =
    activeTab === 'All' ? films : films.filter((f) => f.category === activeTab);

  const featuredFilm = filteredFilms[0] ?? null;
  const reelFilms = filteredFilms.slice(1);

  const scrollRail = (direction: 'prev' | 'next') => {
    if (!railRef.current) return;
    const offset = direction === 'next' ? 440 : -440;
    railRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 md:px-12 bg-[#0A0A0B] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto space-y-14">
        {/* Header + Category Filter Bar */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 work-reveal">
          <div className="space-y-4">
            <p className="font-mono-code text-xs text-[#D9B36C]">
              Chapter 02 · Screening room
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.04] text-[#F4F0E8]">
              Stories we’ve{' '}
              <span className="text-[#D9B36C]">brought to life</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter films by category"
            className="flex flex-wrap items-center gap-2"
          >
            {FILM_CATEGORIES.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer border ${
                  activeTab === tab
                    ? 'bg-[#D9B36C] text-[#0A0A0B] border-[#D9B36C] font-semibold'
                    : 'bg-transparent text-[#898782] border-[rgba(244,240,232,0.12)] hover:text-[#F4F0E8] hover:border-[rgba(244,240,232,0.3)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {filteredFilms.length === 0 ? (
          <div className="py-20 text-center surface-stage">
            <p className="font-display text-2xl text-[#F4F0E8] mb-2">
              No films published in {activeTab} yet
            </p>
            <p className="text-sm text-[#898782]">
              Select another category or publish a film from the studio manager.
            </p>
          </div>
        ) : (
          <>
            {/* Featured Premiere Screening Card */}
            {featuredFilm && (
              <article className="work-reveal group grid grid-cols-1 lg:grid-cols-12 surface-stage overflow-hidden">
                <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto lg:min-h-[440px] overflow-hidden bg-[#0A0A0B]">
                  <button
                    type="button"
                    onClick={() => setActiveModalFilm(featuredFilm)}
                    aria-label={`Play featured film: ${featuredFilm.title}`}
                    className="w-full h-full block cursor-pointer text-left"
                  >
                    <img
                      key={featuredFilm.id}
                      src={featuredFilm.thumbnail}
                      alt={`${featuredFilm.title} — ${featuredFilm.category} film still`}
                      decoding="async"
                      className="w-full h-full object-cover media-frame-zoom"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/80 via-transparent to-transparent" />
                    <span className="absolute bottom-6 left-6 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg bg-[#D9B36C] text-[#0A0A0B] text-xs font-semibold group-hover:bg-[#E4C382] transition-colors">
                      <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
                      <span>Screen feature</span>
                    </span>
                  </button>
                </div>

                <div className="lg:col-span-5 p-8 sm:p-10 md:p-12 flex flex-col justify-between space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between font-mono-code text-xs text-[#898782]">
                      <span className="text-[#D9B36C] uppercase tracking-[0.12em]">
                        Featured • {featuredFilm.category}
                      </span>
                      <span>{featuredFilm.year}</span>
                    </div>

                    <h3 className="font-display text-3xl sm:text-4xl md:text-5xl text-[#F4F0E8] leading-[1.08]">
                      {featuredFilm.title}
                    </h3>

                    <p className="text-sm sm:text-base text-[#898782] font-light leading-relaxed">
                      {featuredFilm.tagline}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-[rgba(244,240,232,0.08)] flex items-center justify-between text-xs font-mono-code text-[#898782]">
                    <span>{featuredFilm.location}</span>
                    <span className="inline-flex items-center gap-1.5 text-[#F4F0E8]">
                      <Clock className="w-3.5 h-3.5 text-[#D9B36C]" strokeWidth={1.5} />
                      {featuredFilm.duration}
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* Horizontal Filmstrip Rail (Desktop) / Vertical Stack (Mobile) */}
            {reelFilms.length > 0 && (
              <div className="work-reveal space-y-6">
                <div className="flex items-center justify-between">
                  <p className="font-mono-code text-xs text-[#898782] tracking-[0.12em] uppercase">
                    Selected Reels ({reelFilms.length})
                  </p>
                  <div className="hidden md:flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollRail('prev')}
                      aria-label="Scroll reels left"
                      className="w-10 h-10 rounded-full border border-[rgba(244,240,232,0.14)] flex items-center justify-center text-[#F4F0E8] hover:border-[#D9B36C] hover:text-[#D9B36C] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollRail('next')}
                      aria-label="Scroll reels right"
                      className="w-10 h-10 rounded-full border border-[rgba(244,240,232,0.14)] flex items-center justify-center text-[#F4F0E8] hover:border-[#D9B36C] hover:text-[#D9B36C] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <div
                  ref={railRef}
                  className="grid grid-cols-1 md:flex md:overflow-x-auto gap-6 pb-4 snap-x snap-mandatory"
                >
                  {reelFilms.map((film) => (
                    <article
                      key={film.id}
                      className="group surface-stage md:w-[380px] lg:w-[420px] shrink-0 snap-start flex flex-col justify-between overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveModalFilm(film)}
                        aria-label={`Play film: ${film.title}`}
                        className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0B] cursor-pointer block text-left"
                      >
                        <img
                          key={film.id}
                          src={film.thumbnail}
                          alt={`${film.title} — ${film.category} film still`}
                          decoding="async"
                          className="w-full h-full object-cover media-frame-zoom"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/85 via-transparent to-transparent" />
                        <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#0A0A0B]/90 border border-[rgba(244,240,232,0.12)] font-mono-code text-[11px] text-[#F4F0E8] inline-flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-[#D9B36C]" strokeWidth={1.5} />
                          {film.duration}
                        </span>
                      </button>

                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex items-center justify-between font-mono-code text-xs text-[#898782] mb-2">
                            <span className="text-[#D9B36C]">{film.category}</span>
                            <span>{film.year}</span>
                          </div>
                          <h3 className="font-display text-2xl text-[#F4F0E8] group-hover:text-[#D9B36C] transition-colors">
                            {film.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#898782] font-light leading-relaxed mt-2">
                            {film.tagline}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[rgba(244,240,232,0.08)] flex items-center justify-between text-xs text-[#898782]">
                          <span>{film.location}</span>
                          <button
                            type="button"
                            onClick={() => setActiveModalFilm(film)}
                            className="inline-flex items-center gap-1 text-[#F4F0E8] hover:text-[#D9B36C] transition-colors cursor-pointer"
                          >
                            <span>Watch Film</span>
                            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Accessible Screening Modal */}
      {activeModalFilm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-film-title"
          onClick={() => setActiveModalFilm(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-[#0A0A0B]/95 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl bg-[#171717] border border-[rgba(217,179,108,0.3)] overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-[rgba(244,240,232,0.09)] flex items-center justify-between">
              <div>
                <p className="font-mono-code text-xs uppercase tracking-[0.14em] text-[#D9B36C]">
                  {activeModalFilm.category} • {activeModalFilm.year}
                </p>
                <h3
                  id="modal-film-title"
                  className="font-display text-2xl sm:text-3xl text-[#F4F0E8]"
                >
                  {activeModalFilm.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalFilm(null)}
                aria-label="Close video player"
                className="w-11 h-11 rounded-full flex items-center justify-center border border-[rgba(244,240,232,0.14)] text-[#F4F0E8] hover:border-[#D9B36C] hover:text-[#D9B36C] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="relative aspect-[16/9] w-full bg-black">
              {activeModalFilm.videoUrl.includes('youtube.com') ||
              activeModalFilm.videoUrl.includes('vimeo.com') ||
              activeModalFilm.videoUrl.includes('drive.google.com') ? (
                <iframe
                  src={toPlayableEmbedUrl(activeModalFilm.videoUrl)}
                  title={activeModalFilm.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={activeModalFilm.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="px-6 py-5 bg-[#0A0A0B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-[#898782]">{activeModalFilm.tagline}</p>
              <a
                href="#contact"
                onClick={() => setActiveModalFilm(null)}
                className="btn-cinema px-6 py-3 rounded-full bg-[#D9B36C] text-[#0A0A0B] hover:bg-[#E4C382] text-xs font-semibold tracking-[0.08em] uppercase shrink-0 text-center"
              >
                Start Similar Project
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
