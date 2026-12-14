import { next } from '@vercel/functions';
import {
  extractCookie,
  isHtmlNavigationPath,
  isPublicPath,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from './lib/pinAuth.js';

/**
 * Vercel Routing Middleware (Node.js on Fluid Compute, configured via vercel.json proxy.entrypoint).
 * Enforces a strict allowlist: public landing & unlock assets pass through,
 * while /play, /play-assets/*, /assets/3d/*, /assets/memories/*, and SW require a valid 24h PIN session.
 */
export default function proxy(request: Request): Response {
  const url = new URL(request.url);
  const { pathname } = url;

  if (isPublicPath(pathname)) {
    return next();
  }

  const secret = process.env.SESSION_SECRET;
  const token = extractCookie(request.headers.get('cookie'), SESSION_COOKIE_NAME);
  if (verifySessionToken(token, secret)) {
    return next();
  }

  const accept = request.headers.get('accept') ?? '';
  if (isHtmlNavigationPath(pathname) || accept.includes('text/html')) {
    const redirectUrl = new URL('/unlock', request.url);
    return new Response(null, {
      status: 302,
      headers: {
        Location: redirectUrl.toString(),
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response('Unauthorized', {
    status: 401,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
