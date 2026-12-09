# Hi-Fi Mockups v2

PNG referensi visual statis. Mobile 1080×1920, desktop 1920×1080. `00-all-screens-contact-sheet.png` hanya ringkasan; gunakan PNG individual untuk implementasi. Inventaris + kontras: `docs/27-MOCKUP-V2-INVENTORY.md`.

- `src/` — HTML sumber tiap layar (acuan struktur/CSS; bukan kode produksi)
- `build/` — generator: `python3 build_mockups.py && python3 contact_sheet.py` (butuh Playwright + Chromium)
- `mockup-manifest-v2.json` — daftar layar
- `archive/v1/` — arsip mockup v1 (digantikan oleh v2)

Slot foto/surat netral dan karakter "stand-in" disengaja: tidak ada konten personal atau aset karakter yang direkayasa. Latar dunia memakai gambar referensi mood dari owner (`assets/visual-reference/`).
