# Open Decisions — Owner Input Required

These are not filled with guesses. Resolve them before the relevant phase gate.

| ID | Decision | Current known state | Needed by | Impact if unresolved |
|---|---|---|---|---|
| OD-01 | Exact number and names of world areas | **Decided (9 Des 2026):** 6 zona final (lihat OD-21) | — | Terkunci |
| OD-02 | Exact Nailong variants/assets to include | **In progress (9 Des 2026):** Owner mencari aset 3D gratis dulu (lihat OD-24) | Sebelum Fase 2 | Asset scope, licensing, schedule |
| OD-03 | Asset rights/source | **In progress (9 Des 2026):** Rencana aset 3D gratis; lisensi tiap file wajib dicatat sebelum integrasi | Before asset integration | Legal/IP release blocker |
| OD-04 | Memory inventory and order | Not supplied in baseline (konten ada, diserahkan nanti) | Content freeze (11 Apr 2027) | Gallery cannot be final |
| OD-05 | Personal letter copy | Not supplied | Content freeze (11 Apr 2027) | Letter cannot be final |
| OD-06 | Birthday finale wording | Not supplied | Content freeze (11 Apr 2027) | Finale cannot be final |
| OD-07 | Invitation and onboarding copy | Draft usulan ada di mockup v2; belum final approval | UX approval | Copy polish |
| OD-08 | Audio inclusion and source | **Decided (9 Des 2026):** Disertakan (opsional, default mati, tanpa autoplay); file/lisensi spesifik belum dipilih | Design approval / Fase 2 | Audio asset clearance |
| OD-09 | Local collection/progress | **Decided (9 Des 2026):** Disertakan via `localStorage` (non-sensitif, fallback session-only) | — | Terkunci |
| OD-10 | Offline coverage | **Decided (9 Des 2026):** Cache offline PWA untuk app shell + galeri/surat (aset zona 3D tak di-cache tampilkan state offline jujur) | — | Terkunci |
| OD-11 | Target device/browser matrix | **Decided class (9 Des 2026):** Mobile, Tablet, Desktop (Android Chrome, iOS Safari, Desktop Chromium/Safari/Firefox). Model perangkat spesifik dicatat saat spike | Technical spike | Performance/compatibility claims |
| OD-12 | Numeric performance budgets | To be measured on real devices | After spike | Release performance gate |
| OD-13 | Hosting provider/domain | **Decided (9 Des 2026):** **Vercel** (static HTTPS). Domain custom opsional | — | Terkunci |
| OD-14 | Public-link exposure acceptance | **Decided (9 Des 2026):** Diterima oleh owner (tanpa akun/login; hanya konten layak-bagi & bebas EXIF yang dipublikasikan) | — | Terkunci |
| OD-15 | Final color/typography tokens | **Decided (9 Des 2026):** Token desain v2 disetujui (`assets/tokens/tokens.css`: Fraunces + Nunito Sans lokal, palet AA) | — | Terkunci |
| OD-16 | Finale replay/end behavior | **Decided (9 Des 2026):** Setelah surat bisa lanjut jelajah bebas & ulang finale/surat (lihat OD-27) | — | Terkunci |
| OD-17 | State resume on refresh | Default baseline: resume progres dari `localStorage` (OD-09), kembali ke entry/hub aman | Architecture freeze | State management |
| OD-18 | Whether route-per-area/deep links needed | Default baseline: state-based flow (browser Back menutup panel/membuka Jeda) | Architecture freeze | Routing complexity |
| OD-19 | Install prompt/education | Optional, not required | UX polish | PWA UX |
| OD-20 | Analytics | None by default (Accepted, ADR-008) | — | Terkunci |

## Decision handling
For each item, record: chosen value, rationale, date, owner approval, affected docs, and whether it changes scope/schedule. Until approved, do not turn an assumption into a fact.

