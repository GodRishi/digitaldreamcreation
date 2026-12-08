import fs from 'fs';
import path from 'path';
import { put, list } from '@vercel/blob';

const MANIFEST_BLOB_PATH = 'studio-manifest.json';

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

const LOCAL_MANIFEST = path.join(process.cwd(), 'public', 'uploads', 'manifest.json');
const TMP_MANIFEST = path.join('/tmp', 'manifest.json');

function defaultStore() {
  return {
    draft: JSON.parse(JSON.stringify(INITIAL_VIDEO_SLOTS)),
    published: JSON.parse(JSON.stringify(INITIAL_VIDEO_SLOTS)),
    draftTransformation: { ...INITIAL_TRANSFORMATION },
    publishedTransformation: { ...INITIAL_TRANSFORMATION },
    publishedAt: new Date().toISOString(),
    hasUnpublishedChanges: false,
  };
}

function normalizeLoadedStore(loadedData) {
  if (!loadedData) return null;
  if (Array.isArray(loadedData)) {
    return {
      draft: loadedData,
      published: loadedData,
      draftTransformation: { ...INITIAL_TRANSFORMATION },
      publishedTransformation: { ...INITIAL_TRANSFORMATION },
      publishedAt: new Date().toISOString(),
      hasUnpublishedChanges: false,
    };
  }
  if (loadedData.draft && loadedData.published) {
    return {
      ...loadedData,
      draftTransformation: loadedData.draftTransformation || { ...INITIAL_TRANSFORMATION },
      publishedTransformation:
        loadedData.publishedTransformation || { ...INITIAL_TRANSFORMATION },
    };
  }
  return null;
}

async function loadStore() {
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;

  // 1. Production / Vercel Blob: shared across all serverless containers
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

  // 2. Local filesystem fallback (dev mode)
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
      draftTransformation: store.draftTransformation,
      publishedTransformation: store.publishedTransformation,
      hasUnpublishedChanges: store.hasUnpublishedChanges,
      publishedAt: store.publishedAt,
    };
  }

  return {
    slots: store.published,
    transformation: store.publishedTransformation,
  };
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
  const newSlot = {
    slotKey: nextSlotKey,
    title: fields.title || `New Film #${maxNum + 1}`,
    category: fields.category || 'Weddings',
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

export async function updateDraftMedia(slotKey, newUrl, targetType = 'video') {
  const store = await loadStore();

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

export async function publishDraftToLive() {
  const store = await loadStore();
  store.published = JSON.parse(JSON.stringify(store.draft));
  store.publishedTransformation = JSON.parse(JSON.stringify(store.draftTransformation));
  store.publishedAt = new Date().toISOString();
  store.hasUnpublishedChanges = false;
  await persistStore(store);

  return {
    success: true,
    publishedSlots: store.published,
    publishedTransformation: store.publishedTransformation,
    publishedAt: store.publishedAt,
  };
}
