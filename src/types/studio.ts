export interface FilmWork {
  id: number | string;
  slotKey: string;
  title: string;
  category: 'Weddings' | 'Engagements' | 'Rice Ceremony' | 'Birthday Celebrations' | string;
  location: string;
  duration: string;
  thumbnail: string;
  videoUrl: string;
  tagline: string;
  year: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  clientProvides: string;
  studioDelivers: string;
  value: string;
}

export interface TransformationStage {
  step: string;
  timecode: string;
  title: string;
  detail: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface PhilosophyPillar {
  code: string;
  title: string;
  body: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface AlbumDesign {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  spreads: string[];
  specs: string[];
}

export interface TransformationConfig {
  rawImageUrl: string;
  gradedImageUrl: string;
  rawLabel: string;
  gradedLabel: string;
  caption: string;
}

