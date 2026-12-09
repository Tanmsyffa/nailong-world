# 24 — Open World Design (Semi-Open World)

**Status:** v1.2 — baseline desain, menunggu persetujuan owner untuk item bertanda *(usulan)*.
**Sumber keputusan:** percakapan owner, 9 Des 2026.

## 1. Keputusan owner (terkonfirmasi)
- Pengalaman harus **interaktif dan 3D**, terasa seperti **open world** yang bisa dijelajahi/dijalani bebas.
- Animasi/motion memakai **GSAP**.
- Dunia **lebih besar dari 3 zona**; penerima harus bisa **mengeksplorasi**.
- Konten kenangan (foto/cerita) **ada**, akan diserahkan nanti.

## 2. Keputusan desain (usulan — perlu persetujuan)
| Topik | Usulan | Alasan |
|---|---|---|
| Bentuk dunia | **Semi-open world**: satu peta kontinu, 6 zona, free-walk di dalam zona | Terasa luas tanpa map raksasa yang berat di HP |
| Jumlah zona | **Disetujui (OD-21):** 1 hub + 4 zona tematik + 1 zona rahasia/finale | Cukup untuk "dunia", masih realistis untuk jadwal |
| Unit rilis | **Satu zona = satu unit rilis** | Jika waktu mepet, rilis tetap utuh |
| Gerak | **Disetujui (OD-22):** Joystick virtual (mobile) + WASD/panah (desktop); **tanpa tap-to-move**. Jalur DOM (peta & daftar objek) tetap wajib | Sederhana, ringan, tanpa navmesh |
| Kamera | Third-person follow, orbit terbatas, tanpa gerak kamera presisi tinggi untuk fungsi esensial | Selaras dengan SRS-FR-003 |
| Fisika | **Tanpa physics engine.** Kontroler kinematik + collider sederhana | Non-goal PRD tetap berlaku |
| Streaming | Muat hub + zona tetangga; bongkar zona lain | Batas memori HP |
| Unlock | **Disetujui (OD-25):** 5 zona jelajah terbuka dari awal; hanya **Puncak Rahasia** (finale) terkunci sampai syarat progres terpenuhi; peta mengizinkan fast travel | Eksplorasi bebas tanpa soft-lock |

## 3. Topologi dunia (disetujui — OD-21 & OD-25)
Nama dan jumlah 6 zona berikut telah **disetujui owner (9 Des 2026)**.

```mermaid
graph TD
  HUB["Pelataran (hub)"] --> TB["Taman Bunga"]
  HUB --> DA["Danau Awan"]
  HUB --> HL["Hutan Lentera"]
  HUB --> KH["Kastel Harapan"]
  KH -. "terbuka setelah progres" .-> PR["Puncak Rahasia (finale)"]
  TB --- DA
  HL --- KH
```
Diagram visual: `assets/diagrams/world-layout-concept.svg`. Mockup: `mockups/08-world-map.png`.

| ID | Zona (final) | Peran | Unlock (disetujui OD-25) |
|---|---|---|---|
| Z0 | Pelataran | Hub, titik mulai & kembali | Terbuka dari awal |
| Z1 | Taman Bunga | Zona jelajah & interaksi awal | Terbuka dari awal |
| Z2 | Danau Awan | Zona jelajah | Terbuka dari awal |
| Z3 | Hutan Lentera | Zona jelajah | Terbuka dari awal |
| Z4 | Kastel Harapan | Zona klimaks naratif | Terbuka dari awal |
| Z5 | Puncak Rahasia | Finale + akses surat | Terkunci hingga syarat progres finale terpenuhi |

Jumlah hotspot per zona dan jumlah memori per zona **ditentukan setelah owner menyerahkan konten** (OD-26). Jangan menetapkan angka sebelum itu.

## 4. Gerak dan kamera
- **Kontroler:** kinematik (kecepatan, percepatan/perlambatan, gravitasi sederhana ke tanah). Nilai numerik di-tuning saat spike.
- **Input (OD-22):** joystick virtual (zona sentuh kiri), tombol aksi (kanan), seret layar untuk kamera; desktop WASD/panah + mouse + `E` interaksi, `M` peta, `J` jurnal, `Esc` jeda. **Tap-to-move tidak digunakan**; akses alternatif tanpa berjalan disediakan lewat jalur DOM (peta + daftar objek per zona).
- **Kamera:** follow dengan damping; batas sudut vertikal; menghindari tembus dinding dengan raycast sederhana; *reduced motion* menurunkan damping/bob dan menonaktifkan shake.

