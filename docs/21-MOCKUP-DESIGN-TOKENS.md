# Mockup Design Tokens (v2)

Sumber kebenaran: **`assets/tokens/tokens.css`** (dan `tokens.json`, dihasilkan dari CSS). Jangan menyalin nilai ke dokumen lain.

## Perubahan dari v1
| Token | v1 | v2 | Alasan |
|---|---|---|---|
| Tombol utama | putih di `#E8A8B8` (1.96:1) | `--color-action #9A4A66` + putih (5.92:1) | Lulus AA |
| `--color-muted` | `#817887` (4.04:1) | `#6B6173` (5.61:1) | Teks kecil |
| `--radius-card` | 28 | 22 (kartu), 16 (kontrol), 28 (sheet) | Bentuk menurut peran |
| Motion | — | `--dur-quick/base/scene`, `--ease-soft` | Selaras doc 25 |
| Fokus | — | outline 3px ink, offset 3px | NFR-A11Y |

Peran tipografi: display = Fraunces (hemat, judul emosional); UI/body = Nunito Sans. Audit kontras per pasangan aktual tetap wajib saat implementasi (teks di atas gambar belum diuji).
