import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  createSessionToken,
  extractCookie,
  PIN_REGEX,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  verifyPin,
  verifySessionToken,
} from './lib/pinAuth';

function loadLocalEnv(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of ['.env', '.env.local']) {
    const file = resolve(__dirname, name);
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      out[key] = val;
    }
  }
  return out;
}

/**
 * Local Vite dev middleware mirroring Vercel /api/unlock, /api/lock, /api/session
 * and /play PIN gating when PLAY_PIN_HASH + SESSION_SECRET are present in .env.local.
 */
function pinGateDevPlugin(): Plugin {
  return {
    name: 'nww-pin-gate-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const pathname = url.pathname;
        const env = { ...loadLocalEnv(), ...process.env };
        const pinHash = env.PLAY_PIN_HASH;
        const secret = env.SESSION_SECRET;
        const configured = Boolean(pinHash && secret && secret.length >= 16);

        if (pathname === '/api/session' && req.method === 'GET') {
          const token = extractCookie(req.headers.cookie ?? null, SESSION_COOKIE_NAME);
          const unlocked = configured ? verifySessionToken(token, secret) : true;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify({ unlocked, configured }));
          return;
        }

        if (pathname === '/api/lock' && req.method === 'POST') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Set-Cookie', buildClearSessionCookieHeader(false));
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (pathname === '/api/unlock' && req.method === 'POST') {
          let rawBody = '';
          for await (const chunk of req) {
            rawBody += chunk;
          }
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          if (!configured) {
            res.statusCode = 503;
            res.end(
              JSON.stringify({
                ok: false,
                error: 'Jalankan `npm run hash-pin` dan isi .env.local untuk menguji PIN secara lokal.',
              }),
            );
            return;
          }
          let pin = '';
          try {
            const parsed = JSON.parse(rawBody) as { pin?: unknown };
            if (typeof parsed?.pin === 'string') pin = parsed.pin.trim();
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: 'Permintaan tidak valid.' }));
            return;
          }
          if (!PIN_REGEX.test(pin)) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: 'PIN harus berupa 6 digit angka.' }));
            return;
          }
          if (!verifyPin(pin, pinHash)) {
            res.statusCode = 401;
            res.end(JSON.stringify({ ok: false, error: 'PIN belum cocok.' }));
            return;
          }
          const token = createSessionToken(secret!);
          res.setHeader('Set-Cookie', buildSessionCookieHeader(token, false));
          res.end(JSON.stringify({ ok: true, expiresInSeconds: SESSION_TTL_SECONDS }));
          return;
        }

        // Redirect /unlock -> /unlock/ and /play -> /play/ cleanly in local dev
        if (pathname === '/unlock') {
          res.statusCode = 302;
          res.setHeader('Location', '/unlock/');
          res.end();
          return;
        }
        if (pathname === '/play' || pathname === '/play/') {
          if (configured) {
            const token = extractCookie(req.headers.cookie ?? null, SESSION_COOKIE_NAME);
            if (!verifySessionToken(token, secret)) {
              res.statusCode = 302;
              res.setHeader('Location', '/unlock/');
              res.end();
              return;
            }
          }
          if (pathname === '/play') {
            res.statusCode = 302;
            res.setHeader('Location', '/play/');
            res.end();
            return;
          }
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    pinGateDevPlugin(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false, // Registered manually inside /play/ after PIN unlock
      includeAssets: [
        'icons/favicon-32.png',
        'icons/apple-touch-icon-180.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
        'fonts/*.woff2',
      ],
      manifest: false, // use public/manifest.webmanifest as single source
      workbox: {
        // Cache protected /play shell only; never precache large 3D runtime/GLBs
        globPatterns: ['play/index.html', 'play-assets/**/*.{js,css}', 'fonts/*.woff2', 'icons/*.png'],
        globIgnores: ['**/vendor-three-*.js', '**/WorldCanvas-*.js', '**/*.glb'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/play/index.html',
        navigateFallbackAllowlist: [/^\/play/],
      },
    }),
  ],
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        landing: resolve(__dirname, 'index.html'),
        unlock: resolve(__dirname, 'unlock/index.html'),
        play: resolve(__dirname, 'play/index.html'),
      },
      output: {
        entryFileNames: (chunkInfo) =>
          chunkInfo.name === 'play'
            ? 'play-assets/[name]-[hash].js'
            : 'public-assets/[name]-[hash].js',
        chunkFileNames: (chunkInfo) => {
          const name = chunkInfo.name ?? '';
          if (name === 'vendor-react' || name.startsWith('public-') || name.startsWith('tokens')) {
            return 'public-assets/[name]-[hash].js';
          }
          return 'play-assets/[name]-[hash].js';
        },
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names?.[0] ?? assetInfo.name ?? '';
          if (
            name.startsWith('landing') ||
            name.startsWith('unlock') ||
            name.startsWith('public-') ||
            name.startsWith('tokens')
          ) {
            return 'public-assets/[name]-[hash][extname]';
          }
          return 'play-assets/[name]-[hash][extname]';
        },
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (
            normalized.includes('/node_modules/three/') ||
            normalized.includes('/node_modules/@react-three/')
          ) {
            return 'vendor-three';
          }
          if (
            normalized.includes('/node_modules/gsap/') ||
            normalized.includes('/node_modules/@gsap/')
          ) {
            return 'vendor-gsap';
          }
          if (normalized.endsWith('/src/components/Icon.tsx')) {
            return 'public-icons';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}', 'lib/**/*.test.ts'],
  },
});