## 5. Collision dan batas
- Collider = mesh sederhana terpisah dari mesh visual (`COL_*`), AABB/capsule.
- Batas zona memakai dinding tak terlihat + penanda visual (pagar, air, tebing).
- **Anti-stuck:** jika karakter tidak bergerak padahal input aktif > ambang (ditentukan di spike), tawarkan "Kembali ke titik aman". Titik aman per zona ada di manifest (`spawnPoint`).
- Jatuh keluar peta → respawn otomatis ke titik aman terakhir.

## 6. Interaksi hotspot
1. Karakter masuk radius hotspot → muncul **ProximityPrompt** + hotspot menyala (ring + ikon; tidak mengandalkan warna saja).
2. Tombol aksi / `E` / ketuk objek → buka dialog (`mockups/07-object-detail.png`).
3. **Setara DOM:** setiap zona punya daftar objek tekstual ("Objek di zona ini") yang bisa dibuka tanpa berjalan, untuk aksesibilitas dan 2D fallback.
4. Tiap hotspot memiliki: `id`, `accessibleLabel`, aksi, status (idle/near/activated/unavailable).

## 7. Streaming dan transisi zona
- Aktif: zona saat ini + tetangga langsung yang sedang didekati. Zona lain dibongkar (dispose geometry/material/texture).
- Koridor/jembatan antar zona dipakai untuk menutupi pemuatan; bila belum siap, tampilkan transisi sinematik (`mockups/09-zone-transition.png`) atau overlay muat (`mockups/04-loading-world.png`).
- Kegagalan muat: retry terbatas satu kali → opsi "Mode ringan 2D" → tidak ada loop retry (SRS-FR-016).
- Angka budget (ukuran aset/zona, draw calls, memori) **belum ditetapkan**; diukur di spike (lihat doc 26 §5).

## 8. Progres dan unlock
- Progres sesi **wajib** (memori terbuka oleh interaksi). Persistensi lintas sesi via `localStorage` **disetujui (OD-09, SRS-FR-015)**.
- Jurnal: status `terkunci / ditemukan / sudah dibaca` ditampilkan dengan ikon + teks (bukan warna saja).
- Tidak boleh ada soft-lock: dari kondisi apa pun pemain dapat membuka peta dan kembali ke hub.
- Perilaku setelah finale/surat **disetujui (OD-16/OD-27):** kembali melanjutkan eksplorasi bebas di dunia dan dapat membuka ulang finale/surat kapan saja.

## 9. Tingkat kualitas
| Tier | Pemicu | Isi |
|---|---|---|
| Penuh | WebGL OK + perangkat memadai | 3D lengkap |
| Hemat | Perangkat lemah (terdeteksi) / pilihan pengguna | Resolusi render turun, efek dikurangi — hanya jika terbukti membantu di spike |
| Ringan 2D | WebGL tidak ada/gagal, atau pilihan pengguna | Pengalaman 2D setara (lihat §10) |

## 10. Kesetaraan 2D fallback
| 3D | Setara 2D |
|---|---|
| Berjalan antar area | Daftar/peta zona yang bisa dipilih |
| Hotspot di dunia | Daftar objek per zona |
| Kamera/atmosfer | Ilustrasi latar per zona |
| Transisi sinematik | Transisi ringan / langsung |
| Finale 3D | Layar finale 2D |
| Surat, galeri, jurnal | Identik (sudah DOM) |
Konten, urutan unlock, dan hasil akhir harus sama.

## 11. Model state (tambahan pada SRS §5)
```mermaid
stateDiagram-v2
  [*] --> booting
  booting --> invitation
  invitation --> onboarding
  onboarding --> loadingZone
  loadingZone --> exploring
  loadingZone --> fallback2d: gagal/WebGL tidak ada
  exploring --> interacting: hotspot
  interacting --> exploring: tutup
  exploring --> map
  map --> loadingZone: pergi ke zona
  map --> exploring: tutup
  exploring --> journal
  journal --> exploring
  exploring --> paused
  paused --> exploring
  exploring --> zoneTransition
  zoneTransition --> exploring
  exploring --> finale: syarat terpenuhi
  finale --> letter
  letter --> exploring: sesuai OD-16
  fallback2d --> finale
```
Semua state dapat keluar; hanya `letter`/akhir yang boleh menjadi terminal sesuai keputusan OD-16.

## 12. Non-goals dunia
Tanpa combat/musuh, tanpa puzzle fisika, tanpa multiplayer, tanpa peta prosedural, tanpa siklus siang-malam di MVP (*Could*), tanpa inventori kompleks.

## 13. Dampak pada dokumen lain
Lihat `28-CHANGELOG-V1.2.md`. Requirement terukur: SRS-FR-018 s.d. SRS-FR-027.
