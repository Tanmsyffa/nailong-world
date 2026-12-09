# Development Roadmap

## 1. Target and planning basis
Target launch: **17 Mei 2027**. Timeline below is a planning envelope, not a claim that work has started or that dates are guaranteed. Scope must be protected; Must requirements take precedence over Should/Could.

## 2. Phases
| Window | Phase | Deliverables | Exit gate |
|---|---|---|---|
| Dec 2026 | Discovery and baseline | PRD/SRS, open decisions, content inventory, risk register | Owner accepts scope |
| Jan 2027 | UX and prototype | Flow, wireframes, design tokens, 2D/3D vertical slice | Design + device feasibility |
| Feb 2027 | Asset production | Approved character/environment/2D assets, content drafts | Asset/content sign-off |
| Mar 2027 | Core implementation | Shell, navigation, scenes, interactions, gallery, finale, letter integration | Feature complete |
| Apr 2027 | QA and optimization | Device testing, fallback, accessibility, performance, bug fixes | Release candidate |
| 1–10 May 2027 | Content freeze and UAT | Final copy/media, owner review, release checks | Go/no-go candidate |
| 11–16 May 2027 | Release buffer | Only critical fixes, production rehearsal, rollback check | Release approval |
| 17 May 2027 | Target launch | Share production link | Smoke test passes |

## 3. Critical path
1. Owner decisions and content collection.
2. Rights-cleared asset direction.
3. 3D feasibility spike on representative device.
4. UX flow and 2D fallback.
5. Core app and content integration.
6. QA/UAT and release.

## 4. Phase gates
### Gate A — Product baseline
Must scope agreed; open decisions assigned; non-goals accepted.

### Gate B — Design approval
Main flow and responsive layouts reviewed; color contrast and accessibility checked; visual direction approved.

### Gate C — Technical feasibility
Representative scene loads, interaction works, fallback works, memory/performance measured.

### Gate D — Content and feature complete
All Must features implemented; content manifest valid; no dummy content; assets cleared.

### Gate E — Release candidate
All P0 QA pass, no P0/P1 defects, UAT signed, deployment and rollback tested.

## 5. Scope control
Any new feature after scope freeze requires impact assessment: effort, schedule, device performance, accessibility, QA, licensing, and content readiness. Defer Should/Could rather than risking Must.

## 6. Contingency
If 3D performance or asset readiness threatens date:
- simplify scene geometry/materials;
- reduce number of explorable spaces;
- use curated camera viewpoints;
- make 2D fallback the default on constrained devices;
- keep gallery/finale/letter intact;
- defer optional audio, collection, and easter eggs.
Never remove accessibility or privacy controls to recover schedule.

---
## 7. Addendum v1.2 — Rencana revisi berbasis zona (USULAN, perlu persetujuan)
Basis: 9 Des 2026 → 17 Mei 2027 (± 23 minggu). Jadwal adalah envelope perencanaan, bukan jaminan, dan belum menandakan pekerjaan telah dimulai.

| Jendela | Fase | Hasil | Gerbang keluar |
|---|---|---|---|
| 9–31 Des 2026 | **0. Keputusan + spike awal** | OD-21–OD-30 dijawab; keputusan sumber karakter (OD-24); inventaris konten dari owner; spike: shell + satu GLB + karakter berjalan di HP target | Gate A + C parsial |
| 4–31 Jan 2027 | **1. Vertical slice** | State machine, hub + 1 zona, joystick + tap-to-move, hotspot DOM+3D, validator di CI, 2D fallback kerangka, lembar ukur spike terisi | Gate C (kelayakan 3D terukur) |
| 1 Feb–14 Mar | **2. Zona 2–4** | Satu zona per ±2 minggu; tiap zona = unit rilis dengan QA-nya sendiri | Zona demi zona lulus uji |
| 15 Mar–11 Apr | **3. Finale, surat, konten nyata** | Zona rahasia/finale, surat, galeri dengan konten asli, peta/jurnal penuh, PWA | Gate D (**content freeze 11 Apr**) |
| 12–30 Apr | **4. Polish + aksesibilitas + performa** | Tuning performa, audit kontras HUD, motion final, mode 2D setara | Release candidate |
| 1–10 Mei | **5. UAT + QA** | UAT owner, perangkat target, rollback test | Gate E |
| 11–16 Mei | **Buffer** | Hanya perbaikan kritis; latihan deploy | Persetujuan rilis |
| 17 Mei 2027 | **Rilis** | Bagikan tautan; smoke test | — |

### Cut-list (urutan pemotongan bila terlambat; tidak pernah memotong aksesibilitas/privasi)
1. Easter egg, musik, partikel ekstra, tier "Hemat".
2. Persistensi progres lintas sesi, install education.
3. Zona 4 (Kastel Harapan) digabung ke hub/zona lain.
4. Zona 3 (Hutan Lentera) dipotong → peta 4 zona + rahasia.
5. Tap-to-move (pertahankan joystick/WASD) — hanya jika spike menunjukkan beban kualitas.
**Tidak dipotong:** 2D fallback, galeri, finale, surat, reduced motion, validator konten, privasi.

### Titik keputusan kritis
- **31 Des:** OD-24 (karakter) — tanpa ini aset 3D tertahan.
- **Akhir Jan:** hasil spike → lock stack atau turunkan ambisi (kamera on-rails / lebih sedikit zona).
- **11 Apr:** content freeze — foto, memori, finale, surat dari owner harus sudah final.
