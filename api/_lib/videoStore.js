import fs from 'fs';
import path from 'path';
import { put, list } from '@vercel/blob';

const MANIFEST_BLOB_PATH = 'studio-manifest.json';

const INITIAL_CATEGORIES = [
  'Weddings',
  'Engagements',
  'Rice Ceremony',
  'Birthday Celebrations',
];

const INITIAL_VIDEO_SLOTS = [
  {
    slotKey: 'portfolio-video-1',
    title: 'Rumela Wedding Trailer',
    category: 'Weddings',
    location: 'Kolkata',
    duration: '04:20',
    year: '2024',
    tagline:
      'A traditional Bengali wedding trailer edited around ritual rhythm, rich colour, and intimate family emotion.',
    videoUrl: 'https://drive.google.com/file/d/17GuSQBBX8CdghFW-i7DSy_Zjmu5qdKVa/preview',
    thumbnailUrl: '/assets/images/rumela-wedding-trailer.jpg',
    lastUpdated: 'Initial Release',
  },
  {
    slotKey: 'portfolio-video-2',
    title: 'Anuraj Engagement Trailer',
    category: 'Engagements',
    location: 'Kolkata',
    duration: '02:50',
    year: '2024',
    tagline:
      'An intimate engagement trailer shaped with warm filmic colour balance, clean pacing, and lyrical cut transitions.',
    videoUrl: 'https://drive.google.com/file/d/1Ha3hgYidUjmvvgz0Oeqj3dbxtiuMFW1S/preview',
    thumbnailUrl: '/assets/images/anuraj-engagement-trailer.jpg',
    lastUpdated: 'Initial Release',
  },
  {
    slotKey: 'portfolio-video-3',
    title: 'Rohan & Shreya',
    category: 'Engagements',
    location: 'Princep Ghat & Hooghly River, Kolkata',
    duration: '02:50',
    year: '2024',
    tagline: 'Vintage colonial romance framed along Kolkata’s iconic riverfront architecture.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release',
  },
  {
    slotKey: 'portfolio-video-4',
    title: 'Dev & Pooja',
    category: 'Weddings',
    location: 'ITC Sonar, Kolkata',
    duration: '06:10',
    year: '2023',
    tagline: 'Grand royal wedding featuring bespoke orchestral scoring and rich filmic color grading.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release',
  },
  {
    slotKey: 'portfolio-video-5',
    title: 'Karan & Riya',
    category: 'Engagements',
    location: 'Eco Park Glass House, New Town',
    duration: '03:05',
    year: '2023',
    tagline: 'Modern minimalist love story bathed in golden hour reflections and quiet dialogue.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release',
  },
  {
    slotKey: 'portfolio-video-6',
    title: 'Siddharth & Priya',
    category: 'Weddings',
    location: 'The Oberoi Grand, Kolkata',
    duration: '04:45',
    year: '2023',
    tagline:
      'Timeless luxury meets vibrant modern festivities under grand courtyard crystal chandeliers.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release',
  },
];

const INITIAL_TRANSFORMATION = {
  rawImageUrl: '/assets/frames/frame-072.webp',
  gradedImageUrl: '/assets/frames/frame-072.webp',
  rawLabel: 'RAW LOG ORIGINAL',
  gradedLabel: 'FINAL FILMIC GRADE',
  caption: '24.00 FPS · 10-BIT 4:2:2',
};

const INITIAL_ALBUMS = [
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

const INITIAL_SITE_SETTINGS = {
  brandName: 'Digital Dream Creation',
  editorName: 'Rishav Saha',
  role: 'Founder & Lead Film Editor',
  location: 'Durganagar, Kolkata, West Bengal',
  experienceYears: '2+ Years',
  filmsEdited: '50+',
  email: 'saharishav.1940@gmail.com',
  phone: '+91 62916 45907',
  whatsapp: '+91 93393 16872',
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
  editorBio:
    'Operating from Durganagar, Kolkata, West Bengal, Rishav Saha is a solo, self-taught film editor with 2+ Years of dedicated post-production experience and 50+ edited films delivered. Every timeline is crafted directly without outsourcing, ensuring consistent visual quality for wedding studios and independent filmmakers.',
  services: [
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
      studioDelivers: 'Complete multi-chapter feature film with balanced pacing and cohesive colour.',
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
  ],
  processSteps: [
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
  ],
  faqs: [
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
  ],
};

const LOCAL_MANIFEST = path.join(process.cwd(), 'public', 'uploads', 'manifest.json');
const TMP_MANIFEST = path.join('/tmp', 'manifest.json');

function defaultStore() {
  return {
    draft: JSON.parse(JSON.stringify(INITIAL_VIDEO_SLOTS)),
    published: JSON.parse(JSON.stringify(INITIAL_VIDEO_SLOTS)),
    draftCategories: [...INITIAL_CATEGORIES],
    publishedCategories: [...INITIAL_CATEGORIES],
    draftTransformation: { ...INITIAL_TRANSFORMATION },
    publishedTransformation: { ...INITIAL_TRANSFORMATION },
    draftAlbums: JSON.parse(JSON.stringify(INITIAL_ALBUMS)),
    publishedAlbums: JSON.parse(JSON.stringify(INITIAL_ALBUMS)),
    draftSettings: JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS)),
    publishedSettings: JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS)),
    publishedAt: new Date().toISOString(),
    hasUnpublishedChanges: false,
  };
}

