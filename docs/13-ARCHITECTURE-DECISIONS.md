# Architecture Decision Records (ADR)

## ADR-001 — Static-first client-side MVP
**Status:** Proposed baseline  
**Decision:** Build as a static client-side experience.  
**Context:** No accounts, server-side writes, sync, CMS, or transactional workflows are currently required.  
**Consequences:** Lower operational complexity; content changes require build/deploy; no cross-device progress sync.  
**Revisit when:** CMS, accounts, dynamic content, protected content, or sync becomes required.

## ADR-002 — No relational database / ERD for MVP
**Status:** Accepted for current scope  
**Decision:** Use typed static content manifests and optional browser-local progress.  
**Reason:** No relational persistence requirement exists.  
**Consequences:** Content schema and validation replace ERD. Do not invent a database model.

## ADR-003 — Hybrid 2D + 3D
**Status:** Product direction confirmed; implementation subject to spike  
**Decision:** 3D for spatial atmosphere and selected interactions; 2D for UI, narrative, gallery, letter, and fallback.  
**Consequences:** More asset pipeline work; better accessibility and resilience than canvas-only UX.

## ADR-004 — React + TypeScript + Vite
**Status:** Proposed; validate in technical spike  
**Decision:** Use for app shell and UI.  
**Reason:** Component-based UI and typed content/state.  
**Revisit if:** build complexity, 3D integration, or performance does not meet requirements.

## ADR-005 — Three.js through React Three Fiber/Drei
**Status:** Proposed; validate on devices  
**Decision:** Use for scene rendering and reusable scene components.  
**Consequences:** Must manage lifecycle/disposal, loading, WebGL compatibility, and performance.

## ADR-006 — 2D fallback is release-critical
**Status:** Accepted  
**Decision:** Core journey must work without WebGL.  
**Reason:** Device and browser variability; content should not be inaccessible due to GPU limits.

## ADR-007 — No autoplay audio
**Status:** Accepted  
**Decision:** Audio begins only after explicit user action.  
**Reason:** Browser restrictions, accessibility, and user control.

## ADR-008 — No third-party analytics by default
**Status:** Accepted for MVP  
**Decision:** Use QA/UAT evidence; no analytics until explicitly approved.  
**Reason:** Personal gift and privacy minimization.

## ADR-009 — Shareable link is not private authentication
**Status:** Accepted  
**Decision:** Treat deployed assets as accessible to link holders.  
**Reason:** No auth system is in scope.

---
## Addendum v1.2
## ADR-010 — Semi-open world dengan zona sebagai unit rilis
**Status:** Accepted (9 Des 2026 — OD-21, OD-25) · **Decision:** satu peta kontinu, 6 zona final (Pelataran, Taman Bunga, Danau Awan, Hutan Lentera, Kastel Harapan, Puncak Rahasia), free-walk dalam zona; 5 zona jelajah terbuka dari awal, hanya Puncak Rahasia terkunci hingga progres finale; tiap zona dirilis independen. **Alasan:** terasa luas tanpa beban map raksasa; eksplorasi bebas; mengurangi risiko jadwal. **Revisit:** jika spike menunjukkan satu zona saja sudah melebihi kemampuan perangkat target.

## ADR-011 — Kontroler kinematik, tanpa physics engine & tanpa tap-to-move
**Status:** Accepted (9 Des 2026 — OD-22) · **Decision:** gerak karakter dengan integrasi kinematik + collider sederhana menggunakan joystick virtual (mobile) dan WASD/panah (desktop); tanpa physics engine dan tanpa tap-to-move/navmesh. **Alasan:** non-goal PRD, ukuran bundle lebih kecil, tidak perlu navmesh (`A3D-05`) / `three-pathfinding`. **Revisit:** jika UAT menunjukkan kontrol joystick sulit atau muncul kebutuhan interaksi fisik baru.

## ADR-012 — GSAP sebagai satu-satunya library motion
**Status:** Accepted baseline (9 Des 2026 — OD-30; validasi di spike) · **Decision:** `gsap` + `@gsap/react` untuk UI dan sinematik; tanpa Motion/Framer Motion. **Alasan:** satu alat, timeline kuat, integrasi ref dengan Three.js; lisensi gratis termasuk komersial (diperiksa 9 Des 2026; catat versi saat lock-in). **Revisit:** jika transisi komponen React terbukti jauh lebih sederhana dengan library deklaratif.

## ADR-013 — Streaming zona: aktif + tetangga, dispose lainnya
**Status:** Proposed · **Alasan:** batas memori HP. **Konsekuensi:** perlu hitung referensi aset bersama dan uji kebocoran (QA-W07).

## ADR-014 — Jalur DOM setara untuk semua aksi esensial dunia
**Status:** Accepted sebagai prinsip · **Alasan:** aksesibilitas, 2D fallback, ketahanan terhadap input kamera yang sulit. **Konsekuensi:** hotspot, zona, dan peta selalu punya representasi DOM.
