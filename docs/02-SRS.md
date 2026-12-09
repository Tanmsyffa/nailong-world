# Software Requirements Specification (SRS)

## 1. Purpose and conventions
Dokumen ini menerjemahkan PRD v1.1 menjadi requirement yang dapat diimplementasikan dan diuji. **MUST** adalah kewajiban rilis; **SHOULD** adalah target setelah Must stabil. Setiap requirement memiliki acceptance criteria. Semua requirement wajib ditautkan ke backlog dan test case.

## 2. System context
- Client-side responsive web application.
- Static content/assets shipped with deployment.
- No user account or server-side personal data for MVP.
- Optional browser-local storage for non-sensitive progress.
- WebGL/3D is an enhancement; core content journey must remain possible in 2D.

## 3. Functional requirements

### SRS-FR-001 — Entry and invitation (MUST)
- Render invitation without requiring login or installation.
- Provide one clear primary start action.
- Prevent duplicate start actions while transition is pending.
- Show recoverable loading/error state.
**Acceptance:** fresh browser visit shows invitation; start opens the next state once; refresh returns to a safe entry state.

### SRS-FR-002 — Onboarding and controls (MUST)
- Explain interaction in concise Bahasa Indonesia.
- Support touch and pointer; keyboard support for semantic controls.
- Provide skip/close or dismiss action where tutorial is not essential.
- Do not make hover-only affordances.
**Acceptance:** first-time user can identify how to proceed and can dismiss guidance without losing access.

### SRS-FR-003 — World presentation (MUST)
- Load an initial world state with progress feedback.
- Separate 3D scene from semantic UI.
- Provide graceful fallback if WebGL context creation or rendering fails.
- Avoid requiring high-precision camera gestures for essential navigation.
**Acceptance:** world renders on supported device; simulated WebGL failure routes to 2D fallback without blank screen.

### SRS-FR-004 — Area navigation (MUST)
- Provide discoverable navigation among the areas actually configured in approved content.
- Provide back/home route and current location indication.
- Prevent navigation to unavailable or unpublished areas.
- Maintain consistent behavior on touch, pointer, and keyboard.
**Acceptance:** all configured areas are reachable; back/home always returns to a valid hub/entry state.

### SRS-FR-005 — Interactive objects and characters (MUST)
- Each interactive target has a defined action, accessible label, and feedback.
- Tapping/clicking opens associated content or advances the journey.
- Prevent overlapping hit targets from producing ambiguous activation.
- Provide equivalent 2D interaction where content is part of core journey.
**Acceptance:** each published target activates the correct content once and provides visible state feedback.

### SRS-FR-006 — Character presentation (MUST)
- Present only character assets approved for this project.
- Do not invent official variant names, character facts, or canon claims.
- Character animation must not block navigation or reading.
- If character model fails, show approved 2D/neutral fallback.
**Acceptance:** all shipped character assets have provenance/approval and fallback is functional.

### SRS-FR-007 — Memory gallery (MUST)
- Render only owner-approved memories.
- Support gallery list/grid and detail view.
- Display captions only when supplied/approved.
- Images have alt text; decorative images are marked decorative.
- Missing required content blocks publication rather than substituting invented content.
**Acceptance:** all published items match approved content manifest; detail view opens/closes; image failure has safe fallback.

### SRS-FR-008 — Birthday finale (MUST)
- Provide a reachable finale state.
- Display final birthday copy supplied by owner.
- Provide a clear continue/close/replay route as defined by final flow.
- Do not require sound.
**Acceptance:** finale is reachable through intended route and remains usable with audio disabled.

### SRS-FR-009 — Personal letter (MUST)
- Render letter content exactly as approved, preserving paragraph order.
- Support readable line length, font size, and scroll on mobile.
- Provide close/back route.
- Never synthesize missing letter content.
**Acceptance:** approved letter is complete, legible, and not clipped on supported viewports.

