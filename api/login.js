import {
  isAuthConfigured,
  verifyAdminPassword,
  setSessionCookie,
  checkRateLimit,
  recordFailedAttempt,
  resetFailedAttempts,
  isSameOrigin,
  getClientIp,
} from './_lib/adminAuth.js';
import { ensureResHelpers } from './_lib/resPolyfill.js';

export default async function handler(req, res) {
  ensureResHelpers(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isSameOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden: origin mismatch.' });
  }

  if (!isAuthConfigured()) {
    return res.status(503).json({ error: 'Admin authentication is not configured on the server.' });
  }

  const clientIp = getClientIp(req);
  const rateCheck = checkRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return res.status(429).json({
      error: `Too many failed login attempts. Please wait ${rateCheck.remainingSeconds} seconds before trying again.`,
    });
  }

  const { password } = req.body || {};

  if (!verifyAdminPassword(password)) {
    const record = recordFailedAttempt(clientIp);
    if (record.count >= 5) {
      return res.status(429).json({
        error: 'Too many failed login attempts. Account locked out for 15 minutes.',
      });
    }
    return res.status(401).json({ error: 'Incorrect password' });
  }

  resetFailedAttempts(clientIp);
  setSessionCookie(res);

  return res.status(200).json({ success: true, message: 'Authenticated successfully' });
}
