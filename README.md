# Nailong's Wonder World

**Nailong's Wonder World** adalah website hadiah ulang tahun interaktif berbasis web (3D + mode ringan 2D / PWA) yang dibuat khusus untuk **Najwa Asyifatuzakia (Kia)**. Pengguna dapat menjelajahi dunia kecil berisi enam zona, menyapa para warga Nailong, mengumpulkan catatan jurnal serta kenangan, hingga membuka rangkaian kejutan dan surat personal di Puncak Rahasia.

## Fitur Utama

- **6 Zona 3D yang Terhubung**: *Pelataran*, *Taman Bunga*, *Danau Awan*, *Hutan Lentera*, *Kastel Harapan*, dan zona penutup *Puncak Rahasia*. Setiap zona memiliki latar langit panorama tersendiri, properti 3D `.glb`, gerbang portal antar-zona, dan Peta Dunia interaktif.
- **19 Warga Nailong yang Hidup**: warga Nailong di setiap zona dapat disapa untuk membuka cerita, jurnal, atau kenangan. Mereka juga berjalan santai di sekitar zona, mendekat untuk menyambut, saling berbincang, dan tampil dalam pilihan mode **HD 2.5D** atau **3D GLB**.
- **Babak Akhir Multi-Tahap di Puncak Rahasia**:
  - Reuni kecil warga Nailong dari berbagai zona di puncak bukit.
  - Momen **Tiup Lilin & Buat Harapan** (tekan & tahan tombol atau tiup lewat mikrofon opsional).
  - **Langit Lentera** berisi catatan-catatan kecil personal.
  - **Tumpukan Foto Polaroid** yang bisa dibalik untuk membaca cerita di sisi belakang.
  - **Amplop Bersegel Lilin** yang membuka ucapan dan **Surat Personal**.
  - **Kartu Janji Kecil** (kupon dunia nyata yang bisa diklaim dan tersimpan otomatis).
  - **Kapsul Harapan** lengkap dengan pratinjau dan unduh **Kartu Kenangan (`.png`)**, plus **P.S. Rahasia** di bagian akhir.
- **Responsif, Aksesibel, & Ramah Perangkat**:
  - Kontrol sentuh (joystick + tombol aksi) untuk ponsel/tablet dan keyboard (`WASD`/panah, `E`, `Space`, `M`, `J`, `Esc`) untuk desktop.
  - **Mode Ringan 2D** yang setara bila perangkat tidak mendukung WebGL atau pengguna memilih mode hemat performa.
  - **Mode Foto** untuk menyembunyikan HUD, **musik kotak musik** per zona (mati secara bawaan), pengaturan ukuran teks, kontras tinggi, kurangi gerak (`reduced-motion`), serta penyimpanan progres lokal (`localStorage`) agar halaman tidak mengulang dari awal saat di-refresh.
  - Dukungan PWA (offline shell) dan header keamanan HTTP + CSP siap pakai di `vercel.json`.

## Teknologi

- **Frontend & UI:** React 19, TypeScript, Vite 6, GSAP
- **Dunia 3D:** Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`
- **PWA & Pengujian:** `vite-plugin-pwa`, Vitest, jsdom
- **Deployment:** Vercel (`vercel.json` dengan rewrite SPA, cache aset, dan CSP)

## Struktur Folder

| Path | Penjelasan |
|---|---|
| `src/` | Kode utama aplikasi: state machine, dunia 3D, HUD, peta, jurnal, kenangan, Babak Akhir, dan styling |
| `public/assets/` | Aset produksi: model 3D `.glb`, potret warga Nailong HD, 6 skybox panorama, dan tekstur permukaan |
| `public/fonts/` & `public/icons/` | Font lokal (`Fraunces` & `Nunito Sans` beserta lisensi OFL) dan ikon PWA |
| `content/` & `scripts/` | Skema validasi konten serta skrip utilitas generator dan impor aset `.glb` |
| `docs/` | Dokumentasi perencanaan produk, arsitektur, UX, keamanan, dan pengujian |
| `vercel.json` | Konfigurasi hosting Vercel, header keamanan (CSP, HSTS, Permissions-Policy), dan cache |

## Menjalankan Secara Lokal

Prasyarat: Node.js 18+.

```bash
npm install
npm run dev              # Jalankan dev server lokal (Vite)
npm run typecheck        # Pemeriksaan TypeScript strict
npm run test             # Jalankan seluruh unit test (Vitest)
npm run validate:content # Validasi manifest konten
npm run build            # Build produksi + PWA service worker
```
