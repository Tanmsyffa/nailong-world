# Hi-Fi UI Implementation Handoff (v2)

## 1. Intent
Pengalaman ulang tahun pribadi, hybrid 2D + 3D, berbentuk **semi-open world**. HTML/CSS memegang navigasi, HUD, teks, dialog, galeri, surat, pengaturan. Three.js / R3F memegang dunia, karakter, props, efek. GSAP memegang motion (doc 25).

## 2. Sumber kebenaran visual
- Layar: `mockups/*.png` (v2); HTML sumber di `mockups/src/` boleh dipakai sebagai acuan struktur/CSS.
- Token: `assets/tokens/tokens.css` (kontras terhitung, doc 27 §4). **Jangan** memakai token v1 untuk tombol utama (putih di atas pink gagal AA).
- Ikon: `assets/icons/*.svg`. Font: `assets/fonts/` (OFL, lokal).

## 3. Layout
Mobile-first, kanvas acuan 1080×1920 (CSS 360×640 @3x); desktop 1920×1080 (CSS 1280×720 @1.5x) dengan layout terpisah (landing split, HUD + key hints, peta + panel), bukan mobile yang di-stretch. Target sentuh ≥ 44×44 CSS px; hormati safe area; kontrol dunia tidak boleh menimpa area gestur sistem.

## 4. Navigasi
Tab bawah untuk layar non-dunia: Beranda, Jelajah, Kenangan, Lainnya. Saat berada di dunia, HUD menggantikan tab bawah (zona aktif, jurnal, jeda, minimap, joystick, aksi, peta). Finale dan surat dicapai lewat progres + CTA eksplisit.

## 5. Komponen
`AppShell`, `PrimaryButton`, `SecondaryButton`, `Chip`, `Toggle` (berlabel ON/OFF), `Segmented`; dunia: `Joystick`, `ActionButton`, `ZoneChip`, `MiniMap`, `ProximityPrompt`, `InteractiveHotspot`, `ObjectSheet`, `WorldMap`, `ZoneTransition`, `PauseMenu`, `KeyHints`; konten: `ProgressSummary`, `JournalEntry` (terkunci/ditemukan/dibaca), `MemoryGrid`, `MemoryCard`, `MemoryDetail`, `LetterPage` (+ kontrol ukuran teks); sistem: `SettingsPanel`, `FallbackExperience`, `OfflineNotice`, `LoadingZone`.

## 6. Interaksi
- Semua kontrol: hover/focus/pressed/disabled bila relevan; fokus terlihat (outline 3px ink, offset 3px).
- Tidak mengandalkan warna saja; status = ikon + teks + outline.
- Dialog/sheet punya tutup/kembali eksplisit; fokus kembali ke pemicu.
- Reduced motion: tak ada konten yang bergantung pada animasi; varian per timeline di doc 25.
- Setiap aksi dunia punya jalur DOM (daftar objek, peta, tombol).
- Progres lokal hanya bila SRS-FR-015 diaktifkan; jelaskan perilaku reset.

## 7. Aset
Latar mockup = gambar referensi mood dari owner, bukan scene 3D. Karakter stand-in bukan aset. Foto dan surat dari owner. Jangan mengirim slot netral sebagai kenangan nyata.

## 8. Batas implementasi
Jangan mengarang fakta personal; jangan menganggap mockup = implementasi/animasi/offline selesai; pisahkan data konten dari komponen; pertahankan 2D journey lengkap saat WebGL gagal.
