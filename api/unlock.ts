import { getCache, ipAddress } from '@vercel/functions';
import {
  buildSessionCookieHeader,
  createSessionToken,
  PIN_REGEX,
  SESSION_TTL_SECONDS,
  verifyPin,
} from '../lib/pinAuth.js';

const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 60;

interface RateRecord {
  count: number;
  resetAtMs: number;
}

// Lightweight fallback for local/ephemeral instances if Runtime Cache is unavailable
const fallbackBuckets = new Map<string, RateRecord>();

async function readRateRecord(key: string): Promise<RateRecord | null> {
  try {
    const cache = getCache();
    const value = (await cache.get(key)) as RateRecord | null | undefined;
    if (value && typeof value.count === 'number' && typeof value.resetAtMs === 'number') {
      return value;
    }
  } catch {
    // Fallback below when running outside Vercel Runtime Cache
  }
  const local = fallbackBuckets.get(key) ?? null;
  if (local && local.resetAtMs <= Date.now()) {
    fallbackBuckets.delete(key);
    return null;
  }
  return local;
}

async function writeRateRecord(key: string, record: RateRecord | null): Promise<void> {
  try {
    const cache = getCache();
    if (!record) {
      await cache.delete(key);
    } else {
      await cache.set(key, record, { ttl: WINDOW_SECONDS });
    }
  } catch {
    // Fallback below
  }
  if (!record) {
    fallbackBuckets.delete(key);
  } else {
    fallbackBuckets.set(key, record);
  }
}

function jsonResponse(body: unknown, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const pinHash = process.env.PLAY_PIN_HASH;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!pinHash || !sessionSecret || sessionSecret.length < 16) {
    console.error('[api/unlock] PLAY_PIN_HASH or SESSION_SECRET is not configured');
    return jsonResponse(
      { ok: false, error: 'PIN belum dikonfigurasi di server. Hubungi pemilik situs.' },
      503,
    );
  }

  const clientIp = ipAddress(request) ?? 'unknown';
  const rateKey = `pin_rl:${clientIp}`;
  const nowMs = Date.now();
  const existing = await readRateRecord(rateKey);

  if (existing && existing.resetAtMs > nowMs && existing.count >= MAX_ATTEMPTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAtMs - nowMs) / 1000));
    console.warn(`[api/unlock] Rate limit triggered for IP bucket (retryAfter=${retryAfterSec}s)`);
    return jsonResponse(
      {
        ok: false,
        error: `Terlalu banyak percobaan. Coba lagi dalam ${retryAfterSec} detik.`,
        retryAfterSeconds: retryAfterSec,
      },
      429,
      { 'Retry-After': String(retryAfterSec) },
    );
  }

  let pin = '';
  try {
    const data = (await request.json()) as { pin?: unknown };
    if (typeof data?.pin === 'string') {
      pin = data.pin.trim();
    }
  } catch {
    return jsonResponse({ ok: false, error: 'Permintaan tidak valid.' }, 400);
  }

  if (!PIN_REGEX.test(pin)) {
    return jsonResponse({ ok: false, error: 'PIN harus berupa 6 digit angka.' }, 400);
  }

  const valid = verifyPin(pin, pinHash);
  if (!valid) {
    const nextCount = existing && existing.resetAtMs > nowMs ? existing.count + 1 : 1;
    const resetAtMs =
      existing && existing.resetAtMs > nowMs ? existing.resetAtMs : nowMs + WINDOW_SECONDS * 1000;
    await writeRateRecord(rateKey, { count: nextCount, resetAtMs });
    const remaining = Math.max(0, MAX_ATTEMPTS - nextCount);
    console.error(`[api/unlock] Invalid PIN attempt (count=${nextCount}/${MAX_ATTEMPTS})`);

    return jsonResponse(
      {
        ok: false,
        error:
          remaining > 0
            ? `PIN belum cocok. Sisa ${remaining} percobaan sebelum jeda sebentar.`
            : 'PIN belum cocok. Coba lagi dalam 60 detik.',
        remainingAttempts: remaining,
      },
      401,
    );
  }

  await writeRateRecord(rateKey, null);
  const token = createSessionToken(sessionSecret);
  const isHttps = new URL(request.url).protocol === 'https:';
  const cookieHeader = buildSessionCookieHeader(token, isHttps);

  return jsonResponse(
    { ok: true, expiresInSeconds: SESSION_TTL_SECONDS },
    200,
    { 'Set-Cookie': cookieHeader },
  );
}
