# Anti-Slop Follow-Up Report 004 — Nailong's Wonder World (UI & Visual Redesign)

**Tanggal:** 2026-12-11  
**Audit acuan:** [audit-003-2026-12-11.md](./audit-003-2026-12-11.md) (`#11`–`#18`)  
**Status:** Temuan `#11` s.d. `#18` selesai diperbaiki pada sumber kode dan diverifikasi melalui `typecheck`, `vitest run`, `validate-content`, scan kode, serta `vite build`.

**Design Read (`R-37`):**  
> Reading this as: personal interactive birthday storybook & cozy 3D world (`Nailong's Wonder World`) for a beloved partner, in a warm printed-paper editorial visual language, dial `ENERGY 2 / RHYTHM 2 / MOTION 2`.

---

## Ringkasan Perbaikan per Nomor Temuan

| No. | Aturan | File yang Diperbaiki | Hasil |
|---|---|---|---|
| `#11` | `R-03`, `R-25` | `src/styles/app.css`, `src/features/world/WorldHud.tsx`, `src/app/App.tsx`, `src/content/spike-manifest.ts` | Target sentuh `.text-close-btn`, tombol tutup toast `.toast-banner button`, dan tombol tutup `.diag-head` dinaikkan menjadi minimal `44×44px`; skala responsif kini mencakup ponsel (`<600px`), tablet (`>=600px`), dan desktop (`>=900px`); kontras teks di layar transisi & finale ditempatkan di atas permukaan kertas `--color-surface` (`#FFFDF9` / `#FFFFFF` pada mode kontras tinggi) dengan tinta `#342A3D` (`13:1`). |
| `#12` | `R-01`, `R-04` | `src/features/pause/PauseAndSettings.tsx`, `src/features/finale/FinaleAndLetter.tsx`, `src/content/spike-manifest.ts`, `src/content/types.ts`, `src/components/Icon.tsx`, `src/styles/app.css` | Gradien ungu-pink, palang letterbox hitam, kartu dark-glass, dan lingkaran transparan `sparkle` dihapus total. `ZoneTransitionScreen` diubah menjadi lembar bab buku cerita (`.chapter-plate`) dengan nomor zona (`Zona 01..06`), judul `Fraunces`, garis aksen tipis, subjudul zona, dan ikon `mountain` baru untuk `Puncak Rahasia`. `FinaleScreen` memakai latar ilustrasi senja `/assets/2d/skybox-golden-hour.jpg` di balik tirai krem lembut dan lembar kertas hangat rata kiri (`.finale-paper-sheet`). |
| `#13` | `R-04`, `R-09` | `src/features/pause/PauseAndSettings.tsx`, `src/features/interactions/ObjectSheet.tsx`, `src/features/journal/JournalAndMemories.tsx`, `src/features/fallback/Fallback2DView.tsx`, `src/features/world/WorldHud.tsx`, `src/features/map/WorldMapModal.tsx`, `src/app/App.tsx` | Seluruh pemakaian ikon `sparkle` dekoratif dihapus (diganti `users`, `grid`, `hand`, `check`, atau dihilangkan); kapsul `.status-badge` & `.citizen-role-pill` berulang diganti metadata teks datar (`role · status`), dan `.offline-icon-circle` dihapus. |
| `#14` | `R-14`, `R-05` | `src/features/invitation/EntryScreens.tsx`, `src/styles/app.css` | `OnboardingScreen` diganti daftar bernomor editorial `01 / 02 / 03` berpemisah garis tipis `1px` dengan `<kbd>` ringkas (tanpa 3 `.hint-card` & kotak ikon lavender identik). `IntroScreen` melepas duplikasi gambar sampul `16:9` agar tampil seperti halaman pengantar buku yang lapang. |
| `#15` | `R-06` | `src/styles/app.css`, komponen terkait | `.kicker` uppercase berjarak huruf lebar diganti `.eyebrow-note` (`Fraunces` italic, huruf normal), dan `.meta-field small` kembali memakai huruf normal tanpa `text-transform: uppercase`. |
| `#16` | `R-05`, `R-20`, `R-12` | `src/features/finale/FinaleAndLetter.tsx`, `src/features/journal/JournalAndMemories.tsx`, `src/features/pause/PauseAndSettings.tsx`, `src/styles/app.css` | `LetterScreen` dilepas dari sticky `.screen-header` kaku menjadi halaman surat personal (`.letter-topbar` + `.letter-stationary`); `JournalScreen` & `SettingsScreen` membuang tumpukan kartu `22px` berborder demi daftar berpemisah *hairline* `1px`; `MemoriesGalleryScreen` menata album foto `4:3` 1/2/4 kolom responsif; `LoadingZoneScreen` mengganti cincin SVG kosong menjadi bilah kemajuan horizontal tipis dengan angka `tabular-nums`. |
| `#17` | `R-12`, `R-10`, `R-11` | `src/features/pause/PauseAndSettings.tsx`, `src/styles/app.css` | `PauseMenu` kini tersusun di dalam lembar kertas `.pause-sheet` dengan daftar menu berpemisah garis tipis; `backdrop-filter: blur(4px)` pada `.joystick-base` dihapus; bayangan mengambang dikurangi dan radius `999px` dibatasi hanya untuk kontrol fisik bundar (joystick, tombol aksi bulat, minimap, lencana angka kecil, switch). |
| `#18` | `R-07` | `src/features/map/WorldMapModal.tsx` | `<pattern id="map-dots">` polkadot dihapus dari peta SVG dan teks `"3D"` pada lingkaran peta diganti nomor urut zona `01..06` bergaya `Fraunces`. |

