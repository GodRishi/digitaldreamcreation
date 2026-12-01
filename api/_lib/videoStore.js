import fs from 'fs';
import path from 'path';

const INITIAL_VIDEO_SLOTS = [
  {
    slotKey: 'portfolio-video-1',
    title: 'Rumela Wedding Trailer',
    category: 'Weddings',
    location: 'Kolkata',
    duration: '04:20',
    year: '2024',
    tagline: 'A traditional Bengali wedding trailer edited around ritual rhythm, rich colour, and intimate family emotion.',
    videoUrl: 'https://drive.google.com/file/d/17GuSQBBX8CdghFW-i7DSy_Zjmu5qdKVa/preview',
    thumbnailUrl: '/assets/images/rumela-wedding-trailer.jpg',
    lastUpdated: 'Initial Release'
  },
  {
    slotKey: 'portfolio-video-2',
    title: 'Anuraj Engagement Trailer',
    category: 'Engagements',
    location: 'Kolkata',
    duration: '02:50',
    year: '2024',
    tagline: 'An intimate engagement trailer shaped with warm filmic colour balance, clean pacing, and lyrical cut transitions.',
    videoUrl: 'https://drive.google.com/file/d/1Ha3hgYidUjmvvgz0Oeqj3dbxtiuMFW1S/preview',
    thumbnailUrl: '/assets/images/anuraj-engagement-trailer.jpg',
    lastUpdated: 'Initial Release'
  },
  {
    slotKey: 'portfolio-video-3',
    title: 'Rohan & Shreya',
    category: 'Engagements',
    location: 'Princep Ghat & Hooghly River, Kolkata',
    duration: '2:50 Min',
    year: '2024',
    tagline: 'Vintage colonial romance framed along Kolkata’s iconic riverfront architecture.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release'
  },
  {
    slotKey: 'portfolio-video-4',
    title: 'Dev & Pooja',
    category: 'Weddings',
    location: 'ITC Sonar, Kolkata',
    duration: '6:10 Min',
    year: '2023',
    tagline: 'Grand royal wedding featuring bespoke orchestral scoring and rich filmic color grading.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release'
  },
  {
    slotKey: 'portfolio-video-5',
    title: 'Karan & Riya',
    category: 'Engagements',
    location: 'Eco Park Glass House, New Town',
    duration: '3:05 Min',
    year: '2023',
    tagline: 'Modern minimalist love story bathed in golden hour reflections and quiet dialogue.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release'
  },
  {
    slotKey: 'portfolio-video-6',
    title: 'Siddharth & Priya',
    category: 'Weddings',
    location: 'The Oberoi Grand, Kolkata',
    duration: '4:45 Min',
    year: '2023',
    tagline: 'Timeless luxury meets vibrant modern festivities under grand courtyard crystal chandeliers.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    thumbnailUrl: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80',
    lastUpdated: 'Initial Release'
  }
];

let storeState = null;

const LOCAL_MANIFEST = path.join(process.cwd(), 'public', 'uploads', 'manifest.json');
const TMP_MANIFEST = path.join('/tmp', 'manifest.json');

function initStore() {
  if (storeState) return storeState;

  let loadedData = null;

  // Try reading from /tmp
  try {
    if (fs.existsSync(TMP_MANIFEST)) {
      const data = fs.readFileSync(TMP_MANIFEST, 'utf8');
      loadedData = JSON.parse(data);
    }
  } catch (e) {}

  // Try reading from local public/uploads/manifest.json
  if (!loadedData) {
    try {
      if (fs.existsSync(LOCAL_MANIFEST)) {
        const data = fs.readFileSync(LOCAL_MANIFEST, 'utf8');
        loadedData = JSON.parse(data);
      }
    } catch (e) {}
  }

  if (loadedData) {
    if (Array.isArray(loadedData)) {
      // Migrate legacy array to new draft/published structure
      storeState = {
        draft: loadedData,
        published: loadedData,
        publishedAt: new Date().toISOString(),
        hasUnpublishedChanges: false
      };
    } else if (loadedData.draft && loadedData.published) {
      storeState = loadedData;
    }
  }

  if (!storeState) {
    storeState = {
      draft: JSON.parse(JSON.stringify(INITIAL_VIDEO_SLOTS)),
      published: JSON.parse(JSON.stringify(INITIAL_VIDEO_SLOTS)),
      publishedAt: new Date().toISOString(),
      hasUnpublishedChanges: false
    };
  }

  return storeState;
}

function persistStore() {
  if (!storeState) return;

  try {
    fs.writeFileSync(TMP_MANIFEST, JSON.stringify(storeState, null, 2));
  } catch (err) {
    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(LOCAL_MANIFEST, JSON.stringify(storeState, null, 2));
    } catch (e) {}
  }
}

export function getVideoSlots(mode = 'public') {
  const store = initStore();

  if (mode === 'admin') {
    return {
      draftSlots: store.draft,
      publishedSlots: store.published,
      hasUnpublishedChanges: store.hasUnpublishedChanges,
      publishedAt: store.publishedAt
    };
  }

  // Public mode: returns published slots ONLY
  return store.published;
}

export function updateDraftMedia(slotKey, newUrl, targetType = 'video') {
  const store = initStore();
  const index = store.draft.findIndex(s => s.slotKey === slotKey);

  const nowStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  if (index !== -1) {
    if (targetType === 'thumbnail') {
      store.draft[index].thumbnailUrl = newUrl;
    } else {
      store.draft[index].videoUrl = newUrl;
    }
    store.draft[index].lastUpdated = nowStr;
  }

  store.hasUnpublishedChanges = true;
  persistStore();
  return store.draft[index];
}

export function updateDraftText(slotKey, textFields) {
  const store = initStore();
  const index = store.draft.findIndex(s => s.slotKey === slotKey);

  const nowStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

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
      thumbnailUrl: textFields.thumbnailUrl !== undefined ? textFields.thumbnailUrl : current.thumbnailUrl,
      lastUpdated: nowStr
    };
  }

  store.hasUnpublishedChanges = true;
  persistStore();
  return store.draft[index];
}

export function publishDraftToLive() {
  const store = initStore();
  store.published = JSON.parse(JSON.stringify(store.draft));
  store.publishedAt = new Date().toISOString();
  store.hasUnpublishedChanges = false;
  persistStore();

  return {
    success: true,
    publishedSlots: store.published,
    publishedAt: store.publishedAt
  };
}
