import { isSessionValid, isSameOrigin } from './_lib/adminAuth.js';
import {
  updateDraftText,
  addDraftSlot,
  deleteDraftSlot,
  updateDraftCategories,
  updateDraftSettings,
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

    // 1. Update Portfolio Categories
    if (action === 'update-categories') {
      const updated = await updateDraftCategories(body.categories);
      return res.status(200).json({
        success: true,
        message: 'Categories updated.',
        categories: updated,
      });
    }

    // 2. Update Site Settings (Hero, Contacts, Editor Bio, Services, Process, FAQs)
    if (action === 'update-settings') {
      const s = body.settings || {};
      if (!isSafeMediaUrl(s.editorImageUrl)) {
        return res.status(400).json({ error: 'Invalid editor image URL.' });
      }
      const patch = {};
      const textFields = [
        ['brandName', 100],
        ['editorName', 100],
        ['role', 120],
        ['location', 160],
        ['experienceYears', 40],
        ['filmsEdited', 40],
        ['email', 160],
        ['phone', 40],
        ['whatsapp', 40],
        ['heroEyebrow', 120],
        ['heroTagline', 120],
        ['heroHeadlineLine1', 120],
        ['heroHeadlineLine2', 120],
        ['heroAccentWord', 60],
        ['heroSubheadline', 400],
        ['editorQuote', 400],
        ['editorBio', 800],
      ];
      for (const [key, max] of textFields) {
        if (s[key] !== undefined) patch[key] = sanitizeText(s[key], max);
      }
      if (s.editorImageUrl !== undefined) {
        patch.editorImageUrl = String(s.editorImageUrl).trim();
      }
      if (Array.isArray(s.services)) {
        patch.services = s.services.slice(0, 12).map((item, idx) => ({
          id: sanitizeText(item.id, 60) || `service-${idx + 1}`,
          index: String(idx + 1).padStart(2, '0'),
          title: sanitizeText(item.title, 120) || 'Service',
          summary: sanitizeText(item.summary, 400) || '',
          clientProvides: sanitizeText(item.clientProvides, 300) || '',
          studioDelivers: sanitizeText(item.studioDelivers, 300) || '',
          value: sanitizeText(item.value, 300) || '',
        }));
      }
      if (Array.isArray(s.processSteps)) {
        patch.processSteps = s.processSteps.slice(0, 10).map((step, idx) => ({
          number: String(idx + 1).padStart(2, '0'),
          title: sanitizeText(step.title, 120) || 'Step',
          description: sanitizeText(step.description, 400) || '',
        }));
      }
      if (Array.isArray(s.faqs)) {
        patch.faqs = s.faqs.slice(0, 20).map((faq) => ({
          q: sanitizeText(faq.q, 240) || '',
          a: sanitizeText(faq.a, 800) || '',
        }));
      }

      const updatedSettings = await updateDraftSettings(patch);
      return res.status(200).json({
        success: true,
        message: 'Site settings updated.',
        settings: updatedSettings,
      });
    }

    // 3. Add a new portfolio video slot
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
        message: 'New video slot added.',
        slot: newSlot,
      });
    }

    // 4. Delete a portfolio video slot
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
        message: 'Video slot removed.',
        slots: remaining,
      });
    }

    // 5. Update Before & After Transformation section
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
        message: 'Before & After section updated.',
        transformation: updated,
      });
    }

    // 6a. Add a new Album section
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
        message: 'New album section added.',
        album: newAlbum,
      });
    }

    // 6b. Delete an Album section
    if (action === 'delete-album') {
      const remaining = await deleteDraftAlbum(body.albumIndex);
      if (remaining === null) {
        return res.status(400).json({ error: 'Invalid albumIndex.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Album section removed.',
        albums: remaining,
      });
    }

    // 6c. Update Album Design spreads & metadata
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
        message: 'Album design updated.',
        album: updatedAlbum,
      });
    }

    // 7. Update existing video slot metadata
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
      message: 'Video slot updated.',
      slot: updatedSlot,
    });
  } catch (err) {
    console.error('Error saving draft metadata:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