---

## Alasan Singkat per Keputusan Utama (`R-31`)

- **Warna (`R-01`, `R-29`):** Kertas krem hangat (`#FFF9F2` / `#FFFDF9`), tinta plum gelap (`#342A3D`), dan aksen berry tunggal (`#9A4A66`) dipilih agar terasa seperti surat dan buku cerita pribadi, bukan antarmuka dark-glass ungu-pink AI.
- **Tata letak (`R-05`):** Tiap jenis halaman diberi ritme berbeda: sampul asimetris terpisah, intro & panduan bernomor tanpa kotak kembar, surat personal tanpa header lengket, dan transisi zona berbentuk kartu bab ringkas.
- **Tipografi (`R-06`):** `Fraunces` (termasuk versi miring untuk tanggal/penanda bab & salam surat) dipadukan dengan `Nunito Sans` agar judul terasa puitis namun tetap mudah dibaca di kontrol game dan layar kecil.
- **Radius & bayangan (`R-11`, `R-12`):** Sudut `12px–18px` dipakai untuk tombol, dialog, dan lembar kertas agar stabil dan tidak melayang, sementara bentuk lingkaran murni hanya dipakai untuk joystick, tombol aksi sentuh, dan minimap.

---

## Delivery Gate (Full Report — UI & Visual Audit `after`)

### Block 1: Hard Gate (absolute)
- **R-02 PASS:** Hasil `Select-String "—"` di `src/` menunjukkan 0 em-dash pada teks antarmuka & salinan (hanya 3 kemunculan pada komentar internal di `src/content/spike-manifest.ts` dan `src/styles/tokens.css`).
- **R-03 PASS:** Seluruh kontrol interaktif yang diaudit (`.btn`, `.icon-btn`, `.round-btn`, `.text-close-btn`, `.toast-banner button`, `.toggle-pill`, `.segmented-control button`, `.letter-back-btn`) memenuhi minimal `44×44px`; `app.css` memiliki aturan untuk `<600px`, `>=600px`, dan `>=900px` serta `overflow-x: hidden` di root; aman dari horizontal scroll berdasarkan peninjauan CSS.
- **R-17 / R-18 / R-36 / R-38 PASS:** Tidak ada statistik palsu, testimoni fiktif, klaim palsu, atau memori palsu; slot foto `memories` tetap netral (`Slot foto pemilik`).
- **R-23 PASS:** Tidak ada aset gambar/ikon baru yang dibuat tanpa arah desain proyek; ikon garis `users` & `mountain` di `src/components/Icon.tsx` merupakan pelengkap ikonografi UI agar menghilangkan `sparkle`.
- **R-24 / R-26 PASS:** Seluruh tombol navigasi, menu jeda, laci warga, peta, jurnal, galeri, dan surat terhubung langsung ke state `experienceReducer` di `src/state/experienceMachine.ts`.
- **R-25 PASS:** Teks utama di seluruh layar (`InvitationScreen`, `IntroScreen`, `OnboardingScreen`, `LoadingZoneScreen`, `ZoneTransitionScreen`, `PauseMenu`, `SettingsScreen`, `FinaleScreen`, `LetterScreen`) menggunakan tinta `#342A3D` di atas permukaan `#FFFDF9`/`#FFF9F2` (`13:1`) dan putih `#FFFFFF` di atas `#9A4A66` (`5.92:1`).
- **R-27 PASS:** Keadaan kosong (`memories` terkunci, `journal` terkunci, opsi tanpa foto), memuat (`LoadingZoneScreen` dengan progres %), dan error (`RecoverableErrorScreen` + banner `contextLost` + banner `isOffline`) tersedia.
- **R-28 PASS:** Tidak ada seksi FAQ generik.
- **R-32 / R-39 PASS:** Seluruh aksi menggunakan `<button type="button">` native dengan `aria-label` untuk tombol ikon, `useDialogFocus` memindah & mengembalikan fokus keyboard untuk overlay/dialog, `:focus-visible` di `src/styles/tokens.css` tidak dihapus, `button` memakai `cursor: pointer`, dan `reducedMotion` / `prefers-reduced-motion` dipatuhi di `tokens.css` & `useGsapEntrance`.
- **R-33 PASS:** Seluruh perubahan dilakukan langsung pada file sumber TSX dan CSS.
- **R-34 PASS:** Mode `highContrast` dan `textScale` (`sm`/`md`/`lg`) di `src/styles/tokens.css` bekerja selaras dengan variabel warna permukaan baru.
- **R-35 PASS *(build & unit test verified; live browser visual click-through by owner pending)*:** `npm run typecheck` (`0` error), `npm test` (`3` file / `16/16` test lulus), `npm run validate:content` (template mode OK), dan `npm run build` (`vite build` sukses dalam `5.26s`, PWA precache `31 entries / 354.62 KiB`). Catatan jujur: pemeriksaan klik manual langsung di jendela browser seluler & desktop tidak dijalankan lewat otomasi browser pada sesi ini, sehingga verifikasi elemen berbasis kode + unit test `experienceMachine.test.ts` + build produksi.
- **R-37 PASS:** Menggunakan arah desain *warm printed storybook* (`ENERGY 2 / RHYTHM 2 / MOTION 2`).
- **R-40 PASS:** Hero `<img>` di `InvitationScreen` & `FinaleScreen` memiliki `width={1376} height={768}`; `InvitationScreen` membawa `fetchPriority="high"`; potret `84×84` dan thumbnail `40×40` membawa dimensi eksplisit.

