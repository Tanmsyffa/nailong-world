# 26 — Daftar Kebutuhan Aset

Status kolom: **Ada** (sudah di paket ini), **Dibuat (perlu review)**, **Dibutuhkan** (belum ada), **Owner** (harus dari pemilik project).
Lisensi: `owned | licensed | permission-granted | not-cleared` (lihat doc 06).

## 1. Sudah ada di paket ini
| Aset | Lokasi | Status | Catatan |
|---|---|---|---|
| Font Fraunces + Nunito Sans (latin, woff2) | `assets/fonts/` | Ada | Keduanya SIL OFL; lisensi disertakan. Subset latin saja — cukup untuk Bahasa Indonesia; verifikasi glyph pada konten final |
| Token desain v2 | `assets/tokens/` | Ada | Kontras dihitung (doc 27) |
| Set ikon UI (28 SVG, stroke) | `assets/icons/` | Dibuat — original, `owned` | Konsisten 24px, 1.75 stroke |
| Ikon PWA 192/512/maskable/apple-touch/favicon | `assets/pwa/` | Dibuat — original, `owned` | Motif sparkle; **bukan** aset karakter |
| Manifest PWA template | `assets/pwa/manifest.webmanifest` | Ada | Path ikon disesuaikan saat deploy |
| Diagram tata letak dunia | `assets/diagrams/` | Dibuat | Konsep, bukan peta final |
| Skema + template konten + validator | `content/`, `scripts/` | Ada | Template sengaja kosong |
| Referensi lingkungan | `assets/visual-reference/` | Dari owner | Hanya referensi mood |

## 2. Dibutuhkan — 3D (bottleneck jadwal)
| ID | Aset | Format | Sumber | Status |
|---|---|---|---|---|
| A3D-01 | Karakter Nailong pemain + 12 warga NPC berbeda (`public/assets/3d/citizens/*.glb`) | GLB | **Dibuat (proyek pribadi non-komersial)** via `scripts/generate-glb-assets.mjs` (dapat diganti 1:1 dengan GLB Blender/Tripo/Meshy) | Dibuat (perlu review) |
| A3D-02 | Environment kit fantasi (8 props: kastel, pulau melayang, gazebo pink, lentera kayu, jembatan batu, pohon, bunga, pagar) di `public/assets/3d/props/*.glb` | GLB | Dibuat via `scripts/generate-glb-assets.mjs` mengacu `assets/visual-reference/` (dapat diganti 1:1) | Dibuat (perlu review) |
| A3D-03 | Props hotspot (per zona) | GLB | Cari aset 3D gratis / buat / komisi | Dibutuhkan; jumlah menunggu OD-26 |
| A3D-04 | Collider kasar per zona (`COL_*`) | GLB | Dibuat | Dibutuhkan |
| A3D-05 | ~~Navmesh kasar per zona (untuk tap-to-move)~~ | — | — | **Tidak dibutuhkan** (OD-22: tanpa tap-to-move) |
| A3D-06 | Skybox/lighting bake per zona | KTX2 / HDR | Dibuat | Dibutuhkan |
| A3D-07 | Efek (partikel konfeti/sparkle/kunang-kunang) | Tekstur kecil | Dibuat | Dibutuhkan |

Konvensi: nama objek `SM_` (static mesh), `COL_` (collider), `HS_` (hotspot), `SP_` (spawn point); skala 1 unit = 1 m; origin di dasar; tidak ada transform tak terapply; kompresi (Draco/Meshopt + KTX2) diuji kompatibilitasnya pada perangkat target sebelum dikunci.

## 3. Dibutuhkan — 2D, audio, konten
| ID | Aset | Sumber | Status |
|---|---|---|---|
| A2D-01 | Ilustrasi latar per zona untuk mode 2D (6) | Dibuat/komisi | Dibutuhkan |
| A2D-02 | Ilustrasi objek hotspot untuk dialog | Dibuat/komisi | Dibutuhkan |
| A2D-03 | Karakter 2D (fallback + dialog) | Sama dengan OD-24 | Dibutuhkan |
| AUD-01 | Musik/ambient per zona (opsional, default mati) | **Disertakan (OD-08/28)** — menunggu file berlisensi | Dibutuhkan |
| AUD-02 | SFX UI (tap, unlock, langkah) (opsional, default mati) | **Disertakan (OD-08/28)** — menunggu file berlisensi | Dibutuhkan |
| CON-01 | Foto kenangan asli + alt text + izin publikasi | **Owner** | Menunggu; owner menyatakan konten ada |
| CON-02 | Judul/tanggal/cerita per memori | **Owner** | Menunggu |
| CON-03 | Teks finale | **Owner** | Menunggu |
| CON-04 | Teks surat | **Owner** | Menunggu |
| CON-05 | Teks invitation/onboarding/nama zona final | **Owner** | Menunggu (usulan teks UI ada di mockup, bukan final) |

## 4. Aturan
- Karakter "stand-in" pada mockup adalah penanda posisi, **bukan** aset dan **tidak boleh** dikirim ke production.
- Setiap aset punya catatan provenance (`sourceRecordId`) dan `licenseStatus`; validator memblokir `not-cleared` di production.
- Foto: strip EXIF, buat varian responsif, alt text wajib.
- Lingkungan referensi tidak boleh dipakai sebagai aset production kecuali dinyatakan dan dilisensikan oleh pemiliknya.

## 5. Lembar ukur spike (diisi saat pengujian, bukan ditebak)
| Metrik | Perangkat A | Perangkat B | Perangkat C |
|---|---|---|---|
| Model perangkat / OS / browser | | | |
| Waktu ke interaktif (shell) | | | |
| Waktu muat zona 1 | | | |
| FPS rata-rata & p95 frame time saat berjalan | | | |
| Memori puncak (setelah 2 transisi zona) | | | |
| Suhu/throttling setelah 5 menit | | | |
| Context lost terjadi? | | | |
Angka budget final ditetapkan dari tabel ini (OD-12).
