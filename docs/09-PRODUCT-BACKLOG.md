# Product Backlog

## 1. Priority
- P0: core journey/release blocker.
- P1: Must quality, robustness, compliance.
- P2: Should feature.
- P3: Could/polish.

## 2. Epics and stories
### EPIC A — Foundation
- A-01 [P0] Create React/TypeScript/Vite app shell. AC: dev and production build run.
- A-02 [P1] Configure lint/typecheck/test commands. AC: CI fails on errors.
- A-03 [P0] Create module boundaries. AC: UI, scene, content, state separated.
- A-04 [P0] Add content schema validation. AC: invalid required content fails build.
- A-05 [P1] Add placeholder/asset-path scan. AC: release build rejects unresolved tokens.

### EPIC B — Entry and onboarding
- B-01 [P0] Invitation view. AC: readable and actionable on mobile/desktop.
- B-02 [P0] Start transition. AC: guarded against double action.
- B-03 [P1] Loading/error state. AC: no infinite spinner.
- B-04 [P1] Control onboarding. AC: touch/pointer hints and dismiss path.
- B-05 [P1] Reduced-motion handling. AC: preference honored.

### EPIC C — World and navigation
- C-01 [P0] 3D vertical slice. AC: representative scene loads and is profiled.
- C-02 [P0] Area hub/navigation. AC: published destinations reachable.
- C-03 [P0] Back/home behavior. AC: no dead ends.
- C-04 [P1] Lazy area loading. AC: assets loaded by area.
- C-05 [P0] 2D fallback. AC: core journey remains complete.
- C-06 [P1] Context loss/error handling. AC: fallback/recovery works.

### EPIC D — Character and interactions
- D-01 [P0] Rights-cleared asset pipeline. AC: provenance recorded.
- D-02 [P0] Character presentation. AC: approved asset and fallback.
- D-03 [P0] Interaction registry. AC: unique IDs and action mappings.
- D-04 [P0] Interaction feedback. AC: visible response and accessible alternative.
- D-05 [P2] Local collection. AC: storage failure handled.

### EPIC E — Memories
- E-01 [P0] Memory schema. AC: required fields validated.
- E-02 [P0] Gallery layout. AC: responsive and keyboard usable.
- E-03 [P0] Detail view. AC: close/back/focus restore.
- E-04 [P1] Image optimization and metadata stripping. AC: size and metadata audited.
- E-05 [P0] Owner content approval. AC: published manifest contains only approved entries.

### EPIC F — Finale and letter
- F-01 [P0] Finale flow. AC: reachable and escapable.
- F-02 [P0] Birthday content integration. AC: owner-approved copy only.
- F-03 [P0] Letter reader. AC: readable and complete.
- F-04 [P0] Letter content approval. AC: exact approved source preserved.
- F-05 [P1] Replay/end behavior. AC: follows owner-approved flow.

### EPIC G — Audio (Should)
- G-01 [P2] Audio controls. AC: default off, explicit start.
- G-02 [P2] Audio failure handling. AC: journey unaffected.

### EPIC H — PWA/deployment
- H-01 [P1] Manifest/icons. AC: validated.
- H-02 [P1] Service worker. AC: documented cache strategy.
- H-03 [P1] Offline state. AC: honest cache coverage.
- H-04 [P0] HTTPS deployment. AC: secure production URL.
- H-05 [P0] Production smoke test. AC: core flow works after deploy.
- H-06 [P1] Cache version/update. AC: no mixed-version failure.
- H-07 [P1] Rollback procedure. AC: previous stable build restorable.

### EPIC I — QA/release
- I-01 [P0] Traceability. AC: every Must links to test.
- I-02 [P0] Responsive/device QA. AC: agreed matrix passes.
- I-03 [P1] Accessibility QA. AC: checklist completed.
- I-04 [P0] Performance profiling. AC: numeric budgets measured and accepted.
- I-05 [P0] UAT. AC: owner signs off.
- I-06 [P0] Asset/privacy audit. AC: provenance and metadata checked.
- I-07 [P0] Release checklist. AC: all go/no-go conditions met.

## 3. Definition of Ready
Goal, requirement ID, acceptance criteria, dependencies, assets/content status, risk, and test approach are known. No story may rely on fabricated personal content.

## 4. Definition of Done
Implementation merged; tests pass; accessibility reviewed; no regression; docs updated; asset rights and content status clear; evidence attached; owner approval obtained for personal copy.

## 5. Backlog rules
Do not estimate precisely before tasks are decomposed and capacity is known. Keep unapproved personal content as a dependency, not a fake placeholder.

---
## Addendum v1.2 — EPIC W: World exploration
- W-01 [P0] Kontroler karakter kinematik + InputMap. AC: FR-018; joystick/WASD/tap-to-move.
- W-02 [P0] Kamera follow + batas + reduced-motion. AC: FR-019.
- W-03 [P0] Collider, batas zona, anti-stuck, respawn. AC: FR-020.
- W-04 [P0] ZoneLoader: streaming, dispose, retry sekali, transisi. AC: FR-021.
- W-05 [P0] Hotspot registry + ProximityPrompt + daftar objek DOM. AC: FR-022.
- W-06 [P0] Peta dunia + fast travel + status terkunci. AC: FR-023.
- W-07 [P0] Jurnal + aturan unlock dari manifest (sesi); [P2] persistensi. AC: FR-024.
- W-08 [P0] Menu jeda + pengaturan (reduced motion, mode ringan, gaya gerak); [P2] ukuran teks, kontras tinggi. AC: FR-025.
- W-09 [P0] Peralihan 3D→2D mempertahankan progres; paritas fitur 2D. AC: FR-026, QA-W10/W11.
- W-10 [P1] Timeline GSAP T01–T10 dengan skip + reduced-motion. AC: FR-027, doc 25.
- W-11 [P0] Validator: keterjangkauan zona dari hub, unlock memori dapat dicapai. AC: FR-017 (+ skrip `scripts/validate-content.mjs` sebagai titik awal).
- W-12 [P0] Spike perangkat + lembar ukur (doc 26 §5). AC: Gate C.
- W-13 [P1] Pipeline aset 3D (konvensi nama, kompresi, uji kompatibilitas). AC: doc 26 §2.
Definition of Done tetap: kode + uji + dokumentasi + bukti; "diimplementasikan" ≠ "terverifikasi".
