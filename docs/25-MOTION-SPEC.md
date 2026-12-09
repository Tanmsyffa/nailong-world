# 25 — Motion Specification (GSAP)

**Status:** v1.2 baseline. Lisensi GSAP diperiksa dari sumber resmi pada 9 Des 2026: toolset GSAP termasuk plugin sebelumnya berbayar kini gratis, termasuk penggunaan komersial, di bawah *Standard "No Charge" License* (efektif 30 Apr 2025). Catat versi dan URL lisensi di manifest aset saat lock-in.

## 1. Pembagian peran
| Lapisan | Alat | Tugas |
|---|---|---|
| Dunia 3D | R3F / Drei / Three.js | Render, kamera, karakter, partikel |
| Motion sinematik dan UI | **GSAP** (`gsap`, `@gsap/react` `useGSAP`) | Timeline intro/transisi/finale, transisi layar, reveal teks |
| Scroll-driven | GSAP ScrollTrigger | Hanya untuk layar berbasis scroll (surat, galeri) bila perlu |
| Fallback sederhana | CSS transition | Hover/focus/pressed ringan |

**ADR-012 (usulan):** GSAP menjadi satu-satunya library motion untuk menjaga ukuran bundle. Motion (ex-Framer Motion) tidak dipakai kecuali spike membuktikan GSAP kurang cocok untuk transisi komponen React. Perubahan perlu ADR baru.

## 2. Token motion
Sumber: `assets/tokens/tokens.css` (`--dur-quick 160ms`, `--dur-base 280ms`, `--dur-scene 900ms`, `--ease-soft`). Padanan GSAP: `quick=0.16s`, `base=0.28s`, `scene=0.9s`, ease `power3.out` untuk masuk, `power2.inOut` untuk perpindahan kamera. Angka final di-tuning di prototipe.

## 3. Katalog timeline
| ID | Momen | Elemen | Skippable | Reduced-motion |
|---|---|---|---|---|
| T01 | Invitation masuk | Judul, CTA, latar | — | Tanpa gerak; fade ≤ 1 langkah |
| T02 | Mulai → onboarding | Transisi layar | Ya | Potong langsung |
| T03 | Masuk dunia | Kamera dolly ringan dari langit ke karakter | **Ya** | Potong ke posisi akhir |
| T04 | Hotspot menyala | Ring + sparkle | — | Ring statis |
| T05 | Interaksi dibuka | Sheet naik, objek fokus | — | Fade |
| T06 | Memori terbuka | Kartu galeri berubah dari terkunci ke terbuka + toast | — | Ganti state tanpa animasi |
| T07 | Transisi zona | Letterbox, judul zona, kamera | **Ya (ketuk)** | Judul zona + fade singkat |
| T08 | Peta buka/tutup | Panel + marker | — | Fade |
| T09 | Finale | Kamera, konfeti/partikel, teks ucapan | **Ya** | Teks statis + partikel dimatikan |
| T10 | Surat dibuka | Kertas membuka, teks tampil utuh | **Ya** | Langsung tampil |

## 4. Aturan
1. Semua timeline dibuat dalam `useGSAP` dengan scope/cleanup; tidak ada tween yatim saat unmount.
2. Properti objek 3D dianimasikan lewat **ref** (position, rotation, material), **bukan state React per frame**.
3. `gsap.matchMedia()` untuk menerapkan varian `prefers-reduced-motion`; pengaturan "Kurangi gerakan" di app memakai jalur yang sama.
4. Teks tidak dianimasikan saat sedang dibaca (surat, kenangan). Reveal selesai sebelum pengguna perlu membaca.
5. Tidak ada kedipan > 3 kali per detik; tidak ada strobo.
6. Setiap sekuens non-esensial punya skip. Tidak ada sekuens yang mengunci input > yang ditentukan di prototipe.
7. Tab tidak aktif → jeda timeline dan render loop; lanjut saat kembali.
8. Kamera follow tidak ditangani timeline GSAP; hanya transisi/sinematik yang mengambil alih kamera sementara lalu mengembalikannya.
9. Audio tidak dipicu otomatis oleh timeline.

## 5. Akseptansi
Setiap timeline: ada varian reduced-motion, skip (jika ditandai), cleanup terbukti (tidak ada kebocoran listener/tween setelah pindah state), dan diuji di perangkat target. Bukti dicatat di QA; jangan klaim lulus tanpa hasil uji.
