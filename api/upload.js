import fs from 'fs';
import path from 'path';
import { put } from '@vercel/blob';
import { isSessionValid, isSameOrigin } from './_lib/adminAuth.js';
import { updateDraftMedia } from './_lib/videoStore.js';
import { ensureResHelpers } from './_lib/resPolyfill.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_VIDEO_SIZE = 150 * 1024 * 1024; // 150MB cap
const MAX_THUMBNAIL_SIZE = 15 * 1024 * 1024; // 15MB cap

const ALLOWED_VIDEO_EXT = ['.mp4', '.webm', '.mov'];
const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

const SLOT_KEY_REGEX =
  /^(portfolio-video-[1-9]\d*|transformation-(raw|graded)|album-\d+-spread-\d+|editor-portrait)$/;

function matchesMagicBytes(buf, targetType, ext) {
  if (!buf || buf.length < 12) return false;

  if (targetType === 'thumbnail') {
    if (ext === '.jpg' || ext === '.jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (ext === '.png') {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (ext === '.webp') {
      return (
        buf.toString('ascii', 0, 4) === 'RIFF' &&
        buf.toString('ascii', 8, 12) === 'WEBP'
      );
    }
    return false;
  }

  // Video magic bytes
  if (ext === '.mp4' || ext === '.mov') {
    return buf.toString('ascii', 4, 8) === 'ftyp';
  }
  if (ext === '.webm') {
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  return false;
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
    const slotKey = req.headers['x-slot-key'] || req.query?.slotKey;
    const targetType = req.headers['x-target-type'] || req.query?.targetType || 'video';
    const filenameHeader =
      req.headers['x-filename'] || (targetType === 'thumbnail' ? 'cover.jpg' : 'video.mp4');

    if (!slotKey || !SLOT_KEY_REGEX.test(String(slotKey))) {
      return res.status(400).json({ error: 'Invalid or missing slotKey.' });
    }

    if (targetType !== 'video' && targetType !== 'thumbnail') {
      return res.status(400).json({ error: 'Invalid targetType.' });
    }

    const ext = path.extname(String(filenameHeader)).toLowerCase();

    if (targetType === 'thumbnail') {
      if (!ALLOWED_IMAGE_EXT.includes(ext)) {
        return res.status(400).json({
          error: 'Invalid thumbnail image format. Only .jpg, .jpeg, .png, and .webp are accepted.',
        });
      }
    } else if (!ALLOWED_VIDEO_EXT.includes(ext)) {
      return res.status(400).json({
        error: 'Invalid video format. Only .mp4, .webm, and .mov are accepted.',
      });
    }

    const maxSizeCap = targetType === 'thumbnail' ? MAX_THUMBNAIL_SIZE : MAX_VIDEO_SIZE;
    let fileBuffer;

    if (Buffer.isBuffer(req.body)) {
      fileBuffer = req.body;
    } else if (typeof req.body === 'string') {
      fileBuffer = Buffer.from(req.body, 'binary');
    } else {
      const chunks = [];
      let totalSize = 0;

      for await (const chunk of req) {
        totalSize += chunk.length;
        if (totalSize > maxSizeCap) {
          return res.status(400).json({
            error: `File size exceeds limit (${(maxSizeCap / (1024 * 1024)).toFixed(0)}MB cap).`,
          });
        }
        chunks.push(chunk);
      }
      fileBuffer = Buffer.concat(chunks);
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      return res.status(400).json({ error: 'Empty file payload received.' });
    }

    if (fileBuffer.length > maxSizeCap) {
      return res.status(400).json({ error: 'File size exceeds limit.' });
    }

    if (!matchesMagicBytes(fileBuffer, targetType, ext)) {
      return res.status(400).json({
        error: 'File contents do not match the declared media format.',
      });
    }

    let publicUrl = '';
    const filePrefix = targetType === 'thumbnail' ? `${slotKey}-thumb` : `${slotKey}-video`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blobFilename = `${filePrefix}${ext}`;
      const blob = await put(blobFilename, fileBuffer, {
        access: 'public',
        addRandomSuffix: true,
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });
      publicUrl = blob.url;
    } else if (process.env.VERCEL === '1') {
      return res.status(503).json({
        error:
          'Vercel Blob storage is not connected (BLOB_READ_WRITE_TOKEN is empty). Connect the Blob store in Vercel Dashboard → Storage.',
      });
    } else {
      const localDir = path.join(process.cwd(), 'public', 'uploads');
      const tmpDir = path.join('/tmp', 'uploads');
      let targetDir = localDir;

      try {
        if (!fs.existsSync(localDir)) {
          fs.mkdirSync(localDir, { recursive: true });
        }
      } catch {
        targetDir = tmpDir;
        if (!fs.existsSync(tmpDir)) {
          fs.mkdirSync(tmpDir, { recursive: true });
        }
      }

      const localFilename = `${filePrefix}${ext}`;
      const destPath = path.join(targetDir, localFilename);
      fs.writeFileSync(destPath, fileBuffer);
      publicUrl = `/uploads/${localFilename}?t=${Date.now()}`;
    }

    const updatedSlot = await updateDraftMedia(slotKey, publicUrl, targetType);

    return res.status(200).json({
      success: true,
      message: `${targetType === 'thumbnail' ? 'Thumbnail cover image' : 'Video file'} saved to working draft.`,
      targetType,
      slot: updatedSlot,
    });
  } catch (err) {
    console.error('Error during upload:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
