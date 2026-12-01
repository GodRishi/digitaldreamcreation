import { isSessionValid } from './_lib/adminAuth.js';
import { getVideoSlots } from './_lib/videoStore.js';
import { ensureResHelpers } from './_lib/resPolyfill.js';

export default async function handler(req, res) {
  ensureResHelpers(res);

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const mode = req.query?.mode || 'public';

  if (mode === 'admin') {
    if (!isSessionValid(req)) {
      return res.status(401).json({ error: 'Unauthorized. Session expired or invalid.' });
    }
    const adminData = getVideoSlots('admin');
    return res.status(200).json(adminData);
  }

  const publicSlots = getVideoSlots('public');
  return res.status(200).json({ slots: publicSlots });
}
