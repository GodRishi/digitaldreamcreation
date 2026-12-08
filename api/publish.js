import { isSessionValid, isSameOrigin } from './_lib/adminAuth.js';
import { publishDraftToLive } from './_lib/videoStore.js';
import { ensureResHelpers } from './_lib/resPolyfill.js';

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
    const result = await publishDraftToLive();
    return res.status(200).json(result);
  } catch (err) {
    console.error('Error publishing to live site:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
