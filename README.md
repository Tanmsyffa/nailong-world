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


## Struktur Proyek Saat Ini
| Folder / File | Fungsi |
|---|---|
| `src/` | Aplikasi React + TypeScript + Three.js (R3F) + GSAP (6 zona 3D, 19 warga Nailong, mode 2D fallback, dan Babak Akhir 4 tahap) |
| `public/assets/` | Aset produksi aktif: model `.glb`, potret warga HD `.jpg`, 6 skybox zona HD `.jpg`, dan tekstur tanah/jalan |
| `public/fonts/` & `public/icons/` | Font lokal (`Fraunces` & `Nunito Sans` + lisensi OFL) serta ikon PWA |
| `content/` & `scripts/` | Skema konten, validator manifest, serta skrip generator/impor aset `.glb` |
| `docs/` | Dokumentasi produk, UX, arsitektur, keamanan, dan rencana QA |
| `vercel.json` | Konfigurasi rewrite SPA, cache aset, serta header keamanan HTTP & CSP |

### Menjalankan Secara Lokal
```bash
npm install
npm run dev              # Jalankan dev server Vite
npm run typecheck        # Cek TypeScript strict
npm run test             # Jalankan unit test (Vitest)
npm run validate:content # Validasi template manifest
npm run build            # Build produksi + PWA service worker
```

### Catatan Sebelum Rilis Final
- Lengkapi 4 foto & cerita pribadi (`mem-slot-01` s.d. `mem-slot-04`) di `src/content/spike-manifest.ts`.
- Review teks kejutan Babak Akhir (lentera, kartu janji kecil, P.S. rahasia) di `src/content/finaleSurprises.ts`.
- Lakukan uji perangkat nyata (mobile portrait/landscape, tablet, desktop) pada deployment HTTPS.
