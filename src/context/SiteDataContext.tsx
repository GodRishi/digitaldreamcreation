import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_FILMS,
  FILM_CATEGORIES,
  ALBUM_DESIGNS,
  STUDIO_INFO,
  SERVICES,
  PROCESS_STEPS,
  FAQ_ITEMS,
} from '../data/studioData';
import type {
  FilmWork,
  AlbumDesign,
  TransformationConfig,
  ServiceItem,
  ProcessStep,
  FaqItem,
} from '../types/studio';

export interface SiteSettings {
  brandName: string;
  editorName: string;
  role: string;
  location: string;
  experienceYears: string;
  filmsEdited: string;
  email: string;
  phone: string;
  whatsapp: string;
  editorImageUrl: string;
  heroEyebrow: string;
  heroTagline: string;
  heroHeadlineLine1: string;
  heroHeadlineLine2: string;
  heroAccentWord: string;
  heroSubheadline: string;
  editorQuote: string;
  editorBio: string;
  services: ServiceItem[];
  processSteps: ProcessStep[];
  faqs: FaqItem[];
}

interface SiteDataContextValue {
  films: FilmWork[];
  categories: string[];
  albums: AlbumDesign[];
  transformation: TransformationConfig;
  settings: SiteSettings;
}

const DEFAULT_TRANSFORMATION: TransformationConfig = {
  rawImageUrl: '/assets/frames/frame-072.webp',
  gradedImageUrl: '/assets/frames/frame-072.webp',
  rawLabel: 'RAW LOG ORIGINAL',
  gradedLabel: 'FINAL FILMIC GRADE',
  caption: '24.00 FPS · 10-BIT 4:2:2',
};

const DEFAULT_SETTINGS: SiteSettings = {
  brandName: STUDIO_INFO.brandName,
  editorName: STUDIO_INFO.editorName,
  role: STUDIO_INFO.role,
  location: STUDIO_INFO.location,
  experienceYears: STUDIO_INFO.experienceYears,
  filmsEdited: STUDIO_INFO.filmsEdited,
  email: STUDIO_INFO.email,
  phone: STUDIO_INFO.phone,
  whatsapp: STUDIO_INFO.whatsapp,
  editorImageUrl: '/assets/images/editor-rishav.jpg',
  heroEyebrow: 'Wedding film editing studio',
  heroTagline: 'Post-production only · 2K mastering',
  heroHeadlineLine1: 'Every moment deserves',
  heroHeadlineLine2: 'to become a',
  heroAccentWord: 'masterpiece',
  heroSubheadline:
    'We transform your supplied wedding footage into cinematic stories through thoughtful editing, refined colour grading, and immersive sound design.',
  editorQuote:
    '“Every cut, colour grade, and sound transition is shaped by hand so the finished film carries genuine emotional weight.”',
  editorBio: `Operating from ${STUDIO_INFO.location}, ${STUDIO_INFO.editorName} is a solo, self-taught film editor with ${STUDIO_INFO.experienceYears} of dedicated post-production experience and ${STUDIO_INFO.filmsEdited} edited films delivered. Every timeline is crafted directly without outsourcing, ensuring consistent visual quality for wedding studios and independent filmmakers.`,
  services: SERVICES,
  processSteps: PROCESS_STEPS,
  faqs: FAQ_ITEMS,
};

const DEFAULT_CATEGORIES = FILM_CATEGORIES.filter((c) => c !== 'All');

const SiteDataContext = createContext<SiteDataContextValue>({
  films: INITIAL_FILMS,
  categories: ['All', ...DEFAULT_CATEGORIES],
  albums: ALBUM_DESIGNS,
  transformation: DEFAULT_TRANSFORMATION,
  settings: DEFAULT_SETTINGS,
});

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [films, setFilms] = useState<FilmWork[]>(INITIAL_FILMS);
  const [categories, setCategories] = useState<string[]>(['All', ...DEFAULT_CATEGORIES]);
  const [albums, setAlbums] = useState<AlbumDesign[]>(ALBUM_DESIGNS);
  const [transformation, setTransformation] =
    useState<TransformationConfig>(DEFAULT_TRANSFORMATION);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const loadSiteData = async () => {
      try {
        const res = await fetch('/api/videos');
        if (!res.ok) return;
        const data = await res.json();

        if (Array.isArray(data.slots) && data.slots.length > 0) {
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

        if (Array.isArray(data.categories)) {
          setCategories(['All', ...data.categories.filter((c: string) => c && c !== 'All')]);
        }

        if (Array.isArray(data.albums)) {
          setAlbums(data.albums);
        }

        if (data.transformation) {
          setTransformation({
            rawImageUrl: data.transformation.rawImageUrl || DEFAULT_TRANSFORMATION.rawImageUrl,
            gradedImageUrl:
              data.transformation.gradedImageUrl || DEFAULT_TRANSFORMATION.gradedImageUrl,
            rawLabel: data.transformation.rawLabel || DEFAULT_TRANSFORMATION.rawLabel,
            gradedLabel: data.transformation.gradedLabel || DEFAULT_TRANSFORMATION.gradedLabel,
            caption: data.transformation.caption || DEFAULT_TRANSFORMATION.caption,
          });
        }

        if (data.siteSettings) {
          setSettings((prev) => ({
            ...prev,
            ...data.siteSettings,
          }));
        }
      } catch {
        // Silent fallback to defaults
      }
    };

    loadSiteData();
  }, []);

  return (
    <SiteDataContext.Provider value={{ films, categories, albums, transformation, settings }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