### SRS-FR-010 — Responsive layout and input (MUST)
- Support agreed mobile, tablet, and desktop viewport matrix.
- Essential actions work with touch, pointer, and keyboard where semantically applicable.
- No unintended horizontal overflow.
- Respect safe areas and orientation changes.
**Acceptance:** responsive test matrix passes without blocker-level clipping/overlap.

### SRS-FR-011 — 2D fallback (MUST)
- Detect unavailable WebGL or a fatal scene load/render failure.
- Expose the core journey: invitation, navigation, memories, finale, letter.
- Clearly communicate alternate mode without blaming the user.
- Avoid repeated retry loops.
**Acceptance:** disabling WebGL still permits completion of the core journey.

### SRS-FR-012 — PWA metadata (MUST)
- Include valid manifest, app name, icons, display mode, theme/background colors.
- HTTPS required in production.
- Installation must be optional; browser access remains supported.
**Acceptance:** manifest validates and installability is checked on target browsers where supported.

### SRS-FR-013 — Offline behavior (SHOULD)
- Provide explicit offline page/state.
- Cache only versioned app shell and selected approved assets.
- Do not claim full offline availability unless every required asset is cached and tested.
**Acceptance:** offline test matches documented cache coverage; uncached content reports unavailable clearly.

### SRS-FR-014 — Audio (SHOULD)
- Audio is off until user explicitly starts it.
- Provide play/pause and mute/volume control as feasible.
- Main journey and letter remain usable without audio.
- Handle decode/load failure silently and recoverably.
**Acceptance:** no audio begins without user action; mute/pause works and failure does not block journey.

### SRS-FR-015 — Collection/progress (SHOULD)
- Persist only minimal non-sensitive progress in browser storage.
- App remains usable if storage is denied, cleared, or full.
- Provide reset/replay behavior if included in final UX.
**Acceptance:** progress survives reload where storage is available; fallback session behavior works when unavailable.

### SRS-FR-016 — Error and recovery (MUST)
- Provide meaningful states for scene, image, audio, storage, offline, and content errors.
- Never leave user on a blank or permanently blocked screen for recoverable failures.
- Log only technical diagnostics that do not contain personal message/photo content.
**Acceptance:** each listed failure mode has an executable test and recovery route.

### SRS-FR-017 — Content validation (MUST)
- Validate required content fields and asset paths at build time.
- Reject unresolved placeholder tokens in production build.
- Validate image dimensions/type/size policy where configured.
- Validate uniqueness of content IDs.
**Acceptance:** invalid manifest causes build failure with actionable error output.

## 4. Non-functional requirements

### NFR-PERF — Performance
- Lazy-load non-entry scenes and large assets.
- Use compressed textures/models and responsive image variants.
- Avoid loading all 3D assets at initial entry.
- Measure startup, scene transition, memory, and frame pacing on actual target devices.
- Establish numeric budgets after device selection and prototype profiling; do not invent benchmark results.

### NFR-A11Y — Accessibility
- Semantic HTML for menus, dialogs, gallery, letter, and buttons.
- Keyboard focus visible and logical.
- Accessible names for icon-only controls.
- Contrast review against WCAG 2.2 AA.
- Respect `prefers-reduced-motion`.
- Do not use color alone to convey state.
- Provide 2D/non-canvas access to essential information and actions.
- Canvas interactions need equivalent DOM controls or accessible alternatives.

### NFR-COMPAT — Compatibility
- Test current stable browser versions selected in release matrix.
- Include iOS Safari and Android Chrome if those devices are in target use.
- Include desktop Chromium/Firefox/Safari as available.
- Detect WebGL support; fallback if unavailable.
- Do not claim support for untested browsers.

### NFR-REL — Reliability
- Recover from failed asset loads.
- Bound retry attempts; provide manual retry where useful.
- Storage failure must not prevent access.
- Service-worker update must not strand the user on mixed asset versions.

