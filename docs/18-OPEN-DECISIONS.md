# Open Decisions — Owner Input Required

These are not filled with guesses. Resolve them before the relevant phase gate.

| ID | Decision | Current known state | Needed by | Impact if unresolved |
|---|---|---|---|---|
| OD-01 | Exact number and names of world areas | Not specified | UX flow freeze | Navigation/story scope |
| OD-02 | Exact Nailong variants/assets to include | Preference is all versions; production list unknown | Asset production | Asset scope, licensing, schedule |
| OD-03 | Asset rights/source | Not confirmed | Before asset integration | Legal/IP release blocker |
| OD-04 | Memory inventory and order | Not supplied in baseline | Content freeze | Gallery cannot be final |
| OD-05 | Personal letter copy | Not supplied | Content freeze | Letter cannot be final |
| OD-06 | Birthday finale wording | Not supplied | Content freeze | Finale cannot be final |
| OD-07 | Invitation and onboarding copy | Not supplied | UX approval | Copy polish |
| OD-08 | Audio inclusion and source | Optional; undecided | Design approval | Optional scope |
| OD-09 | Local collection/progress | Should; undecided | Backlog freeze | State/persistence scope |
| OD-10 | Offline coverage | Should; undecided | Architecture freeze | Cache size and test scope |
| OD-11 | Target device/browser matrix | Not specified | Technical spike | Performance/compatibility claims |
| OD-12 | Numeric performance budgets | To be measured | After spike | Release performance gate |
| OD-13 | Hosting provider/domain | Not specified | Deployment phase | Deployment pipeline |
| OD-14 | Public-link exposure acceptance | Link access confirmed; privacy implications need owner sign-off | Before personal content deploy | Privacy blocker |
| OD-15 | Final color/typography tokens | Draft palette/font candidates only | Design approval | Visual consistency |
| OD-16 | Finale replay/end behavior | Not specified | Flow freeze | Navigation implementation |
| OD-17 | State resume on refresh | Not specified | Architecture freeze | State management |
| OD-18 | Whether route-per-area/deep links needed | Not specified; default is state-based flow | Architecture freeze | Routing complexity |
| OD-19 | Install prompt/education | Optional, not required | UX polish | PWA UX |
| OD-20 | Analytics | None by default | Any instrumentation request | Privacy/security review |

## Decision handling
For each item, record: chosen value, rationale, date, owner approval, affected docs, and whether it changes scope/schedule. Until approved, do not turn an assumption into a fact.

---
## Addendum v1.2 — Keputusan terbuka tambahan (scope open world)
| ID | Decision | Current known state | Needed by | Impact if unresolved |
|---|---|---|---|---|
| OD-21 | Jumlah dan nama final zona | Owner: lebih dari 3 zona. Usulan 6 (nama kerja di doc 24) | Akhir Des 2026 | Aset, peta, jadwal |
| OD-22 | Gaya gerak default (joystick vs tap-to-move) | Usulan: keduanya, pengguna memilih | Prototipe | Kontrol, UAT |
| OD-23 | Mode kamera (third-person follow vs lainnya) | Usulan follow terbatas | Spike | Kamera, collision |
| OD-24 | Sumber karakter 3D (aset resmi berlisensi / komisi / orisinal) | Belum diputuskan; stand-in hanya penanda | **31 Des 2026** | Blocker aset dan hukum |
| OD-25 | Aturan unlock zona/finale (linear vs bebas) | Usulan bertahap, tanpa soft-lock | Flow freeze | Jurnal, peta, validator |
| OD-26 | Jumlah memori dan sebarannya per zona | Owner: konten ada, diserahkan nanti | Content freeze (usulan 11 Apr) | Isi zona, galeri |
| OD-27 | Perilaku setelah finale/surat (lanjut jelajah / ulang / selesai) | Belum ditentukan (terkait OD-16) | Flow freeze | State terminal |
| OD-28 | Musik/ambient per zona | Opsional (terkait OD-08) | Design approval | Aset audio |
| OD-29 | Siklus siang–malam / cuaca | Usulan: tidak di MVP (Could) | Scope freeze | Beban aset |
| OD-30 | Library motion final (GSAP saja vs + Motion) | Usulan GSAP saja (ADR-012) | Spike | Ukuran bundle |
Catat tiap keputusan: nilai, alasan, tanggal, persetujuan owner, dokumen terdampak.
