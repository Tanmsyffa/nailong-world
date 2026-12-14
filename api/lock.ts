import { buildClearSessionCookieHeader } from '../lib/pinAuth.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const isHttps = new URL(request.url).protocol === 'https:';
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Set-Cookie': buildClearSessionCookieHeader(isHttps),
      },
    });
  } catch (err) {
    console.error('[api/lock] Failed to clear session cookie', err);
    return new Response(JSON.stringify({ ok: false }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
}
