# Risk Register

| ID | Risk | Likelihood/impact | Mitigation | Trigger/owner action |
|---|---|---|---|---|
| R-01 | 3D scene too heavy for mobile | Medium/High | Early device spike, optimize, 2D fallback | If frame pacing/memory fails, simplify scene |
| R-02 | Scope expands due to all character versions | High/High | Confirm exact asset scope; prioritize representative approved presentation | Freeze list before asset production |
| R-03 | Character asset rights unclear | Medium/High | Provenance and permission gate; original alternative | Exclude uncleared asset |
| R-04 | Personal content arrives late | Medium/High | Collection checklist and content freeze | Use approved reduced scope, never fabricate |
| R-05 | Private photos exposed via forwarded link | Medium/High | Treat link as public to holders; owner approval | Remove content not suitable for sharing |
| R-06 | Device/browser WebGL inconsistency | High/Medium | Capability detection and 2D journey | Route unsupported devices to fallback |
| R-07 | PWA cache stale | Medium/Medium | Versioned cache and update tests | Roll back or invalidate cache |
| R-08 | Audio blocked by browser | Medium/Low | Explicit user initiated playback; optional | Journey remains silent-capable |
| R-09 | Accessibility only considered late | Medium/High | Include in design and acceptance criteria | Block release on core access barrier |
| R-10 | Last-minute content/design changes | High/Medium | Content freeze and release buffer | Defer noncritical changes |
| R-11 | Font or asset loading delays | Medium/Medium | Subset/preload carefully; fallback fonts | Profile on target network |
| R-12 | No verified device matrix | Medium/High | Select real devices early | Do not claim broad support |

## Addendum v1.2
| ID | Risk | Likelihood/impact | Mitigation | Trigger/owner action |
|---|---|---|---|---|
| R-13 | Performa open world di HP (draw call, memori, panas) | High/High | Spike dini; streaming; baked lighting; instancing; mode 2D | Jika lembar ukur gagal → kurangi zona/kamera on-rails |
| R-14 | Aset 3D (karakter + 6 zona) tidak selesai tepat waktu | High/High | Zona = unit rilis; kit modular; cut-list doc 08 | Potong zona sesuai urutan |
| R-15 | Lisensi/sumber karakter belum diputuskan (OD-24) | High/High | Keputusan paling lambat 31 Des; opsi orisinal | Tanpa keputusan → aset 3D tertahan |
| R-16 | Kontrol sentuh sulit (joystick/kamera) | Medium/High | Tap-to-move, uji penerima-like, kontrol dapat diganti | Jika UAT sulit → default tap-to-move |
| R-17 | Mabuk gerak/ketidaknyamanan kamera | Medium/Medium | Reduced motion, kamera damping, skip sinematik | Perlambat/hapus gerak kamera |
| R-18 | Konten kenangan datang terlambat → zona kosong | Medium/High | Content freeze 11 Apr; zona tanpa konten tidak dirilis | Kurangi zona, jangan isi dummy |
| R-19 | Kebocoran memori pada streaming zona | Medium/High | Dispose eksplisit; QA-W07 | Batasi zona aktif jadi 1 |
| R-20 | Konflik GSAP–R3F (tween vs frame loop, state per frame) | Medium/Medium | Animasi via ref; aturan doc 25 §4 | Pisahkan kamera follow dari timeline |
| R-21 | Beban kerja untuk satu orang/tim kecil | High/High | Cut-list, prioritas Must, tidak ada fitur baru setelah scope freeze | Tegakkan impact assessment |
