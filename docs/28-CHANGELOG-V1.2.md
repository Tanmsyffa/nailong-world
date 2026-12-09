# 28 — Changelog v1.2 dan Dampak Perubahan Scope

**Tanggal:** 9 Des 2026 · **Pemicu:** owner meminta pengalaman 3D interaktif ala open world, motion dengan GSAP, dan dunia lebih besar dari 3 zona.

## 1. Ringkasan
v1.1 = alur kartu area + hotspot. v1.2 = **semi-open world**: karakter berjalan bebas di dalam zona, 6 zona bersambung, peta + fast travel, motion sinematik GSAP. Seluruh aturan integritas konten, 2D fallback wajib, dan "tanpa klaim QA tanpa bukti" tetap berlaku.

## 2. Perubahan per dokumen
| Dokumen | Perubahan |
|---|---|
| 01 PRD | Addendum scope: PRD-F15–F20; klarifikasi non-goal "gameplay kompleks berbasis physics" |
| 02 SRS | SRS-FR-018–027; state model diperluas; NFR performa dunia |
| 03 User flow | Alur eksplorasi, peta, jeda |
| 04 Design system | Token v2 (aksi, muted), komponen dunia, referensi motion |
| 05 Arsitektur | GSAP, kontroler kinematik, streaming zona, collider, tidak ada physics engine |
| 07 QA | Kasus uji dunia (QA-W01–W16) |
| 08 Roadmap | Jadwal 9 Des 2026 → 17 Mei 2027 berbasis zona |
| 09 Backlog | Epic E-W1–E-W10 |
| 10 Asset guide | Merujuk doc 26 |
| 13 ADR | ADR-010–014 |
| 14 Traceability | Baris FR-018–027 |
| 16 Risk | R-13–R-21 |
| 17 Release | Gate tambahan dunia |
| 18 Open decisions | OD-21–OD-30 |
| 19–23 | Disegarkan ke mockup v2 |
| **Baru** 24, 25, 26, 27, 28 | Desain dunia, motion, aset, mockup v2, changelog |

## 3. Konflik yang diselesaikan
| Konflik | Resolusi |
|---|---|
| "Hindari kamera presisi tinggi untuk navigasi esensial" vs free-roam | Free-roam diizinkan; **semua** aksi esensial punya jalur DOM (peta, daftar objek, tombol) |
| Non-goal physics vs berjalan di dunia | Tidak ada physics engine; kontroler kinematik + collider sederhana |
| 2D fallback wajib vs open world | Kesetaraan fungsional didefinisikan di doc 24 §10 dan diuji |
| Zona banyak vs konten belum ada | Zona = unit rilis; tidak ada zona kosong dirilis; hotspot dibatasi oleh konten nyata |
| Waktu ±23 minggu | Jadwal usulan dengan cut-list (doc 08) |

## 4. Yang TIDAK berubah
Nama produk, penerima, tanggal rilis, tanpa akun/backend, konten personal hanya dari owner, aset berlisensi, audio default mati, reduced motion, HTTPS/PWA opsional.

## 5. Yang harus diputuskan owner
OD-21–OD-30 di `18-OPEN-DECISIONS.md`. Terpenting: nama/jumlah final zona (OD-21), sumber karakter 3D (OD-24), jumlah dan sebaran memori (OD-26).

## 6. Status verifikasi paket ini
- Validator konten dijalankan: template lolos mode template, **gagal** di mode production (benar, karena kosong), dan uji negatif menangkap placeholder/lisensi/zona tak terjangkau.
- Mockup dirender dan diperiksa visual (overflow diperbaiki).
- **Belum ada:** implementasi UI, spike 3D, uji perangkat, audit kontras terhadap gambar, uji aksesibilitas, atau QA apa pun. Tidak ada klaim lulus.
