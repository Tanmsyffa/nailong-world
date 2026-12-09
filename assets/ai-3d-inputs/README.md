# Input Gambar HD untuk Konversi Image-to-3D (`.glb`)

Semua file `.jpg` di folder ini adalah render studio 3D HD tampak depan berlatar putih bersih yang di-generate menggunakan Nano Banana agar siap diunggah 1-klik ke generator **Image-to-3D**:
- **[Tripo3D](https://www.tripo3d.ai/)** (rekomendasi terbaik untuk karakter *chibi/plush*)
- **[Meshy.ai](https://www.meshy.ai/)**
- **[Tencent Hunyuan3D](https://3d.hunyuan.tencent.com/)**

## Cara pasang hasil `.glb` ke dalam game (tanpa ubah kode!)
1. Unggah salah satu gambar `.jpg` dari folder ini ke Tripo3D / Meshy / Hunyuan3D.
2. Ekspor hasil 3D dalam format **`.glb`** (disarankan aktifkan *decimate / mobile-friendly polycount* ±5k–15k triangles).
3. Simpan file `.glb` menimpa nama yang sama persis di `public/assets/3d/citizens/`:
   - `nailong-ceria.jpg` → `public/assets/3d/citizens/nailong-ceria.glb` (dan/atau `nailong-player.glb`)
   - `nailong-ayam.jpg` → `public/assets/3d/citizens/nailong-ayam.glb`
   - `nailong-pahlawan.jpg` → `public/assets/3d/citizens/nailong-pahlawan.glb`
   - `nailong-duyung.jpg` → `public/assets/3d/citizens/nailong-duyung.glb`
   - `nailong-explorer.jpg` → `public/assets/3d/citizens/nailong-explorer.glb`
   - `nailong-bunga.jpg` → `public/assets/3d/citizens/nailong-bunga.glb`
   - `nailong-melet.jpg` → `public/assets/3d/citizens/nailong-melet.glb`
   - `nailong-lentera.jpg` → `public/assets/3d/citizens/nailong-lentera.glb`
4. Refresh browser — model 3D Pixar hasil ekspor langsung terpakai!