### NFR-SEC — Security/privacy
- HTTPS in production.
- No secrets in client bundle.
- No account/password collection.
- Treat shared URL as public-to-link-holders, not private authentication.
- Strip image metadata and review personal content before publication.
- Third-party scripts disabled unless approved and documented.

### NFR-MAINT — Maintainability
- TypeScript strict mode where practical.
- Separate content, UI, scene, state, and asset-loading concerns.
- Lint, typecheck, unit test, and production build in CI.
- Document schema changes and ADR changes.

## 5. State model
Entry states: `booting`, `invitation`, `onboarding`, `hub`, `area`, `memory-gallery`, `memory-detail`, `finale`, `letter`, `fallback-2d`, `offline`, `recoverable-error`.
Transitions must be explicit and validated. No state may have no exit except intentional final completion. Route/state persistence behavior must be documented before implementation.

## 6. Data requirements
Static content manifest is source of truth. Required content is owner-provided. No synthetic sample memories, letter, relationship facts, character list, or asset URLs. Build-time validation prevents unresolved mandatory fields.

## 7. Error handling matrix
| Failure | Required response |
|---|---|
| WebGL unavailable | Enter 2D fallback |
| Scene/model fails | Retry once if safe, then fallback |
| Image fails | Neutral placeholder + alt/caption where available |
| Audio fails | Keep audio off; journey continues |
| Storage denied | Session-only progress |
| Offline, cache available | Load cached content |
| Offline, cache missing | Offline state with retry |
| Manifest invalid | Fail CI/release validation |
| Required copy missing | Fail content validation / block release |
| Service worker stale | Versioned cache and controlled update |

## 8. Verification
Every FR/NFR must have a test case and release evidence. “Implemented” is not equivalent to “verified”. See traceability and QA documents.

---
## 9. Addendum v1.2 — World exploration requirements
Berlaku bersama FR-001–017. Detail desain: doc 24. Angka ambang (kecepatan, radius, waktu) **ditentukan di spike** dan dicatat; tidak ditetapkan di sini.

### SRS-FR-018 — Penjelajahan karakter (MUST)
- Karakter dapat digerakkan dengan **joystick virtual** (touch/mobile) dan **WASD/panah** (keyboard/desktop); tap-to-move tidak disertakan (OD-22, 9 Des 2026). Akses alternatif tanpa berjalan tetap tersedia lewat jalur DOM (peta & daftar objek, ADR-014).
- Input berhenti sepenuhnya saat dialog/peta/jeda terbuka.
- Rotasi perangkat dan resize tidak mengubah posisi logis karakter.
**Acceptance:** karakter dapat mencapai setiap hotspot di zona yang terbuka dengan skema input target (joystick di mobile, WASD/panah di desktop); tidak ada input "macet" setelah rotasi, kehilangan fokus tab, atau multi-touch.

### SRS-FR-019 — Kamera (MUST)
- Kamera follow dengan batas sudut; tidak menembus geometri secara mengganggu.
- Tidak ada fungsi esensial yang bergantung pada gerakan kamera presisi.
- Reduced motion menurunkan damping/shake.
**Acceptance:** tidak ada kondisi kamera terjebak di dalam dinding pada rute uji; reduced motion terverifikasi.

### SRS-FR-020 — Collision dan batas dunia (MUST)
- Karakter tidak dapat menembus collider atau keluar batas playable.
- Anti-stuck menyediakan "kembali ke titik aman"; jatuh keluar peta → respawn ke titik aman terakhir.
**Acceptance:** uji dinding/sudut/tangga/air tidak menghasilkan kondisi terjebak tanpa jalan keluar.

### SRS-FR-021 — Streaming zona dan transisi (MUST)
- Hanya zona aktif + tetangga yang diperlukan dimuat; zona lain di-dispose.
- Transisi zona dapat dilewati; kegagalan muat → retry terbatas satu kali → opsi mode 2D.
- Tidak ada loop retry; tidak ada layar kosong.
**Acceptance:** berpindah bolak-balik antar zona berulang kali tidak menaikkan memori secara tidak wajar (diukur, ambang dari spike); kegagalan muat tersimulasi menuju pemulihan.

