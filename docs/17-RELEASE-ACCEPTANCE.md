# Release Acceptance and Go/No-Go

## 1. Go criteria
- [ ] Product owner accepts final scope and open decisions.
- [ ] Every Must requirement is implemented and verified.
- [ ] P0 QA cases pass.
- [ ] No open P0/P1 defect.
- [ ] Mobile and desktop device matrix passes.
- [ ] 2D fallback completes core journey.
- [ ] Content is authentic, approved, and final.
- [ ] Character/media/font licenses and permissions reviewed.
- [ ] No dummy/placeholder content in production build.
- [ ] Personal image metadata removed.
- [ ] Accessibility review complete for core UI.
- [ ] Performance budgets measured and accepted on target devices.
- [ ] HTTPS and manifest verified.
- [ ] PWA install behavior checked where supported; install remains optional.
- [ ] Offline claims match actual tested cache coverage.
- [ ] Service-worker update and rollback tested.
- [ ] Owner UAT sign-off recorded.
- [ ] Production smoke test passes.

## 2. No-go conditions
- Any fabricated personal memory/letter/photo is present.
- Required content or rights status unresolved.
- Core journey cannot complete in 2D fallback.
- A P0 issue remains.
- A P1 issue impacts the recipient's core journey, privacy, or accessibility.
- Production URL/HTTPS or cache update is broken.
- Public-link exposure has not been accepted by owner.

## 3. Release record
Record build ID, deployment date/time, URL, tested devices/browser versions, test report, known limitations, owner approval, and rollback target. Do not pre-fill this record before release.

## Addendum v1.2 — Gerbang tambahan dunia
- [ ] Setiap zona terpublikasi dapat dijangkau dari hub (validator) dan berisi konten nyata.
- [ ] QA-W01–W16 dijalankan; bukti tercatat; tidak ada P0/P1 terbuka.
- [ ] Tidak ada kondisi terjebak/soft-lock pada rute uji; anti-stuck terverifikasi.
- [ ] Setiap hotspot dapat diaktifkan lewat 3D dan daftar DOM.
- [ ] Perjalanan penuh selesai di mode 2D tanpa WebGL.
- [ ] Budget performa dunia ditetapkan dari lembar ukur dan terpenuhi pada perangkat target.
- [ ] Semua timeline: skip + reduced-motion terverifikasi.
- [ ] HUD terbaca (scrim/kontras terukur) di semua zona.
- [ ] Aset karakter bukan "stand-in"; provenance + lisensi tercatat.
**No-go tambahan:** karakter stand-in/placeholder terkirim ke production; zona kosong dirilis; hotspot hanya bisa diakses lewat kamera.