function normalizeLoadedStore(loadedData) {
  if (!loadedData) return null;
  if (Array.isArray(loadedData)) {
    const def = defaultStore();
    return { ...def, draft: loadedData, published: loadedData };
  }
  if (loadedData.draft && loadedData.published) {
    return {
      ...loadedData,
      draftCategories: Array.isArray(loadedData.draftCategories)
        ? loadedData.draftCategories
        : [...INITIAL_CATEGORIES],
      publishedCategories: Array.isArray(loadedData.publishedCategories)
        ? loadedData.publishedCategories
        : [...INITIAL_CATEGORIES],
      draftTransformation: loadedData.draftTransformation || { ...INITIAL_TRANSFORMATION },
      publishedTransformation:
        loadedData.publishedTransformation || { ...INITIAL_TRANSFORMATION },
      draftAlbums: Array.isArray(loadedData.draftAlbums)
        ? loadedData.draftAlbums
        : JSON.parse(JSON.stringify(INITIAL_ALBUMS)),
      publishedAlbums: Array.isArray(loadedData.publishedAlbums)
        ? loadedData.publishedAlbums
        : JSON.parse(JSON.stringify(INITIAL_ALBUMS)),
      draftSettings: {
        ...JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS)),
        ...(loadedData.draftSettings || {}),
      },
      publishedSettings: {
        ...JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS)),
        ...(loadedData.publishedSettings || {}),
      },
    };
  }
  return null;
}

