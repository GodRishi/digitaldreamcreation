import { isSessionValid, isSameOrigin } from './_lib/adminAuth.js';
import { updateDraftText } from './_lib/videoStore.js';
import { ensureResHelpers } from './_lib/resPolyfill.js';

const ALLOWED_SLOTS = new Set([
  'portfolio-video-1',
  'portfolio-video-2',
  'portfolio-video-3',
  'portfolio-video-4',
  'portfolio-video-5',
  'portfolio-video-6',
]);

function isSafeMediaUrl(val) {
  if (val === undefined || val === null || val === '') return true;
  if (typeof val !== 'string' || val.length > 2048) return false;
  const trimmed = val.trim();
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(val, maxLen = 300) {
  if (val === undefined) return undefined;
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export default async function handler(req, res) {
  ensureResHelpers(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isSameOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden: origin mismatch.' });
  }

  if (!isSessionValid(req)) {
    return res.status(401).json({ error: 'Unauthorized. Session expired or invalid.' });
  }

  try {
    const {
      slotKey,
      title,
      category,
      location,
      duration,
      year,
      tagline,
      videoUrl,
      thumbnailUrl,
    } = req.body || {};

    if (!slotKey || !ALLOWED_SLOTS.has(slotKey)) {
      return res.status(400).json({ error: 'Invalid or missing slotKey.' });
    }

    if (!isSafeMediaUrl(videoUrl) || !isSafeMediaUrl(thumbnailUrl)) {
      return res.status(400).json({ error: 'Invalid media URL scheme.' });
    }

    const updatedSlot = updateDraftText(slotKey, {
      title: sanitizeText(title, 120),
      category: sanitizeText(category, 60),
      location: sanitizeText(location, 120),
      duration: sanitizeText(duration, 30),
      year: sanitizeText(year, 10),
      tagline: sanitizeText(tagline, 400),
      videoUrl: videoUrl !== undefined ? videoUrl.trim() : undefined,
      thumbnailUrl: thumbnailUrl !== undefined ? thumbnailUrl.trim() : undefined,
    });

    return res.status(200).json({
      success: true,
      message: 'Slot metadata saved to working draft.',
      slot: updatedSlot,
    });
  } catch (err) {
    console.error('Error saving draft metadata:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
