# QA Test Plan

## 1. Objectives
Verify that the complete experience is usable, resilient, accessible, responsive, private by design, and releasable by 17 May 2027. Test outcomes must be recorded; this document contains planned cases, not claims that tests have passed.

## 2. Test levels
- Unit: state transitions, content schema, validation, utility logic.
- Component: dialogs, navigation, gallery, letter, fallback.
- Integration: scene loading, content references, persistence adapter.
- E2E: invitation-to-letter journey on production build.
- Compatibility: agreed browser/device matrix.
- Accessibility: keyboard, focus, contrast, reduced motion, semantic structure.
- Performance: startup, scene load, memory, frame pacing.
- UAT: recipient-like task completion and creator approval.

## 3. Priority definitions
- P0 blocker: prevents core journey or risks private content/security.
- P1 major: materially degrades a Must feature or target device.
- P2 minor: workaround exists and core journey remains possible.
- P3 cosmetic: low-impact polish.

## 4. Test cases
| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| QA-001 | Open production URL in clean browser | Invitation appears without login/install | P0 |
| QA-002 | Start experience | One transition; no duplicate state | P0 |
| QA-003 | Dismiss onboarding | User reaches hub | P0 |
| QA-004 | Navigate every published area | Correct area opens; back/home works | P0 |
| QA-005 | Activate every published interaction | Correct content and feedback appear | P0 |
| QA-006 | Open gallery and each published memory | Correct approved content; close/back works | P0 |
| QA-007 | Reach finale | Approved birthday content appears | P0 |
| QA-008 | Open/read letter | Full approved letter readable | P0 |
| QA-009 | Disable WebGL | Full core journey available in 2D | P0 |
| QA-010 | Force model load failure | Retry/fallback; no blank screen | P0 |
| QA-011 | Force image failure | Safe placeholder and accessible text | P1 |
| QA-012 | Deny local storage | App still works session-only | P1 |
| QA-013 | Enable reduced motion | Nonessential motion reduced | P1 |
| QA-014 | Keyboard-only navigation | Logical order, visible focus, actions operable | P1 |
| QA-015 | Narrow mobile viewport | No critical overlap/overflow | P0 |
| QA-016 | Rotate device | Layout recovers; logical state retained | P1 |
| QA-017 | Audio not enabled | No autoplay; all content available | P1 |
| QA-018 | Offline with cache | Cached shell and documented assets work | P1 |
| QA-019 | Offline without cache | Clear offline state and retry path | P1 |
| QA-020 | Invalid required content manifest | Build fails with useful error | P0 |
| QA-021 | Placeholder scan | No unresolved placeholder in production build | P0 |
| QA-022 | Inspect public image metadata | No private EXIF metadata | P1 |
| QA-023 | Install PWA where supported | Manifest/icons/install flow valid | P1 |
| QA-024 | Service worker update | New version activates without mixed assets | P1 |
| QA-025 | Browser back/refresh | Stable documented behavior | P1 |
| QA-026 | Finale/letter with audio off | Reading uninterrupted | P0 |
| QA-027 | Touch interaction | Targets usable; no hover dependency | P0 |
| QA-028 | Asset provenance audit | All published assets have cleared status | P0 |

## 5. Device/browser matrix
Must be selected before Gate 2/3. At minimum include:
- Android phone + Chrome;
- iPhone/iPad Safari if iOS is in recipient/creator use;
- desktop Chromium browser;
- desktop Safari/Firefox if those are declared supported.
Record exact OS/browser versions, viewport, hardware class, WebGL support, test date, and result. Do not claim compatibility beyond tested matrix.

## 6. Performance verification
Record:
- initial transfer size;
- total assets loaded by chapter;
- time to interactive invitation;
- area transition duration;
- frame-time distribution/FPS under representative scene;
- memory use and context-loss behavior;
- low-end device behavior.
Numeric budgets are an open decision until device selection and prototype data exist.

## 7. Accessibility verification
- Keyboard-only pass.
- Screen reader spot-check for menus/dialogs/letter.
- Contrast review.
- Focus trap/restore for dialogs.
- Reduced-motion pass.
- Zoom/reflow pass.
- Canvas alternative pass.

## 8. Defect workflow
Each defect records ID, build, device/browser, reproduction steps, expected/actual, severity, screenshot/video/log (without personal content), owner, status, retest evidence. P0/P1 defects block release unless explicitly reclassified with documented risk acceptance.

## 9. Exit criteria
- All P0 tests pass.
- All Must requirements have traceable passing evidence.
- No open P0/P1 defect.
- UAT signed off.
- Content and asset audit complete.
- Performance budgets agreed and measured.
- Fallback and offline claims match observed behavior.

---
## Addendum v1.2 — Kasus uji dunia (rencana; belum dijalankan)
| ID | Prioritas | Kasus | Hasil diharapkan |
|---|---|---|---|
| QA-W01 | P0 | Berjalan dengan joystick, WASD, dan tap-to-move di tiap perangkat target | Semua skema menggerakkan karakter; tidak ada input macet |
| QA-W02 | P0 | Rotasi perangkat / resize / multi-touch saat berjalan | Posisi logis tetap; joystick tidak macet |
| QA-W03 | P0 | Kolisi: dinding, sudut, tepi air/tebing, tangga | Tidak tembus, tidak terjebak tanpa jalan keluar |
| QA-W04 | P0 | Anti-stuck dan respawn jatuh | "Kembali ke titik aman" bekerja |
| QA-W05 | P0 | Kamera follow tidak terjebak/tembus dinding pada rute uji | Tidak ada kamera terjebak |
| QA-W06 | P0 | Setiap hotspot via 3D dan via daftar DOM | Aktivasi tepat satu kali, konten benar |
| QA-W07 | P0 | Pindah zona bolak-balik ≥ N kali (N ditentukan di spike) | Memori tidak naik tak wajar; tanpa error |
| QA-W08 | P0 | Simulasi gagal muat zona | Retry sekali → opsi 2D; tanpa loop/layar kosong |
| QA-W09 | P0 | Peta: zona terkunci vs terbuka, fast travel, kembali ke hub dari state mana pun | Sesuai FR-023 |
| QA-W10 | P0 | Switch 3D→2D di tengah sesi | Zona, jurnal, memori terbuka dipertahankan |
| QA-W11 | P0 | Jalankan seluruh perjalanan di mode 2D saja (WebGL dimatikan) | Invitation → finale → surat selesai |
| QA-W12 | P1 | Context lost/restored saat berjalan | Pulih atau fallback; progres sesi utuh |
| QA-W13 | P1 | Tab disembunyikan/ditampilkan | Render dan timeline jeda/lanjut |
| QA-W14 | P1 | Reduced motion aktif (OS dan app) | Semua timeline memakai varian reduced; tidak ada gerak kamera berlebih |
| QA-W15 | P1 | Skip untuk T03, T07, T09, T10 | Dapat dilewati; state konsisten |
| QA-W16 | P1 | Kebocoran tween/listener setelah 10 transisi state | Tidak ada tween yatim (profil) |
Tambahan: uji keyboard-only untuk seluruh aksi esensial, uji pembaca layar untuk daftar objek, uji target sentuh ≥ 44px pada perangkat nyata, uji kontras HUD di atas latar terang/gelap. Hasil dicatat sebagai bukti; tidak ada klaim lulus tanpa catatan.