async function loadStore() {
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;

  if (blobToken) {
    try {
      const { blobs } = await list({ prefix: MANIFEST_BLOB_PATH, limit: 5, token: blobToken });
      const manifestBlob = blobs.find((b) => b.pathname === MANIFEST_BLOB_PATH);
      if (manifestBlob) {
        const res = await fetch(`${manifestBlob.url}?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const parsed = await res.json();
          const normalized = normalizeLoadedStore(parsed);
          if (normalized) return normalized;
        }
      }
    } catch (err) {
      console.error('Error loading manifest from Vercel Blob:', err);
    }
  }

  try {
    if (fs.existsSync(LOCAL_MANIFEST)) {
      const data = fs.readFileSync(LOCAL_MANIFEST, 'utf8');
      const normalized = normalizeLoadedStore(JSON.parse(data));
      if (normalized) return normalized;
    }
  } catch (e) {}

  try {
    if (fs.existsSync(TMP_MANIFEST)) {
      const data = fs.readFileSync(TMP_MANIFEST, 'utf8');
      const normalized = normalizeLoadedStore(JSON.parse(data));
      if (normalized) return normalized;
    }
  } catch (e) {}

  return defaultStore();
}

async function persistStore(store) {
  if (!store) return;
  const serialized = JSON.stringify(store, null, 2);
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;

  if (blobToken) {
    await put(MANIFEST_BLOB_PATH, serialized, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0,
      token: blobToken,
    });
    return;
  }

  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_MANIFEST, serialized);
  } catch {
    try {
      fs.writeFileSync(TMP_MANIFEST, serialized);
    } catch (e) {}
  }
}

function formatNow() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function getVideoSlots(mode = 'public') {
  const store = await loadStore();

  if (mode === 'admin') {
    return {
      draftSlots: store.draft,
      publishedSlots: store.published,
      draftCategories: store.draftCategories,
      publishedCategories: store.publishedCategories,
      draftTransformation: store.draftTransformation,
      publishedTransformation: store.publishedTransformation,
      draftAlbums: store.draftAlbums,
      publishedAlbums: store.publishedAlbums,
      draftSettings: store.draftSettings,
      publishedSettings: store.publishedSettings,
      hasUnpublishedChanges: store.hasUnpublishedChanges,
      publishedAt: store.publishedAt,
    };
  }

  return {
    slots: store.published,
    categories: store.publishedCategories,
    transformation: store.publishedTransformation,
    albums: store.publishedAlbums,
    siteSettings: store.publishedSettings,
  };
}

export async function updateDraftCategories(categories) {
  const store = await loadStore();
  const cleaned = Array.from(
    new Set(
      (Array.isArray(categories) ? categories : [])
        .map((c) => String(c).trim())
        .filter((c) => c && c.toLowerCase() !== 'all')
    )
  ).slice(0, 20);
  store.draftCategories = cleaned;
  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draftCategories;
}

export async function updateDraftSettings(settingsPatch) {
  const store = await loadStore();
  store.draftSettings = {
    ...store.draftSettings,
    ...settingsPatch,
  };
  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draftSettings;
}

export async function addDraftSlot(fields = {}) {
  const store = await loadStore();

  let maxNum = 0;
  for (const s of store.draft) {
    const match = String(s.slotKey).match(/^portfolio-video-(\d+)$/);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }

  const nextSlotKey = `portfolio-video-${maxNum + 1}`;
  const defaultCat = store.draftCategories[0] || 'Weddings';
  const newSlot = {
    slotKey: nextSlotKey,
    title: fields.title || `New Film #${maxNum + 1}`,
    category: fields.category || defaultCat,
    location: fields.location || 'Kolkata',
    duration: fields.duration || '04:00',
    year: fields.year || String(new Date().getFullYear()),
    tagline: fields.tagline || 'Cinematic wedding film edited and graded by Digital Dream Creation.',
    videoUrl: fields.videoUrl || '',
    thumbnailUrl:
      fields.thumbnailUrl ||
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: formatNow(),
  };

  store.draft.push(newSlot);
  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return newSlot;
}

export async function deleteDraftSlot(slotKey) {
  const store = await loadStore();
  if (store.draft.length <= 1) {
    return null;
  }
  const nextDraft = store.draft.filter((s) => s.slotKey !== slotKey);
  if (nextDraft.length === store.draft.length) {
    return null;
  }
  store.draft = nextDraft;
  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draft;
}

export async function updateDraftMedia(slotKey, newUrl, targetType = 'video') {
  const store = await loadStore();

  if (slotKey === 'editor-portrait') {
    store.draftSettings.editorImageUrl = newUrl;
    store.hasUnpublishedChanges = true;
    await persistStore(store);
    return { editorImageUrl: newUrl };
  }

  if (slotKey === 'transformation-raw') {
    store.draftTransformation.rawImageUrl = newUrl;
    store.hasUnpublishedChanges = true;
    await persistStore(store);
    return store.draftTransformation;
  }

  if (slotKey === 'transformation-graded') {
    store.draftTransformation.gradedImageUrl = newUrl;
    store.hasUnpublishedChanges = true;
    await persistStore(store);
    return store.draftTransformation;
  }

  const albumMatch = String(slotKey).match(/^album-(\d+)-spread-(\d+)$/);
  if (albumMatch) {
    const albumIdx = Number(albumMatch[1]);
    const spreadIdx = Number(albumMatch[2]);
    if (store.draftAlbums[albumIdx] && Array.isArray(store.draftAlbums[albumIdx].spreads)) {
      if (spreadIdx >= store.draftAlbums[albumIdx].spreads.length) {
        store.draftAlbums[albumIdx].spreads.push(newUrl);
      } else {
        store.draftAlbums[albumIdx].spreads[spreadIdx] = newUrl;
      }
      store.hasUnpublishedChanges = true;
      await persistStore(store);
      return { albumIndex: albumIdx, album: store.draftAlbums[albumIdx] };
    }
  }

  const index = store.draft.findIndex((s) => s.slotKey === slotKey);

  if (index !== -1) {
    if (targetType === 'thumbnail') {
      store.draft[index].thumbnailUrl = newUrl;
    } else {
      store.draft[index].videoUrl = newUrl;
    }
    store.draft[index].lastUpdated = formatNow();
  }

  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draft[index];
}

export async function updateDraftText(slotKey, textFields) {
  const store = await loadStore();
  const index = store.draft.findIndex((s) => s.slotKey === slotKey);

  if (index !== -1) {
    const current = store.draft[index];
    store.draft[index] = {
      ...current,
      title: textFields.title !== undefined ? textFields.title : current.title,
      category: textFields.category !== undefined ? textFields.category : current.category,
      location: textFields.location !== undefined ? textFields.location : current.location,
      duration: textFields.duration !== undefined ? textFields.duration : current.duration,
      year: textFields.year !== undefined ? textFields.year : current.year,
      tagline: textFields.tagline !== undefined ? textFields.tagline : current.tagline,
      videoUrl: textFields.videoUrl !== undefined ? textFields.videoUrl : current.videoUrl,
      thumbnailUrl:
        textFields.thumbnailUrl !== undefined ? textFields.thumbnailUrl : current.thumbnailUrl,
      lastUpdated: formatNow(),
    };
  }

  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draft[index];
}

export async function updateDraftTransformation(fields) {
  const store = await loadStore();
  const current = store.draftTransformation || { ...INITIAL_TRANSFORMATION };
  store.draftTransformation = {
    rawImageUrl: fields.rawImageUrl !== undefined ? fields.rawImageUrl : current.rawImageUrl,
    gradedImageUrl:
      fields.gradedImageUrl !== undefined ? fields.gradedImageUrl : current.gradedImageUrl,
    rawLabel: fields.rawLabel !== undefined ? fields.rawLabel : current.rawLabel,
    gradedLabel: fields.gradedLabel !== undefined ? fields.gradedLabel : current.gradedLabel,
    caption: fields.caption !== undefined ? fields.caption : current.caption,
  };
  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draftTransformation;
}

export async function addDraftAlbum(fields = {}) {
  const store = await loadStore();
  const nextNum = store.draftAlbums.length + 1;
  const newAlbum = {
    id: `album-${Date.now()}`,
    title: fields.title || `Custom Album Edition 0${nextNum}`,
    subtitle: fields.subtitle || 'Lay-Flat Archival Photobook · Custom Spreads',
    description:
      fields.description ||
      'Custom wedding photobook designed with balanced spread pacing and colour-calibrated archival printing.',
    spreads: Array.isArray(fields.spreads) ? fields.spreads : [],
    specs: Array.isArray(fields.specs)
      ? fields.specs
      : [
          'Seamless Lay-Flat Spines',
          'Archival Flush-Mount Paper',
          'Custom Editorial Spread Layouts',
        ],
  };
  store.draftAlbums.push(newAlbum);
  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return newAlbum;
}

export async function deleteDraftAlbum(albumIndex) {
  const store = await loadStore();
  const idx = Number(albumIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= store.draftAlbums.length) {
    return null;
  }
  store.draftAlbums.splice(idx, 1);
  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draftAlbums;
}

export async function updateDraftAlbum(albumIndex, fields) {
  const store = await loadStore();
  const idx = Number(albumIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= store.draftAlbums.length) {
    return null;
  }

  const current = store.draftAlbums[idx];
  store.draftAlbums[idx] = {
    ...current,
    title: fields.title !== undefined ? fields.title : current.title,
    subtitle: fields.subtitle !== undefined ? fields.subtitle : current.subtitle,
    description: fields.description !== undefined ? fields.description : current.description,
    spreads: Array.isArray(fields.spreads) ? fields.spreads : current.spreads,
  };

  store.hasUnpublishedChanges = true;
  await persistStore(store);
  return store.draftAlbums[idx];
}

export async function publishDraftToLive() {
  const store = await loadStore();
  store.published = JSON.parse(JSON.stringify(store.draft));
  store.publishedCategories = [...store.draftCategories];
  store.publishedTransformation = JSON.parse(JSON.stringify(store.draftTransformation));
  store.publishedAlbums = JSON.parse(JSON.stringify(store.draftAlbums));
  store.publishedSettings = JSON.parse(JSON.stringify(store.draftSettings));
  store.publishedAt = new Date().toISOString();
  store.hasUnpublishedChanges = false;
  await persistStore(store);

  return {
    success: true,
    publishedSlots: store.published,
    publishedCategories: store.publishedCategories,
    publishedTransformation: store.publishedTransformation,
    publishedAlbums: store.publishedAlbums,
    publishedSettings: store.publishedSettings,
    publishedAt: store.publishedAt,
  };
}
