# UI State Matrix

| Component / feature | Required states |
|---|---|
| Invitation CTA | default, pressed, keyboard focus, disabled/loading |
| World area card | locked, available, completed, focused |
| Interactive hotspot | idle, hover, focus, pressed, activated, unavailable |
| Dialog / object detail | open, closed, loading, error |
| Journal entry | locked, discovered, read |
| Memory gallery | empty, populated, loading, failed media |
| Memory detail | valid media, missing media, long description |
| Finale | available, in progress, completed |
| Personal letter | unopened, opened, content unavailable |
| Settings toggle | on, off, focused, disabled |
| 3D runtime | loading, ready, unsupported, context lost, failed |
| PWA / offline | online, offline with cache, offline missing asset, update available |

Do not claim any state is implemented based only on the PNG. Implement and test each state in code.

## Addendum v1.2 — State dunia
| Component / feature | Required states |
|---|---|
| Joystick | idle, aktif, disabled (dialog terbuka), multi-touch cancel |
| Tombol aksi | idle, ada target, pressed, disabled |
| ProximityPrompt | tersembunyi, tampil, objek tidak tersedia |
| Karakter | idle, berjalan, terjebak (memicu anti-stuck), respawn |
| Zona | terkunci, baru ditemukan, dikunjungi, aktif, gagal muat |
| Peta | terbuka, zona terpilih, zona terkunci dipilih |
| Transisi zona | berjalan, dilewati, reduced-motion |
| Jeda | terbuka, menunggu konfirmasi "kembali ke awal" |
| Jurnal | entri terkunci / ditemukan / dibaca |
| Toast unlock memori | tampil, ditutup, reduced-motion |
| Mode kualitas | penuh, hemat (bila ada), ringan 2D |
| Pengaturan | tiap toggle on/off/focused/disabled; ukuran teks 3 level |
| Muat zona | memuat, retry, gagal → tawaran 2D |
Mockup v2 belum mencakup semua state ini (doc 27 §6); tetap harus diimplementasikan dan diuji.
