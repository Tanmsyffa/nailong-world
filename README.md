# Nailong's Wonder World
## Product, UX, engineering, content, QA, and release documentation

**Dokumentasi:** v1.2 — Semi-open world (9 Des 2026)  
**Status:** Detailed planning baseline; belum merupakan bukti implementasi atau hasil QA  
**Target rilis:** 17 Mei 2027  
**Bahasa:** Indonesia

### Ringkasan
Nailong's Wonder World adalah hadiah ulang tahun digital berbentuk website responsif/PWA yang dibuka melalui tautan. Pengalaman menggabungkan eksplorasi dunia fantasi, lingkungan 3D, elemen ilustrasi 2D, interaksi, konten kenangan yang disediakan pemilik project, momen perayaan, dan surat personal untuk Sayang.

### Fakta produk yang sudah dikonfirmasi
- Nama produk: **Nailong's Wonder World**
- Penerima: **Sayang**
- Target hari ulang tahun dan rilis: **17 Mei 2027**
- Platform: web responsif dan PWA; mobile serta desktop
- Akses: melalui tautan, tanpa akun untuk MVP
- Arah karakter: Nailong; penerima menyukai semua versi Nailong
- Gaya visual: hybrid 2D + 3D, **semi-open world** yang dapat dijelajahi (v1.2)
- Motion: GSAP; dunia 3D: React Three Fiber (stack provisional sampai spike)
- Tema naratif: perpaduan petualangan, magis, dan romantis
- Bahasa pengalaman: Bahasa Indonesia sebagai baseline

### Aturan integritas konten
Tidak ada foto, kenangan, tanggal hubungan, pesan, surat, dialog, daftar varian karakter, aset resmi, lisensi, hasil tes, skor performa, atau URL deployment yang direkayasa. Materi yang belum diberikan dicatat sebagai **belum tersedia / keputusan terbuka**. Konten placeholder tidak boleh lolos ke production build.

### Status keputusan
Dokumen ini merapikan requirement yang sudah diketahui dan menambahkan acceptance criteria, traceability, edge cases, security, QA, release gates, dan backlog. “Final” di sini berarti **baseline kebutuhan terperinci**. Beberapa keputusan personal dan operasional tetap memerlukan konfirmasi pemilik project sebelum scope freeze dan sebelum rilis.

### Daftar dokumen
| File | Tujuan |
|---|---|
| `docs/01-PRD.md` | Product vision, goals, scope, personas, journeys, features, metrics, decisions |
| `docs/02-SRS.md` | Functional/non-functional requirements dan acceptance criteria |
| `docs/03-USER-FLOW.md` | Journey, navigation, states, alternate flows |
| `docs/04-UI-UX-DESIGN-SYSTEM.md` | Design principles, tokens, responsive, accessibility |
| `docs/05-TECHNICAL-ARCHITECTURE.md` | Architecture, modules, runtime, loading, errors |
| `docs/06-CONTENT-DATA-MODEL.md` | Static content schema, validation, local progress, no ERD rationale |
| `docs/07-QA-TEST-PLAN.md` | Test strategy, cases, matrix, release evidence |
| `docs/08-DEVELOPMENT-ROADMAP.md` | Timeline, phase gates, dependencies, contingency |
| `docs/09-PRODUCT-BACKLOG.md` | Epics, stories, acceptance, definition of done |
| `docs/10-ASSET-PRODUCTION-GUIDE.md` | 2D/3D/audio/photo pipeline and optimization |
| `docs/11-PWA-DEPLOYMENT.md` | Manifest, caching, hosting, deployment, rollback |
| `docs/12-SECURITY-PRIVACY.md` | Link exposure, personal content, threat model |
| `docs/13-ARCHITECTURE-DECISIONS.md` | ADRs and rationale |
| `docs/14-REQUIREMENTS-TRACEABILITY.md` | Requirement-to-backlog-to-test mapping |
| `docs/15-CONTENT-COLLECTION-CHECKLIST.md` | Actual inputs needed from project owner |
| `docs/16-RISK-REGISTER.md` | Risks, mitigations, triggers |
| `docs/17-RELEASE-ACCEPTANCE.md` | Go/no-go criteria and release checklist |
| `docs/18-OPEN-DECISIONS.md` | Decisions still requiring owner input |

Index lengkap: [DOCUMENT-INDEX.md](docs/DOCUMENT-INDEX.md).

### Cara memakai
1. Setujui PRD dan keputusan terbuka.
2. Bekukan Must-have scope.
3. Finalisasi flow dan design system melalui prototype.
4. Lakukan technical spike 3D pada perangkat target.
5. Siapkan konten/aset asli; jalankan validasi manifest.
6. Implementasikan dengan traceability ke SRS dan test case.
7. Jalankan UAT dan release gate; jangan menyatakan lulus tanpa bukti.


## v1.2 — Apa yang baru
Scope dunia diperluas menjadi **semi-open world** (6 zona bersambung, karakter berjalan bebas, peta, jurnal, sinematik GSAP). Baca `docs/28-CHANGELOG-V1.2.md` dulu.

| Baru | Lokasi |
|---|---|
| Desain dunia | `docs/24-OPEN-WORLD-DESIGN.md` |
| Spesifikasi motion (GSAP) | `docs/25-MOTION-SPEC.md` |
| Daftar kebutuhan aset + lembar ukur spike | `docs/26-ASSET-REQUIREMENTS-LIST.md` |
| Mockup v2 (22 layar) + kontras terhitung | `mockups/`, `docs/27-MOCKUP-V2-INVENTORY.md` |
| Changelog dan dampak | `docs/28-CHANGELOG-V1.2.md` |
| Token, ikon, font, ikon PWA | `assets/tokens`, `assets/icons`, `assets/fonts`, `assets/pwa` |
| Skema konten + validator build-time | `content/`, `scripts/validate-content.mjs` |
| Generator mockup | `mockups/build/` |
| Mockup v1 (arsip) | `mockups/archive/v1/` |

Mockup adalah referensi visual statis, bukan UI yang diimplementasikan. Mulai agen implementasi dari `docs/23-AGENT-START-HERE.md`.

### Menjalankan Fase 0–1 (Technical Spike & Vertical Slice)
```bash
npm install
npm run dev              # Jalankan dev server Vite
npm run typecheck        # Cek TypeScript strict
npm run test             # Jalankan unit test (Vitest)
npm run validate:content # Validasi template manifest
npm run build            # Build produksi + PWA service worker
```

### Status verifikasi
- **Sudah ada & terverifikasi di lokal:** validator konten (mode template), scaffold React + TypeScript + Vite + R3F + GSAP + PWA, vertical slice 2 zona 3D (`Pelataran` & `Taman Bunga`) + 2D fallback setara, dan unit test state machine/collision/persistence.
- **Belum dilakukan (tidak diklaim lulus):** pengujian & pengisian lembar ukur perangkat nyata (`docs/26-ASSET-REQUIREMENTS-LIST.md` §5), integrasi aset 3D berlisensi, konten personal final dari owner, dan QA/UAT lengkap.