### Block 2: Purpose-Gate
- **R-01 PASS:** Gradien AI ungu-pink dan scrim gelap di `ZoneTransitionScreen` & `FinaleScreen` telah dihapus dan diganti latar kertas hangat solid + tirai krem terkalibrasi.
- **R-04 PASS:** Scan `Select-String` atas `src/` mengonfirmasi 0 pemakaian `<Icon name="sparkle">` pada komponen UI; ikon yang tersisa sesuai peran fungsional (`users`, `mountain`, `map`, `book`, `heart`, `sliders`, `hand`, `check`, `grid`).
- **R-06 PASS:** Uppercase wide-tracking kicker dihapus dan diganti `Fraunces` italic berhuruf alami (`.eyebrow-note`).
- **R-07 PASS:** `<pattern id="map-dots">` dihapus dari peta SVG.
- **R-08 PASS:** Tidak ada panah dekoratif berulang di CTA utama.
- **R-09 PASS:** Kapsul `.status-badge` & `.citizen-role-pill` berulang diganti label teks datar `role · status`.
- **R-10 PASS:** `backdrop-filter: blur(4px)` pada `.joystick-base` dihapus (`0` penggunaan `backdrop-filter` di `src/`).
- **R-12 PASS:** Bayangan lembut dikurangi drastis; hanya elemen melayang di atas kanvas 3D dan dialog modal yang memiliki bayangan ringan.
- **R-13 PASS:** Tidak ada neon glow maupun aura bercahaya di UI.
- **R-14 PASS:** Tumpukan 3 kartu fitur identik `OnboardingScreen` dihapus dan diganti daftar bernomor `01–03`.
- **R-19 PASS:** Transisi masuk (`useGsapEntrance`) berdurasi pendek (`0.28s`, stagger `0.055s`) untuk mengarahkan fokus pembacaan dan mati seketika saat `reducedMotion` aktif.
- **R-22 PASS:** Ilustrasi menggunakan artwork asli Nailong di `/assets/2d/` (bukan SVG blob generik).

### Block 3: Liveliness & Craftsmanship
- **ENERGY 2 / RHYTHM 2 / MOTION 2 PASS:** Halaman sampul split penuh, layar intro/panduan lapang, lembar bab transisi zona bertipografi, surat baca bergaya *stationary* bersih, serta galeri album 4:3 menghadirkan variasi ritme antarlayar sambil menjaga satu kesatuan identitas buku cerita hangat (`C-1`–`C-5` terpenuhi).
