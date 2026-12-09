# Product Requirements Document — Nailong's Wonder World

| Metadata | Nilai |
|---|---|
| Versi | 1.1 |
| Status | Expanded baseline; menunggu persetujuan scope dan keputusan terbuka |
| Product owner | Pembuat hadiah |
| Penerima utama | Sayang |
| Target rilis | 17 Mei 2027 |
| Platform | Responsive web + PWA |
| Access model | Unlisted/shareable link; no account in MVP |
| Bahasa | Bahasa Indonesia (baseline) |
| Product type | Interactive narrative experience / personal birthday gift |

## 1. Executive summary
Nailong's Wonder World adalah pengalaman hadiah ulang tahun digital yang membawa penerima masuk ke sebuah dunia fantasi kecil. Pengalaman memadukan lingkungan 3D dengan ilustrasi dan UI 2D, eksplorasi area, objek yang dapat disentuh/diklik, konten kenangan personal, momen perayaan, dan surat penutup. Pengalaman harus terasa dirancang khusus, bukan template generik; personalisasi harus berasal dari materi nyata yang diberikan pemilik project.

## 2. Problem statement
Hadiah digital berupa halaman statis berpotensi terasa pasif dan cepat selesai. Project ini bertujuan membuat momen menerima hadiah menjadi sebuah perjalanan interaktif yang mudah diakses dari tautan, tetap nyaman di ponsel, dan tidak mengharuskan penerima memasang aplikasi terlebih dahulu. Tantangan utamanya adalah menyeimbangkan kualitas visual 3D dengan performa perangkat, menjaga navigasi tetap sederhana, dan memastikan konten personal benar-benar autentik.

## 3. Product vision
Menciptakan dunia digital yang hangat, imajinatif, dan personal untuk merayakan ulang tahun Sayang, dengan eksplorasi yang menyenangkan dan penutup emosional yang jelas.

## 4. Confirmed facts vs assumptions
### Confirmed
- Nama: Nailong's Wonder World.
- Penerima disebut “Sayang”.
- Target ulang tahun/rilis: 17 Mei 2027.
- Penerima menyukai semua versi Nailong.
- Karakter/visual menggunakan pendekatan hybrid 2D + 3D.
- Tone cerita menggabungkan petualangan, magis, dan romantis.
- Akses utama melalui tautan.
- Sasaran perangkat mobile dan desktop.

### Working assumptions — wajib divalidasi
- Bahasa UI dan narasi menggunakan Bahasa Indonesia.
- Tidak perlu login, akun, backend, CMS, atau sinkronisasi progress.
- Pengalaman dapat diselesaikan dalam satu sesi dan tidak perlu leaderboard.
- Konten personal disiapkan manual oleh pembuat dan dikemas saat build.
- PWA install prompt bersifat opsional; membuka melalui browser tetap pengalaman utama.
- Tidak ada analytics pihak ketiga pada MVP.

Asumsi bukan fakta. Jika salah satu berubah, update PRD, SRS, architecture decision, backlog, dan QA.

## 5. Goals and measurable outcomes
| Goal | Indikator keberhasilan | Cara verifikasi |
|---|---|---|
| Hadiah mudah dibuka | URL production terbuka di browser mobile dan desktop yang didukung | Smoke test perangkat |
| Alur dapat diselesaikan | Semua langkah utama dari invitation sampai letter dapat dituntaskan | E2E + UAT |
| Interaksi dapat dipahami | Pengguna dapat menemukan cara masuk, berpindah area, membuka objek, dan kembali tanpa bantuan pembuat | Moderated UAT |
| Konten autentik | Seluruh foto/pesan/surat final berasal dari pemilik project dan telah disetujui | Content sign-off |
| 3D tidak memblokir hadiah | Kegagalan WebGL atau perangkat lemah tetap menyediakan alur inti 2D | Fallback test |
| Layak dirilis | Tidak ada blocker/critical; seluruh Must requirement punya bukti lulus | Release gate |

Tidak menetapkan angka FPS, ukuran bundle, atau skor Lighthouse sebagai hasil aktual. Target kuantitatif final ditentukan setelah perangkat uji dan technical spike dipilih.

## 6. Non-goals (MVP)
- User accounts, authentication, profile, password reset.
- Social network, public comments, chat, sharing user-generated content.
- Multiplayer, leaderboard, competitive scoring.
- Backend database atau API transaksional.
- CMS/admin dashboard penuh.
- Payment, ads, commerce, tracking pixel.
- Cloud save atau cross-device progress sync.
- Gameplay kompleks berbasis physics.
- Menyalin atau meng-host aset resmi Nailong tanpa hak/izin yang sesuai.

