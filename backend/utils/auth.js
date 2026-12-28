import crypto from 'node:crypto';

const SESSION_COOKIE_NAME = 'frl_session';
const DEFAULT_SECRET = 'dev-freeroomlocator-session-secret-change-in-prod';

export function getSessionSecret() {
  return process.env.SESSION_SECRET || DEFAULT_SECRET;
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, password, ...safeUser } = user;
  return {
    ...safeUser,
    id: safeUser.id || safeUser._id,
  };
}

/**
 * Verifies a password against either an `scrypt:<salt>:<hex>` hash or a bcrypt hash.
 * Accepts an optional bcryptCompare function so unit tests can run without native bcrypt.
 */
export async function verifyPassword(password, storedHash, bcryptCompare) {
  if (!password || !storedHash || typeof storedHash !== 'string') {
    return false;
  }

  if (storedHash.startsWith('scrypt:')) {
    const [, salt, expectedHex] = storedHash.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(password, salt, 32);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  if (
    (storedHash.startsWith('$2a$') ||
      storedHash.startsWith('$2b$') ||
      storedHash.startsWith('$2y$')) &&
    typeof bcryptCompare === 'function'
  ) {
    try {
      return await bcryptCompare(password, storedHash);
    } catch {
      return false;
    }
  }

  return false;
}

export function signSessionToken(payload, secret = getSessionSecret()) {
  const data = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token, secret = getSessionSecret()) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;

  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

export function getSessionFromRequest(req) {
  const cookies = parseCookies(req.headers?.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  return verifySessionToken(token);
}

export function isCrossSiteProduction() {
  return (
    process.env.NODE_ENV === 'production' ||
    process.env.RENDER === 'true' ||
    (process.env.FRONTEND_URL || '').startsWith('https://')
  );
}

export function buildSessionCookie(token, { crossSite = isCrossSiteProduction() } = {}) {
  const maxAge = 60 * 60 * 24 * 7;
  const sameSite = crossSite ? 'SameSite=None; Secure' : 'SameSite=Lax';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; ${sameSite}; Max-Age=${maxAge}`;
}

export function buildClearSessionCookie({ crossSite = isCrossSiteProduction() } = {}) {
  const sameSite = crossSite ? 'SameSite=None; Secure' : 'SameSite=Lax';
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; ${sameSite}; Max-Age=0`;
}
