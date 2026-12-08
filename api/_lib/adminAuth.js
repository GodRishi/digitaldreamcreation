import crypto from 'crypto';
import { parseCookie, stringifySetCookie } from 'cookie';

const SESSION_COOKIE = 'admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_RATE_LIMIT_ENTRIES = 5000;

// Ephemeral fallback secret for local development only (never used in production)
const DEV_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

// Rate limiting state in memory (bounded to prevent memory exhaustion)
const failedAttempts = new Map();

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET (>=32 chars) must be configured in production.');
  }
  return DEV_EPHEMERAL_SECRET;
}

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD);
}

export function verifyAdminPassword(input) {
  if (typeof input !== 'string' || input.length === 0 || input.length > 256) {
    return false;
  }

  // Preferred: salted scrypt hash in ADMIN_PASSWORD_HASH ("saltHex:derivedKeyHex")
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (storedHash) {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex) return false;
    try {
      const derived = crypto.scryptSync(input, salt, 64);
      const expected = Buffer.from(keyHex, 'hex');
      return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  // Secondary: ADMIN_PASSWORD env var (compared via fixed-length SHA-256 digest + timingSafeEqual)
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envPassword) {
    return false;
  }

  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const expectedDigest = crypto.createHash('sha256').update(envPassword).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

export function generateSessionToken() {
  const secret = getSessionSecret();
  const exp = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `${exp}.${nonce}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function isSessionValid(req) {
  try {
    const cookiesHeader = req.headers.cookie || '';
    const parsedCookies = parseCookie(cookiesHeader);
    const sessionToken = parsedCookies[SESSION_COOKIE];

    if (!sessionToken || typeof sessionToken !== 'string') return false;

    const parts = sessionToken.split('.');
    if (parts.length !== 3) return false;

    const [expStr, nonce, sig] = parts;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp || !nonce || !sig) {
      return false;
    }

    const secret = getSessionSecret();
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${expStr}.${nonce}`)
      .digest('hex');

    const sigBuf = Buffer.from(sig, 'hex');
    const expectedBuf = Buffer.from(expectedSig, 'hex');
    return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function isSameOrigin(req) {
  const host = req.headers.host;
  if (!host) return false;

  const origin = req.headers.origin;
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = req.headers.referer;
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  // Allow non-browser same-host CLI requests only in non-production
  return process.env.NODE_ENV !== 'production';
}

export function getClientIp(req) {
  const vercelIp = req.headers['x-vercel-forwarded-for'];
  if (typeof vercelIp === 'string' && vercelIp.trim()) {
    return vercelIp.split(',')[0].trim();
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(ip) {
  const now = Date.now();
  const record = failedAttempts.get(ip);

  if (record) {
    if (record.lockoutUntil && now < record.lockoutUntil) {
      const remainingSeconds = Math.ceil((record.lockoutUntil - now) / 1000);
      return { allowed: false, remainingSeconds };
    }
    if (record.lockoutUntil && now >= record.lockoutUntil) {
      failedAttempts.delete(ip);
    }
  }
  return { allowed: true };
}

export function recordFailedAttempt(ip) {
  if (failedAttempts.size >= MAX_RATE_LIMIT_ENTRIES) {
    const oldestKey = failedAttempts.keys().next().value;
    if (oldestKey) failedAttempts.delete(oldestKey);
  }

  const now = Date.now();
  const record = failedAttempts.get(ip) || { count: 0, lockoutUntil: 0 };
  record.count += 1;

  if (record.count >= 5) {
    record.lockoutUntil = now + 15 * 60 * 1000; // 15-minute lockout
  }

  failedAttempts.set(ip, record);
  return record;
}

export function resetFailedAttempts(ip) {
  failedAttempts.delete(ip);
}

export function setSessionCookie(res) {
  const token = generateSessionToken();
  const isProd = process.env.NODE_ENV === 'production';

  const cookieStr = stringifySetCookie({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    path: '/',
  });

  res.setHeader('Set-Cookie', cookieStr);
}

export function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const cookieStr = stringifySetCookie({
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });

  res.setHeader('Set-Cookie', cookieStr);
}