## 7. Users and jobs-to-be-done
### Primary recipient — Sayang
Needs:
- Memahami cara memulai.
- Menjelajahi pengalaman dengan kontrol sederhana.
- Menikmati tampilan yang konsisten di layar kecil.
- Melihat konten personal yang bermakna.
- Membaca surat tanpa gangguan audio atau animasi.

### Creator / operator — project owner
Needs:
- Mengganti konten tanpa mengubah logika inti.
- Memastikan konten yang belum siap tidak ikut terbit.
- Mengelola aset dengan struktur dan lisensi yang jelas.
- Memverifikasi kualitas sebelum membagikan tautan.

### Link holder
MVP memperlakukan setiap pemegang tautan sebagai pengunjung. Link bukan autentikasi dan dapat diteruskan.

## 8. Experience principles
1. **Personal over spectacle:** konten asli lebih penting daripada jumlah efek.
2. **Clear before clever:** kontrol dan navigasi harus mudah dimengerti.
3. **Hybrid with purpose:** 3D membangun rasa dunia; 2D menangani UI, narasi, galeri, dan aksesibilitas.
4. **Progressive enhancement:** 2D core journey harus tetap tersedia jika 3D gagal.
5. **Respectful motion:** animasi tidak boleh menghalangi baca/navigasi; hormati reduced motion.
6. **No fabricated intimacy:** jangan mengarang kenangan, surat, panggilan, atau detail hubungan.
7. **No asset ambiguity:** status hak penggunaan aset harus jelas sebelum production.

## 9. Narrative structure
| Chapter | Purpose | Required outcome | Content dependency |
|---|---|---|---|
| The Invitation | Menyambut penerima | Pengunjung memahami ini hadiah dan dapat mulai | Copy pembuka final |
| Entering Wonder World | Memperkenalkan dunia dan kontrol | Pengunjung tahu cara bergerak/berinteraksi | Intro, tutorial singkat |
| The Adventure | Eksplorasi area | Pengunjung menemukan titik interaksi | Scene, objek, navigasi |
| Collecting Memories | Menghadirkan konten personal | Pengunjung dapat melihat materi yang disetujui | Foto/teks/urutan memori |
| Secret Celebration | Membangun klimaks ulang tahun | Finale dapat dibuka dan dinikmati | Pesan ulang tahun, visual |
| A Letter for Sayang | Penutup emosional | Surat terbaca utuh dan dapat ditutup/kembali | Surat final dari pemilik |

Urutan rinci, jumlah area, jumlah interaksi, dan jumlah kenangan belum ditentukan; tidak boleh diasumsikan sebagai angka final.

## 10. Scope and priority
### Must — release-critical
- Opening/invitation dan CTA mulai.
- Onboarding singkat atau petunjuk kontrol yang dapat dilewati.
- Struktur dunia dan navigasi area yang jelas.
- Interaksi objek minimal untuk memajukan pengalaman.
- Presentasi karakter/elemen Nailong sesuai hak penggunaan aset.
- Memory gallery dengan konten asli yang disetujui.
- Birthday finale.
- Personal letter.
- Responsive mobile/desktop.
- 2D fallback untuk alur inti.
- Loading, empty, error, offline states yang tidak dead-end.
- PWA manifest dan HTTPS deployment; instalasi tidak boleh diwajibkan.
- QA, accessibility, privacy, dan release verification.

### Should — setelah Must stabil
- Progress/collection lokal.
- Musik latar dengan kontrol eksplisit dan default off.
- Easter eggs.
- Offline cache untuk konten inti dan aset terpilih.
- Transisi/animasi tambahan.

### Could
- Install education screen yang kontekstual.
- Mode eksplorasi ulang setelah finale.
- Preferensi motion/audio yang disimpan lokal.
- Tambahan detail dekoratif yang tidak menambah beban navigasi.

### Won't for MVP
Daftar non-goals di Bagian 6.

## 11. Functional overview
| ID | Capability | Priority |
|---|---|---|
| PRD-F01 | Invitation/start | Must |
| PRD-F02 | Intro/tutorial/control guidance | Must |
| PRD-F03 | World scene and area navigation | Must |
| PRD-F04 | Object/character interaction | Must |
| PRD-F05 | Memory gallery/detail | Must |
| PRD-F06 | Birthday finale | Must |
| PRD-F07 | Personal letter | Must |
| PRD-F08 | Responsive input/layout | Must |
| PRD-F09 | 2D fallback | Must |
| PRD-F10 | PWA metadata and HTTPS deployment | Must |
| PRD-F11 | Local progress/collection | Should |
| PRD-F12 | Audio controls | Should |
| PRD-F13 | Easter eggs | Should |
| PRD-F14 | Offline content cache | Should |

