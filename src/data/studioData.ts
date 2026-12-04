import type {
  FilmWork,
  ServiceItem,
  TransformationStage,
  ProcessStep,
  PhilosophyPillar,
  FaqItem,
  AlbumDesign,
} from '../types/studio';

export const STUDIO_INFO = {
  brandName: 'Digital Dream Creation',
  editorName: 'Rishav Saha',
  role: 'Founder & Lead Film Editor',
  location: 'Durganagar, Kolkata, West Bengal',
  experienceYears: '2+ Years',
  filmsEdited: '50+',
  email: 'saharishav.1940@gmail.com',
  phone: '+91 62916 45907',
  whatsapp: '+91 93393 16872',
  positioning:
    'A dedicated wedding film editing and post-production studio transforming supplied raw footage into emotionally resonant cinematic films.',
};

export const CRAFT_PILLARS = [
  {
    code: '01',
    label: 'Storytelling & Structure',
    detail: 'Shaping multi-camera raw footage into a deliberate dramatic arc.',
  },
  {
    code: '02',
    label: 'Music & Cut Pacing',
    detail: 'Rhythmic editing timed to emotional beats, vows, and ambient pauses.',
  },
  {
    code: '03',
    label: 'Colour Grading',
    detail: 'Camera-matched filmic colour pipelines built for natural skin tones.',
  },
  {
    code: '04',
    label: 'Sound Design & Mastering',
    detail: 'Clean dialogue sync, layered room tone, and calibrated 2K mastering.',
  },
];

export const INITIAL_FILMS: FilmWork[] = [
  {
    id: 1,
    slotKey: 'portfolio-video-1',
    title: 'Rumela Wedding Trailer',
    category: 'Weddings',
    location: 'Kolkata',
    duration: '04:20',
    thumbnail: '/assets/images/rumela-wedding-trailer.jpg',
    videoUrl: 'https://drive.google.com/file/d/17GuSQBBX8CdghFW-i7DSy_Zjmu5qdKVa/preview',
    tagline:
      'A traditional Bengali wedding trailer edited around ritual rhythm, rich colour, and intimate family emotion.',
    year: '2024',
  },
  {
    id: 2,
    slotKey: 'portfolio-video-2',
    title: 'Anuraj Engagement Trailer',
    category: 'Engagements',
    location: 'Kolkata',
    duration: '02:50',
    thumbnail: '/assets/images/anuraj-engagement-trailer.jpg',
    videoUrl: 'https://drive.google.com/file/d/1Ha3hgYidUjmvvgz0Oeqj3dbxtiuMFW1S/preview',
    tagline:
      'An intimate engagement trailer shaped with warm filmic colour balance, clean pacing, and lyrical cut transitions.',
    year: '2024',
  },
  {
    id: 3,
    slotKey: 'portfolio-video-3',
    title: 'Rohan & Shreya',
    category: 'Engagements',
    location: 'Princep Ghat',
    duration: '02:50',
    thumbnail:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    tagline:
      'Riverfront engagement story graded with warm filmic contrast and lyrical cut transitions.',
    year: '2024',
  },
  {
    id: 4,
    slotKey: 'portfolio-video-4',
    title: 'Dev & Pooja',
    category: 'Weddings',
    location: 'Kolkata',
    duration: '06:10',
    thumbnail:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    tagline:
      'Multi-day wedding feature structured for emotional momentum from quiet morning prep to evening reception.',
    year: '2023',
  },
  {
    id: 5,
    slotKey: 'portfolio-video-5',
    title: 'Karan & Riya',
    category: 'Engagements',
    location: 'New Town',
    duration: '03:05',
    thumbnail:
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    tagline:
      'Minimalist pre-wedding edit built around natural movement, soft highlights, and clean pacing.',
    year: '2023',
  },
  {
    id: 6,
    slotKey: 'portfolio-video-6',
    title: 'Siddharth & Priya',
    category: 'Weddings',
    location: 'Kolkata',
    duration: '04:45',
    thumbnail:
      'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    tagline:
      'Grand celebration distilled into a crisp highlight film balancing ceremony depth and dance-floor energy.',
    year: '2023',
  },
];

