import { extractCookie, SESSION_COOKIE_NAME, verifySessionToken } from '../lib/pinAuth.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const secret = process.env.SESSION_SECRET;
    const configured = Boolean(process.env.PLAY_PIN_HASH && secret && secret.length >= 16);
    const token = extractCookie(request.headers.get('cookie'), SESSION_COOKIE_NAME);
    const unlocked = configured && verifySessionToken(token, secret);

    return new Response(JSON.stringify({ unlocked, configured }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[api/session] Failed to inspect session', err);
    return new Response(JSON.stringify({ unlocked: false, configured: false }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
}
