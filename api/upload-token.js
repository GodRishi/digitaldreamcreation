import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { isSessionValid, isSameOrigin } from './_lib/adminAuth.js';
import { ensureResHelpers } from './_lib/resPolyfill.js';

const SAFE_PATH_REGEX =
  /^(portfolio-video-[1-9]\d*-(video|thumb)|transformation-(raw|graded)-thumb|album-\d+-spread-\d+-thumb|editor-portrait-thumb)\.(mp4|webm|mov|jpg|jpeg|png|webp)$/i;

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
    const { pathname } = req.body || {};

    if (typeof pathname !== 'string' || !SAFE_PATH_REGEX.test(pathname)) {
      return res.status(400).json({ error: 'Invalid upload pathname.' });
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      return res.status(503).json({ error: 'Blob storage is not configured.' });
    }

    const appOrigin = process.env.APP_ORIGIN || 'https://digitaldreamcreation.vercel.app';
    const clientToken = await generateClientTokenFromReadWriteToken({
      token,
      pathname,
      onUploadCompleted: {
        callbackUrl: `${appOrigin}/api/upload-completed`,
      },
    });

    return res.status(200).json({ token: clientToken });
  } catch (err) {
    console.error('Error generating blob client token:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
