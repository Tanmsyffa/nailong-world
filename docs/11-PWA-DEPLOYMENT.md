# PWA and Deployment

## 1. Product behavior
The experience is primarily opened from a URL. PWA installation is optional and must not be a prerequisite. The browser experience must remain complete.

## 2. Manifest
Include:
- `name` and `short_name` approved for product;
- `start_url` and `scope`;
- display mode;
- theme/background colors aligned to approved design tokens;
- icons in required sizes and formats;
- orientation only if justified by UX.
Validate manifest on target browsers.

## 3. Service worker/cache strategy
- Version cache names with build identifier.
- Precache app shell and truly critical small assets only.
- Runtime-cache selected approved static assets with bounded cache size.
- Avoid caching private or unapproved content.
- Define update and old-cache cleanup behavior.
- Do not claim offline completeness unless tested end-to-end.
- Handle offline with clear status and retry.

## 4. Hosting
Requirements:
- HTTPS;
- SPA fallback/routing configured;
- correct MIME types for GLB, fonts, images, audio;
- compression enabled;
- immutable caching for fingerprinted assets;
- HTML revalidation to discover new versions;
- deploy atomicity where supported.

Hosting provider: **Vercel** (disetujui owner, OD-13, 9 Des 2026) — menyediakan static HTTPS, preview deployments, dan rollback instan. Domain custom tetap opsional.

## 5. Release procedure
1. Freeze content and asset manifest.
2. Run lint, typecheck, unit, E2E, production build.
3. Validate content and placeholder scan.
4. Audit asset provenance and image metadata.
5. Deploy candidate to preview/staging.
6. Run device/browser smoke tests.
7. Owner UAT and sign-off.
8. Deploy production.
9. Verify HTTPS, manifest, service worker, main journey, fallback.
10. Record release version and rollback target.

## 6. Rollback
Keep prior known-good deployment available. If critical issue appears, restore previous build and invalidate incompatible caches as required. Do not delete old fingerprinted assets while clients may still reference them.

## 7. Monitoring
No third-party analytics by default. Use hosting availability logs only if privacy implications are understood. Do not collect personal message, photo, or recipient behavior without explicit product decision and review.

---
## Addendum v1.2
Paket menyertakan `assets/pwa/` (ikon 192/512/maskable, apple-touch 180, favicon 32) dan `manifest.webmanifest` template (nama, `lang: id`, `display: standalone`, warna dari token). Sesuaikan `src`/`start_url` dengan struktur deploy; validasi manifest dan installability di browser target. Instalasi tetap opsional.

**Cakupan offline (disetujui OD-10, 9 Des 2026):** cache offline PWA difokuskan pada **app shell + halaman galeri/surat** (aset inti ringan yang teruji). Zona 3D besar yang belum di-cache tidak diklaim offline penuh dan menampilkan layar `17-offline-missing` (SRS-FR-013).