export const FILM_CATEGORIES = [
  'All',
  'Weddings',
  'Engagements',
  'Rice Ceremony',
  'Birthday Celebrations',
] as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'highlight-films',
    index: '01',
    title: 'Cinematic Highlight Films',
    summary:
      'Narrative-driven 4 to 8 minute highlight films shaped around emotion, rhythm, and visual continuity.',
    clientProvides: 'Multi-cam raw wedding footage, ceremony audio, and music preferences.',
    studioDelivers:
      '2K colour-graded master film, clean dialogue sync, and licensed soundtrack pacing.',
    value: 'Turns hours of unedited coverage into a shareable signature film for your studio.',
  },
  {
    id: 'full-feature',
    index: '02',
    title: 'Full Wedding Feature Edits',
    summary:
      'Chronological and atmospheric long-form edits preserving every ceremony, vow, and family toast with editorial restraint.',
    clientProvides: 'Full-day camera cards or proxy media with event timeline notes.',
    studioDelivers:
      'Complete multi-chapter feature film with balanced pacing and cohesive colour.',
    value: 'Gives couples a complete archival film without sacrificing narrative flow.',
  },
  {
    id: 'colour-grading',
    index: '03',
    title: 'Colour Grading & Look Development',
    summary:
      'Camera-matched colour pipelines tailored for Indian skin tones, vibrant bridal textiles, and low-light receptions.',
    clientProvides: 'Log, RAW, or Rec.709 camera originals across Sony, Canon, or RED profiles.',
    studioDelivers:
      'Consistent scene-to-scene colour harmony with filmic contrast and skin protection.',
    value: 'Unifies mixed camera bodies into one unmistakable cinematic look.',
  },
  {
    id: 'story-structuring',
    index: '04',
    title: 'Storytelling & Film Structuring',
    summary:
      'Thoughtful timeline architecture that weaves ceremonies, glances, and speeches into an emotional arc.',
    clientProvides: 'Raw clips, vows, speeches, and creative brief.',
    studioDelivers:
      'Structured narrative cut with intentional openings, builds, and quiet resolutions.',
    value: 'Elevates raw event coverage into storytelling that holds viewer attention.',
  },
  {
    id: 'social-edits',
    index: '05',
    title: 'Social Media & Teaser Edits',
    summary:
      'Vertical and widescreen teasers paced for modern release cycles without losing filmic dignity.',
    clientProvides: 'Highlight selects or full wedding footage.',
    studioDelivers: '60 to 90 second teaser cuts formatted for reels and studio showcases.',
    value: 'Helps filmmakers deliver fast previews while the full feature is in post-production.',
  },
];

export const TRANSFORMATION_STAGES: TransformationStage[] = [
  {
    step: '01',
    timecode: '00:00:00:00',
    title: 'Raw Footage Ingest',
    detail:
      'Multi-camera cards, log profiles, and ceremony recordings are organised, backed up, and synced cleanly.',
  },
  {
    step: '02',
    timecode: '00:01:14:08',
    title: 'Story Selection',
    detail:
      'Every reel is reviewed frame by frame to isolate authentic glances, candid laughter, and quiet emotional beats.',
  },
  {
    step: '03',
    timecode: '00:02:40:19',
    title: 'Film Structure & Pacing',
    detail:
      'Selected moments are sequenced into a cohesive dramatic arc with music cues and rhythmic cut timing.',
  },
  {
    step: '04',
    timecode: '00:03:52:04',
    title: 'Colour Grading',
    detail:
      'Cameras are matched and sculpted for natural skin tones, deep obsidian shadows, and warm champagne highlights.',
  },
  {
    step: '05',
    timecode: '00:04:18:11',
    title: 'Audio & Sound Design',
    detail:
      'Vows, ambient room tone, and musical transitions are balanced so every word and breath lands clearly.',
  },
  {
    step: '06',
    timecode: '00:04:45:00',
    title: 'Final Cinematic Master',
    detail:
      'Delivered in calibrated 2K master formats ready for your clients, portfolio, and archival keepsakes.',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Project Enquiry',
    description:
      'Share your project scope, footage volume, deliverable format, and target timeline through our enquiry brief.',
  },
  {
    number: '02',
    title: 'Footage & Brief Received',
    description:
      'Upload raw camera originals or smart proxies via your preferred cloud transfer alongside music and style notes.',
  },
  {
    number: '03',
    title: 'Story Planning & Editing',
    description:
      'Rishav personally builds the narrative assembly, cut rhythm, audio sync, and bespoke colour grade.',
  },
  {
    number: '04',
    title: 'Review & Revisions',
    description:
      'Inspect the private screening link and share timecoded notes so every detail aligns with your studio vision.',
  },
  {
    number: '05',
    title: 'Final Master Delivery',
    description:
      'Receive your final colour-graded 2K deliverables and optional social teasers ready for client presentation.',
  },
];

