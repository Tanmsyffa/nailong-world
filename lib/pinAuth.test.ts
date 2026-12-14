import { describe, expect, it } from 'vitest';
import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  createSessionToken,
  extractCookie,
  hashPin,
  isHtmlNavigationPath,
  isPublicPath,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  verifyPin,
  verifySessionToken,
} from './pinAuth';

describe('server-side PIN auth & session tokens', () => {
  const secret = 'test-secret-key-with-at-least-32-chars-12345';

  it('hashes and verifies a 6-digit PIN with scrypt and rejects invalid inputs', () => {
    const stored = hashPin('170527');
    expect(stored.startsWith('scrypt:')).toBe(true);
    expect(verifyPin('170527', stored)).toBe(true);
    expect(verifyPin('000000', stored)).toBe(false);
    expect(verifyPin('17052', stored)).toBe(false);
    expect(verifyPin('1705279', stored)).toBe(false);
    expect(verifyPin('abcdef', stored)).toBe(false);
    expect(verifyPin('170527', undefined)).toBe(false);
  });

  it('creates and validates 24-hour HMAC-signed session tokens', () => {
    const now = 1_800_000_000;
    const token = createSessionToken(secret, now);
    expect(verifySessionToken(token, secret, now + 100)).toBe(true);
    expect(verifySessionToken(token, secret, now + SESSION_TTL_SECONDS - 1)).toBe(true);
    // Expired right at 24 hours
    expect(verifySessionToken(token, secret, now + SESSION_TTL_SECONDS)).toBe(false);
    // Tampered token or wrong secret
    expect(verifySessionToken(token + 'x', secret, now + 100)).toBe(false);
    expect(verifySessionToken(token, 'wrong-secret-key-of-sufficient-length', now + 100)).toBe(false);
  });

  it('extracts and formats HttpOnly cookies properly', () => {
    const header = buildSessionCookieHeader('tok.sig', true);
    expect(header).toContain(`${SESSION_COOKIE_NAME}=tok.sig`);
    expect(header).toContain('HttpOnly');
    expect(header).toContain('Secure');
    expect(header).toContain('SameSite=Lax');
    expect(header).toContain(`Max-Age=${SESSION_TTL_SECONDS}`);

    expect(extractCookie(`foo=bar; ${SESSION_COOKIE_NAME}=tok.sig; x=1`, SESSION_COOKIE_NAME)).toBe('tok.sig');
    expect(extractCookie('foo=bar', SESSION_COOKIE_NAME)).toBeNull();
    expect(buildClearSessionCookieHeader(true)).toContain('Max-Age=0');
  });

  it('strictly separates public landing allowlist from protected game routes & assets', () => {
    // Public landing & unlock resources
    expect(isPublicPath('/')).toBe(true);
    expect(isPublicPath('/unlock')).toBe(true);
    expect(isPublicPath('/api/unlock')).toBe(true);
    expect(isPublicPath('/public-assets/landing-abc.js')).toBe(true);
    expect(isPublicPath('/fonts/fraunces-latin-400-normal.woff2')).toBe(true);
    expect(isPublicPath('/assets/2d/cover-wonder-world.jpg')).toBe(true);
    expect(isPublicPath('/assets/2d/skybox/z5-puncak-rahasia.jpg')).toBe(true);
    expect(isPublicPath('/assets/2d/citizens/nailong-ceria.jpg')).toBe(true);

    // Strictly protected game routes, JS chunks, 3D GLBs, personal memories, SW
    expect(isPublicPath('/play')).toBe(false);
    expect(isPublicPath('/play/')).toBe(false);
    expect(isPublicPath('/play/index.html')).toBe(false);
    expect(isPublicPath('/play-assets/play-xyz.js')).toBe(false);
    expect(isPublicPath('/assets/3d/citizens/nailong-ceria.glb')).toBe(false);
    expect(isPublicPath('/assets/memories/photo-1.jpg')).toBe(false);
    expect(isPublicPath('/assets/2d/citizens/nailong-ngantuk.jpg')).toBe(false);
    expect(isPublicPath('/sw.js')).toBe(false);
    expect(isPublicPath('/public-assets/../play-assets/play-xyz.js')).toBe(false);

    expect(isHtmlNavigationPath('/play')).toBe(true);
    expect(isHtmlNavigationPath('/play/')).toBe(true);
    expect(isHtmlNavigationPath('/play-assets/play.js')).toBe(false);
  });
});