### SRS-FR-022 — Interaksi kedekatan (MUST)
- Hotspot menampilkan prompt saat dalam radius; aksi lewat tombol aksi / `E` / ketuk objek.
- Setiap hotspot punya `accessibleLabel` dan entri di daftar objek zona (DOM) yang dapat dibuka tanpa berjalan.
- Hotspot yang tumpang tindih tidak menghasilkan aktivasi ganda.
**Acceptance:** setiap hotspot terpublikasi dapat diaktifkan lewat 3D **dan** lewat daftar DOM; status idle/near/activated/unavailable tampil dengan ikon/teks.

### SRS-FR-023 — Peta dunia dan fast travel (MUST)
- Peta menampilkan posisi, zona terbuka, baru ditemukan, dan terkunci (ikon + teks).
- Zona terkunci tidak dapat dipilih; zona terbuka dapat dituju.
- Peta tersedia dari HUD, jeda, dan keyboard (`M`).
**Acceptance:** dari state mana pun yang bukan finale-terminal, pengguna dapat membuka peta dan kembali ke hub.

### SRS-FR-024 — Jurnal dan progres unlock (MUST sesi / SHOULD persisten)
- Aturan unlock dibaca dari manifest; memori terbuka oleh interaksi yang ditentukan.
- Status entri: terkunci / ditemukan / sudah dibaca.
- Persistensi lintas sesi mengikuti SRS-FR-015.
**Acceptance:** unlock sesuai manifest; tidak ada memori terpublikasi yang tidak dapat dibuka (validator memeriksa keterjangkauan).

### SRS-FR-025 — Jeda dan pengaturan (MUST jeda, reduced motion, mode ringan; SHOULD ukuran teks, kontras tinggi)
- Menu jeda: lanjut, peta, jurnal, pengaturan, kembali ke awal.
- Render loop dan timeline dijeda saat jeda/tab tidak aktif.
- Pengaturan: kurangi gerakan, mode ringan 2D, gaya gerak, suara (default mati); ukuran teks dan kontras tinggi (Should).
**Acceptance:** jeda menghentikan gerak dan animasi; pengaturan berlaku langsung dan bertahan sesuai FR-015 bila penyimpanan tersedia.

### SRS-FR-026 — Mode ringan / tingkat kualitas (MUST manual 2D; SHOULD otomatis)
- Pengguna dapat beralih ke mode 2D kapan saja tanpa kehilangan progres sesi.
- Deteksi otomatis perangkat lemah hanya diaktifkan bila terbukti membantu di spike.
**Acceptance:** peralihan 3D→2D mempertahankan zona, jurnal, dan memori terbuka.

### SRS-FR-027 — Sinematik dan motion (MUST skip + reduced-motion; SHOULD kualitas)
- Semua sekuens non-esensial dapat dilewati; varian reduced-motion tersedia (doc 25 §3).
- Tidak ada kedipan > 3×/detik; tidak ada audio otomatis.
**Acceptance:** tiap timeline T01–T10 punya skip/reduced-motion sesuai tabel dan cleanup terbukti.

### State model — tambahan
`loading-zone`, `exploring`, `interacting`, `map`, `journal`, `paused`, `zone-transition` (diagram: doc 24 §11). Setiap state memiliki jalur keluar.

### NFR tambahan
- **NFR-PERF-W:** frame pacing, memori puncak, dan waktu muat zona diukur di perangkat target (lembar ukur doc 26 §5) sebelum budget ditetapkan.
- **NFR-A11Y-W:** semua aksi esensial punya jalur non-canvas; target sentuh ≥ 44×44 CSS px; tidak bergantung warna saja; HUD terbaca di atas latar bergerak (scrim terukur).
- **NFR-REL-W:** context lost saat berjalan tidak menghapus progres sesi; pemulihan atau fallback tersedia.