export const PHILOSOPHY_PILLARS: PhilosophyPillar[] = [
  {
    code: '01',
    title: 'Emotion-First Storytelling',
    body: 'Techniques serve feeling, never the other way around. Every cut earns its place by deepening the human story.',
  },
  {
    code: '02',
    title: 'Consistent Visual Quality',
    body: 'Whether footage arrives from one camera or four, every scene is balanced into a single cohesive filmic grade.',
  },
  {
    code: '03',
    title: 'Attention to Every Frame',
    body: 'No rushed assembly lines or outsourced junior handoffs. Every timeline is crafted directly by one dedicated editor.',
  },
  {
    code: '04',
    title: 'Collaborative Post-Production',
    body: 'Designed as a quiet, reliable creative partner for wedding filmmakers, photographers, and production houses.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Do you offer wedding film editing only, or on-location filming as well?',
    a: 'Digital Dream Creation is exclusively an editing and post-production studio. We do not travel to events to film; instead, we partner with wedding filmmakers, photographers, and studios to edit their supplied footage into finished cinematic films.',
  },
  {
    q: 'What footage and files should clients provide?',
    a: 'You can provide camera originals, ProRes/DNxHD proxies, ceremony audio recordings, and any preferred music tracks or style references along with a brief timeline of the event.',
  },
  {
    q: 'What editing services are available?',
    a: 'We craft Cinematic Highlight Films, Full Wedding Features, Engagement & Pre-Wedding edits, Rice Ceremony & Birthday Celebration films, Colour Grading, and Social Media Teasers.',
  },
  {
    q: 'How does the editing process work?',
    a: 'Once you submit an enquiry and share your footage via cloud transfer, we align on the story direction, build the full edit and colour grade, share a private review link for your feedback, and deliver the final 2K masters.',
  },
  {
    q: 'How are revisions handled?',
    a: 'Every project includes a structured review stage using timecoded feedback so pacing tweaks, clip swaps, or colour refinements are handled smoothly before final export.',
  },
  {
    q: 'What file formats do you accept and deliver?',
    a: 'We accept all major camera formats (Sony XAVC/S-Log, Canon C-Log/RAW, RED, Blackmagic, Panasonic, DJI) and deliver calibrated H.264/H.265 2K masters or ProRes files upon request.',
  },
  {
    q: 'How can studios or independent creators start a project?',
    a: 'Use the project enquiry form below with your footage details and expected deliverables, or reach out directly via email to schedule your edit slot.',
  },
];

export const ALBUM_DESIGNS: AlbumDesign[] = [
  {
    id: 'heritage-leather',
    title: 'The Royal Heritage Client Album',
    subtitle: 'Custom Italian Leather · Embossed Gold Foil Stamping',
    description:
      'A bespoke 40-page lay-flat wedding album custom-designed for wedding studios and couples. Crafted with heavyweight archival photographic paper and clean editorial spread pacing.',
    spreads: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
    ],
    specs: [
      'Seamless Lay-Flat Spines',
      'Archival Flush-Mount Photographic Paper',
      'Custom Monogram Foil Stamping',
      'Velvet-Lined Presentation Box',
    ],
  },
  {
    id: 'celebration-silk',
    title: 'The Celebration & Keepsake Book',
    subtitle: 'Luxury Textured Velvet · Gold Monogram Details',
    description:
      'Editorial photobook layouts for engagement, rice ceremony, and family celebrations. Designed with generous whitespace, colour-calibrated spreads, and timeless sequence flow.',
    spreads: [
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80',
    ],
    specs: [
      'Textured Velvet Cover Binding',
      'Lustre Archival Colour Calibration',
      'Custom Editorial Spread Layouts',
      'Matching Presentation Storage Case',
    ],
  },
];

