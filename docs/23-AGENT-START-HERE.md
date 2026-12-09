# Agent Start Here (v1.2)

Anda mengimplementasikan **Nailong's Wonder World**: semi-open world 3D interaktif (R3F) dengan UI HTML dan motion GSAP. Baca berurutan:

1. `README.md`
2. `docs/28-CHANGELOG-V1.2.md` (apa yang berubah dan mengapa)
3. `docs/01-PRD.md` (+ Addendum §19)
4. `docs/02-SRS.md` (+ FR-018–027)
5. `docs/24-OPEN-WORLD-DESIGN.md`
6. `docs/03-USER-FLOW.md`
7. `docs/04-UI-UX-DESIGN-SYSTEM.md`
8. `docs/20-HIFI-UI-IMPLEMENTATION-HANDOFF.md`, `docs/21-MOCKUP-DESIGN-TOKENS.md`, `docs/27-MOCKUP-V2-INVENTORY.md`, `docs/22-MOCKUP-STATE-MATRIX.md`
9. `docs/25-MOTION-SPEC.md`
10. `docs/05-TECHNICAL-ARCHITECTURE.md`, `docs/13-ARCHITECTURE-DECISIONS.md`
11. `docs/26-ASSET-REQUIREMENTS-LIST.md`, `docs/06-CONTENT-DATA-MODEL.md`
12. `docs/07-QA-TEST-PLAN.md`, `docs/18-OPEN-DECISIONS.md`

## Urutan kerja yang disarankan
**Mulai dari spike dan vertical slice** (doc 08 §7, Fase 0–1): shell + state machine → karakter berjalan di zona dengan stand-in → hotspot (3D + DOM) → streaming dua zona → 2D fallback setara → isi lembar ukur doc 26 §5. Jangan membangun semua zona sebelum spike lolos.

## Non-negotiable
- Jangan mengarang foto, kenangan, tanggal, isi surat/finale, atau varian karakter. Konten hilang = blocker bercatat, bukan dummy.
- Jangan menganggap aset karakter berlisensi. Stand-in tidak boleh masuk production.
- 2D fallback setara untuk seluruh perjalanan inti; semua aksi esensial punya jalur DOM.
- Tidak ada physics engine; kontroler kinematik (ADR-011).
- Mobile-first; dekat dengan mockup v2 sambil memvalidasi kontras, target sentuh, responsivitas.
- Reduced motion dan skip sinematik wajib.
- Perlakukan OD-21–OD-30 dan OD-01–OD-20 sebagai belum diputuskan sampai owner menyetujui.
- Jangan melaporkan QA lulus tanpa uji yang benar-benar dijalankan dan bukti tercatat.

## Alat yang sudah disediakan
`scripts/validate-content.mjs` (jalankan `node scripts/validate-content.mjs content/manifest/content.json --production` di CI), `content/schema`, `assets/tokens`, `assets/icons`, `assets/fonts`, `assets/pwa`, `mockups/build/build_mockups.py`.

## Definition of ready
Requirement, referensi layar, state, sumber konten, acceptance criteria, dan pendekatan uji dapat diidentifikasi. Jika aset/keputusan hilang, buat blocker dengan scope jelas.
