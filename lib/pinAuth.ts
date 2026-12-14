import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'nww_session';
export const SESSION_TTL_SECONDS = 24 * 60 * 60; // 24 hours
export const PIN_LENGTH = 6;
export const PIN_REGEX = /^\d{6}$/;

const SCRYPT_KEY_LEN = 32;

export interface SessionPayload {
  v: 1;
  iat: number;
  exp: number;
}

/**
 * Generates a salted scrypt hash string for a 6-digit PIN:
 * format: "scrypt:<saltHex>:<derivedKeyHex>"
 */
export function hashPin(pin: string, saltHex?: string): string {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, SCRYPT_KEY_LEN).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

/**
 * Constant-time PIN verification supporting:
 * - "scrypt:<saltHex>:<derivedHex>" (recommended, produced by scripts/hash-pin.mjs)
 * - "sha256:<hex>" (optional fallback format)
 */
export function verifyPin(pin: string, storedHash: string | undefined): boolean {
  if (!storedHash || !PIN_REGEX.test(pin)) return false;
  const trimmed = storedHash.trim();

  if (trimmed.startsWith('scrypt:')) {
    const parts = trimmed.split(':');
    if (parts.length !== 3) return false;
    const [, saltHex, expectedHex] = parts;
    if (!saltHex || !expectedHex || expectedHex.length !== SCRYPT_KEY_LEN * 2) return false;
    try {
      const derived = crypto.scryptSync(pin, saltHex, SCRYPT_KEY_LEN);
      const expected = Buffer.from(expectedHex, 'hex');
      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  if (trimmed.startsWith('sha256:')) {
    const expectedHex = trimmed.slice('sha256:'.length);
    if (!/^[a-f0-9]{64}$/i.test(expectedHex)) return false;
    const derived = crypto.createHash('sha256').update(pin, 'utf8').digest();
    const expected = Buffer.from(expectedHex, 'hex');
    return crypto.timingSafeEqual(derived, expected);
  }

  return false;
}

function signHmac(data: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(data, 'utf8').digest('base64url');
}

/**
 * Signs a stateless 24-hour session token using HMAC-SHA256.
 */
export function createSessionToken(secret: string, nowSec = Math.floor(Date.now() / 1000)): string {
  const payload: SessionPayload = {
    v: 1,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signHmac(encoded, secret);
  return `${encoded}.${sig}`;
}

/**
 * Verifies a signed session token (constant-time signature + expiry check).
 */
export function verifySessionToken(
  token: string | undefined | null,
  secret: string | undefined,
  nowSec = Math.floor(Date.now() / 1000),
): boolean {
  if (!token || !secret || secret.length < 16) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return false;

  const expectedSig = signHmac(encoded, secret);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (parsed.v !== 1 || typeof parsed.exp !== 'number' || typeof parsed.iat !== 'number') {
      return false;
    }
    if (parsed.exp <= nowSec) return false;
    if (parsed.iat > nowSec + 60) return false;
    return true;
  } catch {
    return false;
  }
}

export function extractCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const k = pair.slice(0, eqIdx).trim();
    if (k === name) {
      return pair.slice(eqIdx + 1).trim();
    }
  }
  return null;
}

export function buildSessionCookieHeader(token: string, secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${token}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearSessionCookieHeader(secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

/**
 * Exact allowlist of public paths accessible WITHOUT a valid PIN session cookie.
 * Everything outside this allowlist (including /play, /play-assets/*, /assets/3d/*,
 * /assets/memories/*, /sw.js, etc.) is DENIED by proxy.ts until unlocked.
 */
const PUBLIC_EXACT_PATHS = new Set<string>([
  '/',
  '/index.html',
  '/unlock',
  '/unlock/',
  '/unlock/index.html',
  '/api/unlock',
  '/api/lock',
  '/api/session',
  '/manifest.webmanifest',
  '/favicon.ico',
  // Public landing page visual showcase photos & OG share image
  '/assets/2d/cover-wonder-world.jpg',
  '/assets/2d/skybox/z0-pelataran.jpg',
  '/assets/2d/skybox/z1-taman-bunga.jpg',
  '/assets/2d/skybox/z2-danau-awan.jpg',
  '/assets/2d/skybox/z3-hutan-lentera.jpg',
  '/assets/2d/skybox/z4-kastel-harapan.jpg',
  '/assets/2d/skybox/z5-puncak-rahasia.jpg',
  '/assets/2d/citizens/nailong-ceria.jpg',
  '/assets/2d/citizens/nailong-bunga.jpg',
  '/assets/2d/citizens/nailong-koki.jpg',
  '/assets/2d/citizens/nailong-ayam.jpg',
  '/assets/2d/citizens/nailong-pahlawan.jpg',
  '/assets/2d/citizens/nailong-pelukis.jpg',
]);

const PUBLIC_PREFIXES = ['/public-assets/', '/fonts/', '/icons/'] as const;

export function isPublicPath(pathname: string): boolean {
  let normalized = pathname;
  try {
    normalized = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  if (normalized.includes('..') || normalized.includes('\\')) {
    return false;
  }
  if (PUBLIC_EXACT_PATHS.has(normalized)) return true;
  return PUBLIC_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

export function isHtmlNavigationPath(pathname: string): boolean {
  return (
    pathname === '/play' ||
    pathname === '/play/' ||
    pathname === '/play/index.html' ||
    (pathname.startsWith('/play/') && !pathname.includes('.'))
  );
}
