# Anti-Slop Follow-Up Report 002 — Nailong's Wonder World

**Tanggal:** 2026-12-11  
**Audit acuan:** [audit-001-2026-12-11.md](./audit-001-2026-12-11.md)  
**Status:** Temuan `#1` s.d. `#10` selesai diperbaiki dan diverifikasi lewat build, typecheck, scan teks, serta unit test.  
**Arahan gaya:** Hangat, manis, santai sehari-hari (Bahasa Indonesia natural), dial `ENERGY 2 / RHYTHM 2 / MOTION 2`.

---

## Ringkasan Perbaikan per Nomor Temuan

| No. | Aturan | File yang Diperbaiki | Hasil |
|---|---|---|---|
| #1 | R-02 | `src/content/spike-manifest.ts`, `src/features/finale/FinaleAndLetter.tsx`, `src/features/journal/JournalAndMemories.tsx` | Seluruh karakter *em dash* (`—`) di teks UI/dialog dihapus; hasil scan `Select-String` atas seluruh `src/` mengonfirmasi 0 *em dash* di teks antarmuka. |
| #2 | R-38, R-37 | `src/content/spike-manifest.ts`, `src/features/finale/FinaleAndLetter.tsx` | Draf ucapan Birthday Finale (2 paragraf) dan draf Surat Personal untuk Sayang (5 paragraf, termasuk catatan untuk disunting pemilik) terisi dengan Bahasa Indonesia hangat tanpa mengarang kejadian/tanggal fiktif. `approvedByOwner` tetap `false` sampai disetujui pemilik. Slot foto kenangan (`memories`) tetap netral. |
| #3 | R-38, R-16 | `src/content/spike-manifest.ts`, `src/features/interactions/ObjectSheet.tsx` | Dialog 12 warga Nailong & 5 entri Jurnal ditulis ulang agar natural sebagai sapaan warga; istilah teknis `"slot kenangan"` dan `"pemilik project"` dihapus dari dialog warga. |
| #4 | R-37, R-24 | `src/features/invitation/EntryScreens.tsx` | Panduan onboarding kini menyebut tombol `"Warga"` dan `"Peta"`, selaras dengan HUD di `WorldHud.tsx`. |
| #5 | R-37 | `src/features/pause/PauseAndSettings.tsx`, `src/features/fallback/Fallback2DView.tsx` | Jargon internal (`OD-22`, `ADR-007`, `Tripo3D/Meshy`, `DOM`, `Fase 2`) dihapus dari UI pengguna akhir. |
| #6 | R-40 | `src/features/invitation/EntryScreens.tsx`, `src/features/interactions/ObjectSheet.tsx`, `src/features/world/WorldHud.tsx`, `src/features/fallback/Fallback2DView.tsx` | Menambahkan dimensi eksplisit `width`/`height` pada gambar hero (`1376×768` + `fetchPriority="high"`), potret (`170×170`), dan thumbnail daftar warga (`40×40`). |
| #7 | R-32 | `src/utils/useDialogFocus.ts`, `ObjectSheet.tsx`, `WorldMapModal.tsx`, `JournalAndMemories.tsx`, `PauseAndSettings.tsx`, `WorldHud.tsx` | Menambahkan hook `useDialogFocus` agar fokus keyboard otomatis masuk ke dialog/laci saat dibuka dan kembali ke elemen pemicu saat ditutup (`Escape` atau tombol tutup). |
| #8 | R-09, R-04 | `src/features/invitation/EntryScreens.tsx`, `src/features/world/WorldHud.tsx` | Menghapus kapsul dekoratif `.entry-art-badge` di atas foto cover dan pil status `.spike-pill` di bawah HUD. |
| #9 | R-08 | `EntryScreens.tsx`, `ObjectSheet.tsx`, `FinaleAndLetter.tsx`, `WorldMapModal.tsx`, `PauseAndSettings.tsx` | Menghapus ikon panah berulang di CTA utama; label CTA dibuat spesifik (`Buka undangan`, `Masuk ke Pelataran`, `Buka surat untukmu`, `Pergi ke ...`). |
| #10 | R-15, R-02 | `EntryScreens.tsx`, `spike-manifest.ts` | Memperhalus copy Cover, Intro, Onboarding, dan deskripsi 6 zona agar konsisten hangat, manis, dan santai sehari-hari. |

---

## Delivery Gate (Scoped Report — Copy, A11y & UI Hygiene)

- **R-02 (No em dash in UI text):** PASS — scan PowerShell `Select-String` terhadap `src/**/*.ts(x)` menemukan 0 *em dash* pada string teks UI/dialog (hanya 2 kemunculan di baris komentar internal `spike-manifest.ts:4,8`).
- **R-08 / R-09 / R-15 / R-16 (CTAs, badges, buzzwords):** PASS — tidak ada kata klise marketing AI, ikon panah berulang pada CTA telah dibersihkan, dan kapsul dekoratif di hero/HUD telah dihapus.
- **R-17 / R-18 / R-36 / R-38 (No fabricated facts/media):** PASS — tidak ada angka/tanggal/foto/memori fiktif; slot foto kenangan `memories` tetap netral menunggu foto asli pemilik; draf Finale & Surat memakai `approvedByOwner: false`.
- **R-24 / R-26 / R-32 (Semantics, no dead nav, keyboard focus):** PASS secara kode — semua kontrol memakai `<button>` native dengan label jelas, `useDialogFocus` mengelola fokus masuk/keluar dialog, dan tombol `"Warga"` di panduan sesuai dengan HUD.
- **R-35 (Build & verification):** PASS sebagian (build & unit test) — `tsc --noEmit` (0 error), `vitest run` (16/16 lulus), `validate-content.mjs` (template mode OK), dan `vite build` (sukses 6.15s, precache 348.16 KiB). *Catatan jujur:* klik langsung per tombol di browser belum dijalankan pada sesi ini karena koneksi otomasi browser ke Edge tidak tersedia; verifikasi dilakukan lewat inspeksi kode dan unit test `experienceMachine.test.ts` (yang menguji alur penuh `invitation → fallback-2d → finale → letter → kembali`).
- **R-37 (Design direction):** PASS — gaya hangat-manis-santai dikonfirmasi pemilik; dial `ENERGY 2 / RHYTHM 2 / MOTION 2`.
- **R-40 (Image dimensions & hero priority):** PASS — `<img>` hero memakai `width={1376} height={768} fetchPriority="high"`; thumbnail memakai `width={40} height={40}`; potret memakai `width={170} height={170}`.
- **Blok lain di luar perubahan salinan/UI (palet token AA v2, layout responsif, audio default OFF, mode ringan 2D):** tetap dipertahankan dari implementasi sebelumnya tanpa regresi.