---
## Addendum v1.2 — Keputusan terbuka tambahan (scope open world)
| ID | Decision | Current known state | Needed by | Impact if unresolved |
|---|---|---|---|---|
| OD-21 | Jumlah dan nama final zona | **Decided (9 Des 2026):** 6 zona final — Pelataran (hub), Taman Bunga, Danau Awan, Hutan Lentera, Kastel Harapan, Puncak Rahasia (finale) | — | Terkunci |
| OD-22 | Gaya gerak default (joystick vs tap-to-move) | **Decided (9 Des 2026):** Mobile fokus **joystick virtual saja** + desktop **WASD/panah**; **tanpa tap-to-move**. Jalur DOM (peta & daftar objek) tetap wajib (ADR-014) | — | Terkunci (menghapus navmesh `A3D-05`) |
| OD-23 | Mode kamera (third-person follow vs lainnya) | **Baseline accepted (9 Des 2026):** Third-person follow terbatas (divalidasi saat spike) | Spike | Kamera, collision |
| OD-24 | Sumber karakter 3D (aset resmi berlisensi / komisi / orisinal / gratis) | **Updated (9 Des 2026):** 13 `.glb` Nailong (1 pemain + 12 warga NPC berbeda) & 8 `.glb` props fantasi sudah di-generate via `scripts/generate-glb-assets.mjs` untuk proyek pribadi non-komersial; dapat diganti 1:1 dengan GLB Blender/AI-3D/gratis di path yang sama | Review visual owner | Dapat di-upgrade kapan saja tanpa ubah kode |
| OD-25 | Aturan unlock zona/finale (linear vs bebas) | **Decided (9 Des 2026):** Semua 5 zona eksplorasi terbuka dari awal; hanya **Puncak Rahasia** (finale) terkunci sampai syarat progres terpenuhi | — | Terkunci |
| OD-26 | Jumlah memori dan sebarannya per zona | Owner: konten ada, diserahkan nanti | Content freeze (usulan 11 Apr 2027) | Isi zona, galeri |
| OD-27 | Perilaku setelah finale/surat (lanjut jelajah / ulang / selesai) | **Decided (9 Des 2026):** Lanjut jelajah bebas di dunia + bisa buka ulang surat/finale | — | Terkunci |
| OD-28 | Musik/ambient per zona | **Decided (9 Des 2026):** Disertakan (default mati, tombol ON/OFF); menunggu file audio berlisensi | Design approval / Fase 2 | Aset audio |
| OD-29 | Siklus siang–malam / cuaca | **Decided (9 Des 2026):** **Tidak disertakan di MVP** (ditunda) | — | Terkunci |
| OD-30 | Library motion final (GSAP saja vs + Motion) | **Baseline accepted (9 Des 2026):** GSAP + `@gsap/react` saja (ADR-012; divalidasi saat spike) | Spike | Ukuran bundle |

## Decision log — 9 Des 2026 (Owner sign-off)
- **Disetujui & terkunci:** OD-01/21 (6 zona & nama final), OD-08/28 (audio disertakan, default off), OD-09 (progres lokal `localStorage`), OD-10 (cache offline PWA: app shell + galeri/surat), OD-11 (kelas perangkat: mobile/tablet/desktop; model spesifik dicatat saat spike), OD-13 (hosting **Vercel**), OD-14 (penerimaan model tautan publik/unlisted), OD-15 (token v2), OD-16/27 (lanjut jelajah bebas setelah surat), OD-22 (joystick mobile + WASD desktop, tanpa tap-to-move), OD-25 (5 zona terbuka dari awal, hanya Puncak Rahasia terkunci), OD-29 (tanpa siklus siang-malam/cuaca di MVP).
- **Arah ditetapkan, menunggu file/clearance:** OD-02/03/24 (owner mencari aset 3D gratis dulu; tetap butuh verifikasi lisensi & optimasi GLB sebelum integrasi produksi; stand-in untuk spike), OD-08/28 (file audio spesifik).
- **Masih terbuka untuk fase berikutnya:** OD-04/05/06/07/26 (konten personal & copy final sebelum 11 Apr 2027), OD-12 (budget performa numerik pasca-spike), OD-17/18/19 (detail UX lanjutan).
- **Dokumen terdampak yang diperbarui:** `02-SRS.md`, `11-PWA-DEPLOYMENT.md`, `13-ARCHITECTURE-DECISIONS.md`, `18-OPEN-DECISIONS.md`, `24-OPEN-WORLD-DESIGN.md`, `26-ASSET-REQUIREMENTS-LIST.md`.