Detailed behavior and acceptance criteria are in SRS.

## 12. UX requirements
- Mobile-first layout; desktop may expand scene composition but must retain obvious controls.
- Touch targets should be comfortably tappable; use WCAG 2.2 AA guidance for target sizing where applicable.
- Do not rely on hover as the only way to discover or activate an interaction.
- Provide visible back/home/close behavior for overlays and dialogs.
- Avoid forced autoplay audio.
- Avoid long blocking intro; provide skip/continue when appropriate.
- Preserve scroll and focus behavior in dialogs.
- Use plain-language labels and meaningful accessible names.
- Prevent accidental navigation loss where meaningful progress exists.

## 13. Content and data policy
- Static content bundle is the baseline.
- Personal images, stories, dates, and letter must be supplied/approved by project owner.
- Do not invent character variant names or imply official canon.
- Store only the minimum local progress state; no personal profile.
- Do not embed private metadata or EXIF in public image assets; strip metadata before build.
- Do not include credentials, tokens, or private keys in frontend files.

## 14. Technical direction
Initial direction: React + TypeScript + Vite; Three.js via React Three Fiber/Drei; Blender pipeline for 3D; PWA plugin; Vitest and Playwright; static HTTPS hosting. Stack is a proposed baseline and must pass a technical spike on target devices before lock-in.

## 15. Success metrics and instrumentation
MVP avoids third-party analytics by default. Success is verified with test evidence and owner UAT rather than invasive tracking. Optional privacy-respecting aggregate metrics require a separate decision and consent/privacy review. No event tracking is assumed.

## 16. Risks and constraints
- 3D performance and device fragmentation.
- Scope expansion from “all versions” of a character preference.
- Third-party IP and asset licensing.
- Personal media privacy and link forwarding.
- Content readiness close to release.
- Autoplay and browser audio restrictions.
- Service-worker cache staleness.
- Accessibility regressions in canvas/3D-only interaction.

See Risk Register.

## 17. Release definition
The product is ready only when:
- all Must requirements have passed acceptance tests;
- all personal content is approved and non-dummy;
- asset provenance and permissions are documented;
- mobile and desktop UAT pass;
- 2D fallback passes;
- no open blocker/critical defect;
- HTTPS, manifest, cache update, and rollback are verified;
- creator explicitly approves the release candidate.

## 18. Open decisions
See `18-OPEN-DECISIONS.md`. Key unresolved items include exact number/identity of areas, content inventory, approved Nailong asset source/license, final copy/letter, audio choice, minimum device/browser matrix, quantitative performance budgets, hosting provider/domain, and whether offline cache/collection are included in MVP.

---
## 19. Addendum v1.2 — Semi-open world (9 Des 2026)
**Perubahan scope yang dikonfirmasi owner:** pengalaman 3D interaktif ala open world; penerima dapat berjalan/mengeksplorasi; dunia lebih besar dari 3 zona; motion dengan GSAP. Desain rinci: `24-OPEN-WORLD-DESIGN.md`; motion: `25-MOTION-SPEC.md`.

| ID | Capability | Priority |
|---|---|---|
| PRD-F15 | Penjelajahan karakter bebas dalam zona (joystick / WASD / tap-to-move) | Must |
| PRD-F16 | Beberapa zona bersambung (usulan 6) dengan streaming dan transisi | Must |
| PRD-F17 | Hotspot berbasis kedekatan dengan jalur DOM setara | Must |
| PRD-F18 | Peta dunia + fast travel ke zona terbuka | Must |
| PRD-F19 | Jurnal penemuan dan unlock memori melalui interaksi | Must (sesi) / Should (persisten) |
| PRD-F20 | Motion sinematik GSAP yang dapat dilewati dan menghormati reduced motion | Must (skip/reduced) / Should (kualitas) |

**Klarifikasi non-goal:** "gameplay kompleks berbasis physics" tetap non-goal. Berjalan memakai kontroler kinematik + collider sederhana tanpa physics engine. Tidak ada combat, musuh, atau multiplayer.

**Prinsip tambahan:** (7) *Eksplorasi punya alasan* — dunia luas hanya bernilai bila setiap zona berisi konten nyata; zona tanpa konten tidak dirilis. (8) *Zona adalah unit rilis* — rilis tetap utuh dengan zona yang selesai.

**Dampak risiko:** performa mobile dan aset 3D naik menjadi risiko utama (R-13–R-15). Spike perangkat menjadi prioritas pertama.
