# 27 — Mockup v2: Inventaris, Perubahan, dan Kontras

Mockup v2 menggantikan v1 (`mockups/archive/v1/`). Semua adalah **referensi visual statis**; bukan bukti implementasi, performa, atau QA. Sumber HTML tiap layar: `mockups/src/`; generator: `mockups/build/build_mockups.py` (Playwright, 1080×1920 mobile, 1920×1080 desktop). Contact sheet: `mockups/00-all-screens-contact-sheet.png`.

## 1. Mengapa v2
v1 hanya mencakup navigasi kartu area. v2 menambah layar dunia yang dijelajahi (HUD, joystick, prompt hotspot, peta, transisi zona, jeda) dan memperbaiki masalah v1.

## 2. Inventaris layar
| ID | File | Isi | Relevan ke |
|---|---|---|---|
| M01 | `01-cover-invitation` | Undangan, tanggal, CTA | SRS-FR-001 |
| M02 | `02-opening-intro` | Pembuka cerita, slot karakter | FR-001/002 |
| M03 | `03-onboarding-controls` | Pilih joystick/ketuk lantai, petunjuk kontrol, lewati | FR-002, FR-018 |
| M04 | `04-loading-world` | Progres muat, opsi mode ringan 2D | FR-003, FR-016, FR-021 |
| M05 | `05-world-exploring` | HUD: zona aktif, jurnal, jeda, minimap, joystick, aksi, peta | FR-018/019 |
| M06 | `06-world-hotspot-prompt` | Hotspot menyala + prompt dekat objek | FR-022 |
| M07 | `07-object-detail` | Dialog objek (slot ilustrasi, aksi utama/sekunder) | FR-005/022 |
| M08 | `08-world-map` | Peta: posisi, baru ditemukan, terkunci, pergi ke zona | FR-023 |
| M09 | `09-zone-transition` | Sinematik masuk zona (skippable) | FR-021/027 |
| M10 | `10-journal` | Progres, status entri (ikon+teks) | FR-024 |
| M11 | `11-memories-gallery` | Slot terbuka/terkunci | FR-007 |
| M12 | `12-memory-detail` | Slot foto, judul/tanggal/cerita (diisi owner), prev/next | FR-007 |
| M13 | `13-birthday-finale` | Finale, slot teks ucapan | FR-008 |
| M14 | `14-personal-letter` | Kertas surat, ukuran teks, tutup | FR-009 |
| M15 | `15-settings` | Gerak, mode ringan, kontras, ukuran teks, gaya gerak, suara | FR-025/026, NFR-A11Y |
| M16 | `16-2d-fallback` | Mode 2D setara dengan peta + daftar zona | FR-011 |
| M17 | `17-offline-missing` | Offline, konten belum tersimpan, coba lagi | FR-013/016 |
| M18 | `18-pause-menu` | Lanjut, peta, jurnal, pengaturan, kembali | FR-025 |
| D01 | `d1-landing` | Landing desktop split | FR-001/010 |
| D02 | `d2-world-hud` | HUD desktop + petunjuk WASD/E/Esc | FR-018/022 |
| D03 | `d3-world-map` | Peta + daftar zona | FR-023 |
| D04 | `d4-memory-detail` | Galeri + panel detail | FR-007 |

## 3. Perubahan dari v1
| Masalah v1 | Perbaikan v2 |
|---|---|
| CTA putih di atas `#E8A8B8` = **1.96:1** (gagal AA) | CTA utama memakai `--color-action #9A4A66` + putih = **5.92:1** |
| Teks muted `#817887` = **4.04:1** pada canvas | `--color-muted #6B6173` = **5.61:1** |
| Tidak ada layar dunia yang dijelajahi | M03–M09, M18, D02, D03 |
| Smiley generik sebagai karakter | Penanda "stand-in karakter" bertepi putus-putus, eksplisit bukan aset |
| Tombol "Simpan momen ini" di surat (tidak ada di SRS) | Dihapus; diganti "Ukuran teks" + "Tutup surat" |
| Desktop berteks Inggris | Bahasa Indonesia |
| Status hanya via warna | Status memakai ikon + teks + outline (terkunci/ditemukan/dibaca) |
| Toggle hanya warna | Toggle berlabel ON/OFF |
| Hanya 3 area | Peta 6 zona (nama kerja) |
| Foto slot terlihat seperti konten | Lencana "Slot" + isian bertepi putus-putus "diisi pemilik" |

## 4. Kontras (dihitung, WCAG 2.x relative luminance)
| Pasangan | Rasio | Hasil |
|---|---|---|
| Ink `#342A3D` / canvas `#FFF9F2` | 13.00 | Lulus AA/AAA |
| Muted-strong `#6B6173` / canvas | 5.61 | Lulus AA |
| Putih / action `#9A4A66` | 5.92 | Lulus AA |
| Action `#9A4A66` / canvas (teks tautan) | 5.66 | Lulus AA |
| Ink / primary `#E8A8B8` | 6.94 | Lulus AA |
| Ink / lavender · sage · butter | 10.76 · 10.85 · 10.81 | Lulus |
| Muted-strong / lavender | 4.64 | Lulus AA teks normal (tipis; gunakan ≥ 12px bold) |
| *v1:* putih / primary `#E8A8B8` | 1.96 | **Gagal** |
| *v1:* muted `#817887` / canvas | 4.04 | **Gagal** teks kecil |

**Belum diuji:** teks di atas gambar (judul di atas latar 3D/ilustrasi) — butuh scrim terukur di implementasi; kontras indikator fokus pada semua latar; ukuran target sentuh pada perangkat nyata (mockup dirancang ≥ 44px, belum diukur di device).

## 5. Aturan konten pada mockup
Teks UI (label, tombol, petunjuk) adalah **usulan copy** dan belum disetujui owner. Tidak ada foto, kenangan, tanggal hubungan, atau isi surat yang direkayasa; area tersebut berupa slot netral. Nama zona = nama kerja (OD-21). Latar dunia memakai gambar referensi dari owner dengan variasi crop/filter untuk simulasi zona — bukan aset zona final.

## 6. Belum tercakup
Layar mode kualitas "Hemat", toast unlock memori, state error galeri/gambar gagal, state "update tersedia", mockup tablet, dan landscape mobile. Tambahkan setelah scope freeze; state tercantum di `22-MOCKUP-STATE-MATRIX.md` dan harus diimplementasikan serta diuji walau belum dimockup.
