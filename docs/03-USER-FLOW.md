# User Flow and Interaction Model

## 1. Primary journey
`Link open → Boot/loading → Invitation → Start → Short onboarding → World hub → Explore area → Interact → Memories → Celebration finale → Personal letter → End/replay`

The exact number of areas and ordering of optional interactions remain owner decisions.

## 2. Flow detail

### A. Entry
1. Visitor opens shared URL.
2. App loads shell and checks runtime capability.
3. If 3D capability is available, prepare initial scene progressively.
4. If unavailable or fatal, select 2D mode.
5. Render invitation and primary CTA.
Failure: show recoverable loading/error state; do not strand on spinner.

### B. Start and onboarding
1. Visitor activates start.
2. Transition is guarded against double activation.
3. Show concise control hints.
4. User dismisses or completes guidance.
5. Enter hub.
Hints must not assume desktop mouse; explain touch and pointer as appropriate.

### C. Hub and area exploration
1. Show available destinations.
2. Visitor chooses an area or an obvious next action.
3. Load only the selected area's required assets.
4. Show progress if loading is perceptible.
5. Expose back/home and current location.
6. Interact with visible targets.
7. Show clear response (animation, panel, text, or state change).
No required content may be hidden behind a hover-only trigger.

### D. Memory gallery
1. Visitor opens memory location/interaction.
2. Gallery displays only approved items.
3. Visitor opens a memory detail.
4. Detail supports close/back and next/previous only if explicitly designed.
5. Return to gallery or world.
Empty state is not permitted in a release-ready required gallery; if no real content is ready, that feature is not ready for release.

### E. Finale and letter
1. Finale unlock condition is met through the approved route.
2. Celebration scene or 2D equivalent appears.
3. Visitor activates continue/open letter.
4. Letter is shown as readable content, with no forced audio.
5. Visitor can close, return, or replay according to final decision.
Do not invent a forced ending or auto-play sequence that prevents reading.

## 3. Navigation rules
- Every modal/panel has a visible close/back action.
- Browser back behavior must be tested and intentionally mapped.
- Home/hub route is always available after entering the world.
- A deep interaction must not create an unrecoverable dead end.
- If state is not URL-addressable, refresh returns to a safe entry state rather than corrupted state.
- Focus returns to the triggering control when a dialog closes.

## 4. Alternate flows
| Scenario | Alternate behavior |
|---|---|
| First visit | Show short controls guidance |
| Returning visit | Skip or collapse repeated guidance only if preference storage is enabled |
| WebGL unavailable | 2D journey |
| Reduced motion enabled | Reduce parallax, camera motion, transitions |
| Audio disabled | All narrative remains available |
| Offline with cache | Serve cached shell/assets |
| Offline without cache | Explain connection required for uncached resources |
| Image unavailable | Safe fallback and readable caption |
| Storage blocked | Session-only progress |
| User refreshes mid-journey | Return to stable entry or documented resume behavior |
| User rotates device | Reflow layout; preserve current logical state |
| User uses keyboard | Semantic controls and focus order |

## 5. Interaction patterns
- Tap/click targets must have visible affordance.
- Avoid tiny hotspots and ambiguous overlapping objects.
- Use one primary action per panel.
- Provide pressed/selected/disabled states.
- Do not rely on color alone.
- Avoid motion as the only feedback; pair it with text/state.
- Provide skip for nonessential animation.
- Do not autoplay sound.

## 6. Navigation map
The application has a narrative state machine rather than a complex URL hierarchy in MVP. A route-per-area approach is optional and must be decided before deep-link support is implemented.

---
## 7. Addendum v1.2 — Alur eksplorasi
`Invitation → Onboarding (pilih gaya gerak, petunjuk) → Muat zona → Eksplorasi bebas → Mendekati hotspot → Interaksi → (memori/jurnal terbuka) → Peta/fast travel → Zona berikutnya (transisi) → Syarat finale → Finale → Surat`

### Aturan
- Dari **Eksplorasi**: aksi selalu tersedia — Peta (`M`), Jurnal (`J`), Jeda (`Esc`/tombol), Pengaturan.
- Mendekati hotspot → prompt; tombol aksi/`E`/ketuk objek → dialog; tutup → fokus kembali ke kontrol pemicu dan karakter tetap di tempat.
- Peta: pilih zona terbuka → muat zona → eksplorasi. Zona terkunci menampilkan alasan terkunci.
- Jeda: menghentikan gerak/animasi; "Kembali ke awal" meminta konfirmasi bila ada progres sesi.
- Gagal muat zona → retry sekali → tawarkan mode 2D (tidak buntu).
- Beralih ke Mode ringan 2D mempertahankan progres sesi.
- Browser Back: dipetakan ke "tutup panel/dialog teratas"; jika tidak ada panel, membuka Jeda (bukan keluar dari situs tanpa konfirmasi) — keputusan final OD-18.

| Skenario | Perilaku |
|---|---|
| Karakter terjebak | Tombol "Kembali ke titik aman" muncul setelah ambang anti-stuck |
| Rotasi perangkat | Reflow HUD; posisi logis tetap |
| Tab disembunyikan | Jeda otomatis render + timeline |
| Context lost | Pesan ringan + pemulihan; bila gagal → mode 2D |
| Zona terkunci dipilih di peta | Tampilkan petunjuk cara membuka; tidak berpindah |
| Setelah finale/surat | Sesuai OD-16/OD-27 (lanjut jelajah / ulang / selesai) |
