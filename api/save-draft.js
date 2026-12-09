import { isSessionValid, isSameOrigin } from './_lib/adminAuth.js';
import {
  updateDraftText,
  addDraftSlot,
  deleteDraftSlot,
  updateDraftTransformation,
  updateDraftAlbum,
  addDraftAlbum,
  deleteDraftAlbum,
} from './_lib/videoStore.js';
import { ensureResHelpers } from './_lib/resPolyfill.js';

const SLOT_KEY_REGEX = /^portfolio-video-[1-9]\d*$/;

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
    const body = req.body || {};
    const { action } = body;

    // 1. Add a new portfolio video slot
    if (action === 'add') {
      const { title, category, location, duration, year, tagline, videoUrl, thumbnailUrl } = body;
      if (!isSafeMediaUrl(videoUrl) || !isSafeMediaUrl(thumbnailUrl)) {
        return res.status(400).json({ error: 'Invalid media URL scheme.' });
      }
      const newSlot = await addDraftSlot({
        title: sanitizeText(title, 120),
        category: sanitizeText(category, 60),
        location: sanitizeText(location, 120),
        duration: sanitizeText(duration, 30),
        year: sanitizeText(year, 10),
        tagline: sanitizeText(tagline, 400),
        videoUrl: videoUrl !== undefined ? String(videoUrl).trim() : '',
        thumbnailUrl: thumbnailUrl !== undefined ? String(thumbnailUrl).trim() : undefined,
      });
      return res.status(200).json({
        success: true,
        message: 'New video slot added to working draft.',
        slot: newSlot,
      });
    }

    // 1b. Delete a portfolio video slot
    if (action === 'delete') {
      const { slotKey } = body;
      if (!slotKey || !SLOT_KEY_REGEX.test(slotKey)) {
        return res.status(400).json({ error: 'Invalid slotKey.' });
      }
      const remaining = await deleteDraftSlot(slotKey);
      if (!remaining) {
        return res.status(400).json({ error: 'Cannot delete slot (at least one slot must remain).' });
      }
      return res.status(200).json({
        success: true,
        message: 'Video slot removed from working draft.',
        slots: remaining,
      });
    }

    // 2. Update Before & After Transformation section
    if (action === 'update-transformation') {
      const { rawImageUrl, gradedImageUrl, rawLabel, gradedLabel, caption } = body;
      if (!isSafeMediaUrl(rawImageUrl) || !isSafeMediaUrl(gradedImageUrl)) {
        return res.status(400).json({ error: 'Invalid image URL scheme.' });
      }
      const updated = await updateDraftTransformation({
        rawImageUrl: rawImageUrl !== undefined ? String(rawImageUrl).trim() : undefined,
        gradedImageUrl: gradedImageUrl !== undefined ? String(gradedImageUrl).trim() : undefined,
        rawLabel: sanitizeText(rawLabel, 60),
        gradedLabel: sanitizeText(gradedLabel, 60),
        caption: sanitizeText(caption, 80),
      });
      return res.status(200).json({
        success: true,
        message: 'Before & After section saved to working draft.',
        transformation: updated,
      });
    }

    // 3a. Add a new Album section
    if (action === 'add-album') {
      const { title, subtitle, description, spreads } = body;
      if (Array.isArray(spreads) && spreads.some((u) => !isSafeMediaUrl(u))) {
        return res.status(400).json({ error: 'Invalid album spread URL scheme.' });
      }
      const newAlbum = await addDraftAlbum({
        title: sanitizeText(title, 120),
        subtitle: sanitizeText(subtitle, 160),
        description: sanitizeText(description, 500),
        spreads: Array.isArray(spreads)
          ? spreads.map((u) => String(u).trim()).filter(Boolean).slice(0, 20)
          : [],
      });
      return res.status(200).json({
        success: true,
        message: 'New album section added to working draft.',
        album: newAlbum,
      });
    }

    // 3b. Delete an Album section
    if (action === 'delete-album') {
      const remaining = await deleteDraftAlbum(body.albumIndex);
      if (remaining === null) {
        return res.status(400).json({ error: 'Invalid albumIndex.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Album section removed from working draft.',
        albums: remaining,
      });
    }

    // 3. Update Album Design spreads & metadata
    if (action === 'update-album') {
      const { albumIndex, title, subtitle, description, spreads } = body;
      if (Array.isArray(spreads) && spreads.some((u) => !isSafeMediaUrl(u))) {
        return res.status(400).json({ error: 'Invalid album spread URL scheme.' });
      }
      const updatedAlbum = await updateDraftAlbum(albumIndex, {
        title: sanitizeText(title, 120),
        subtitle: sanitizeText(subtitle, 160),
        description: sanitizeText(description, 500),
        spreads: Array.isArray(spreads)
          ? spreads.map((u) => String(u).trim()).filter(Boolean).slice(0, 20)
          : undefined,
      });
      if (!updatedAlbum) {
        return res.status(400).json({ error: 'Invalid albumIndex.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Album design saved to working draft.',
        album: updatedAlbum,
      });
    }

    // 4. Update existing video slot metadata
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
    } = body;

    if (!slotKey || !SLOT_KEY_REGEX.test(slotKey)) {
      return res.status(400).json({ error: 'Invalid or missing slotKey.' });
    }

    if (!isSafeMediaUrl(videoUrl) || !isSafeMediaUrl(thumbnailUrl)) {
      return res.status(400).json({ error: 'Invalid media URL scheme.' });
    }

    const updatedSlot = await updateDraftText(slotKey, {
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
