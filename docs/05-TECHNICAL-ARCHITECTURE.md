# Technical Architecture

## 1. Architecture summary
Recommended MVP architecture: static-first client-side application. React + TypeScript + Vite for app shell/UI; Three.js through React Three Fiber and Drei for spatial scenes; Blender for 3D authoring; PWA plugin for manifest/service worker; static HTTPS hosting. This stack remains provisional until a device performance spike succeeds.

## 2. High-level layers
1. **Presentation:** semantic React UI, navigation, dialogs, gallery, letter.
2. **Experience orchestration:** state machine, progression, scene transitions.
3. **3D runtime:** canvas, camera, lighting, scene objects, interaction raycasting.
4. **Content layer:** validated JSON/TS content manifests and asset references.
5. **Persistence adapter:** optional minimal browser-local progress.
6. **Platform layer:** PWA, service worker, browser capability detection, error reporting.

## 3. Suggested module boundaries
```text
src/
  app/                 # app bootstrap, providers, routes/state shell
  components/          # reusable semantic UI
  features/
    invitation/
    onboarding/
    world/
    navigation/
    interactions/
    memories/
    finale/
    letter/
    fallback/
  scene/
    core/              # canvas, camera, lighting, loaders
    areas/             # individual scene compositions
    objects/           # reusable interactive props
    characters/        # approved character components
  content/
    manifest/
    schemas/
    copy/
  state/               # experience state and transitions
  services/
    assets/
    capability/
    persistence/
  styles/
  tests/
public/
  assets/
    2d/
    3d/
    audio/
  icons/
```
Adapt names to actual implementation; do not create empty modules solely to match this diagram.

## 4. Runtime flow
- Boot app shell.
- Validate required content manifest (build-time primarily).
- Detect WebGL and device capability.
- Select 3D or 2D presentation.
- Load entry assets only.
- Load area assets on demand.
- Dispose unused scene resources on transition.
- Handle context loss and failed asset loads.
- Keep narrative/UI state outside transient scene objects.

## 5. State management
Use a small explicit state machine or reducer. Avoid coupling progress to React Three Fiber object references. Model legal transitions and test them. State persistence is optional; if used, persist only stable IDs and completion flags, not private content or large binary data.

## 6. Asset loading
- Use compressed glTF/GLB for 3D where appropriate.
- Use KTX2/Basis or equivalent texture compression after compatibility testing.
- Lazy-load non-entry scenes.
- Preload only assets required for immediate transition.
- Track loading by asset group.
- Set bounded retry and fallback policy.
- Dispose geometries, materials, textures, and audio nodes when no longer used.
- Avoid unbounded texture sizes and duplicate materials.

## 7. Performance strategy
- Start with a low-complexity vertical slice on representative phones.
- Profile CPU, GPU, memory, network, frame pacing, and scene transition.
- Use LOD, instancing, baked lighting, texture atlases, and reduced particle counts where appropriate.
- Avoid expensive real-time shadows on low-end devices.
- Provide quality tiers only if testing proves they help.
- Establish numeric budgets after device matrix and first profile; do not claim unmeasured performance.

## 8. 2D fallback architecture
The fallback should consume the same content manifest and navigation/progression model as the 3D experience. It must not be a separate dead-end landing page. Provide equivalent entry, area links, memories, finale, and letter. Visual fidelity may be simplified, but information and core actions must remain.

## 9. Error boundaries and observability
- React error boundaries around major UI/scene sections.
- Handle WebGL context lost/restored.
- Catch asset load failures and provide safe fallback.
- Avoid logging personal copy or image content.
- Console diagnostics may include component/asset identifiers but not private content.
- No third-party telemetry by default.

## 10. Build and quality pipeline
Minimum checks: format/lint, TypeScript typecheck, unit tests, production build, content schema validation, placeholder scan, asset path validation. E2E smoke test runs against production build. CI provider is an open decision.

## 11. Deployment model
Static HTTPS host with immutable/versioned assets. Service worker cache version must align with app build. Deploy new assets before HTML references them; retain previous assets long enough for clients with old shell. See PWA/deployment guide.

## 12. Technical spike exit criteria
Before locking stack:
- entry shell renders on target mobile/desktop;
- one representative GLB loads and interacts;
- scene transition and disposal work;
- 2D fallback works;
- performance and memory profile collected;
- reduced-motion behavior demonstrated;
- no severe browser-specific blocker.

---
## 13. Addendum v1.2 — Arsitektur dunia
Stack tetap **React + TypeScript + Vite + R3F/Drei** (provisional sampai spike), ditambah **GSAP** (+ `@gsap/react`) untuk motion (ADR-012). Tidak ada physics engine (ADR-011).

### Modul tambahan (sesuaikan nama; jangan membuat modul kosong)
```text
src/scene/world/        # WorldRoot, ZoneLoader, Streaming, Bounds
src/scene/controller/   # CharacterController (kinematik), InputMap, TapToMove, FollowCamera
src/scene/interaction/  # HotspotRegistry, ProximityDetector
src/features/map/       # WorldMap, fast travel
src/features/journal/   # Journal, unlock rules
src/features/pause/     # PauseMenu, Settings
src/motion/             # timeline T01–T10, motion tokens, reduced-motion map
```

### Prinsip
1. **Satu sumber kebenaran state** di state machine (doc 24 §11). Scene mengirim event (`hotspot:activated`, `zone:ready`), UI/state yang memutuskan.
2. **Kontroler kinematik:** posisi diintegrasikan di loop render (`useFrame`) dengan delta time terbatas; kolisi terhadap collider `COL_*`; ground snap lewat raycast; tidak ada solver fisika.
3. **Input** diabstraksi (`InputMap`): joystick, keyboard, tap-to-move menghasilkan vektor niat yang sama.
4. **Streaming:** `ZoneLoader` memuat zona aktif + tetangga; `dispose()` eksplisit untuk geometry/material/texture; hitung referensi aset bersama. Retry maksimal satu kali.
5. **Hotspot:** `HotspotRegistry` membaca manifest; detektor kedekatan berjalan murah (jarak kuadrat, tanpa raycast per frame); setiap hotspot juga dirender sebagai item DOM.
6. **Motion:** GSAP hanya menyentuh properti via ref; timeline dibungkus `useGSAP`; kamera diambil alih hanya selama sinematik.
7. **Render:** `frameloop="always"` saat bergerak; pertimbangkan `demand` saat dialog/peta terbuka (dibuktikan di spike). DPR dibatasi; bayangan realtime dihindari; baked lighting dan instancing diprioritaskan.
8. **Context lost:** tangani `webglcontextlost/restored`; simpan progres sesi di state (bukan di objek scene).
9. **Fallback 2D** mengonsumsi manifest + state machine yang sama (doc 24 §10).

### Kandidat library (belum dikunci; evaluasi di spike)
`three-mesh-bvh` untuk raycast/kolisi bila perlu; `three-pathfinding` untuk navmesh tap-to-move; `@gsap/react`. Tambahkan hanya bila spike membuktikan kebutuhan; catat versi dan lisensi.

### Kriteria keluar spike (tambahan)
Karakter berjalan di satu zona di perangkat target; kamera follow stabil; satu hotspot DOM+3D; muat/bongkar dua zona tanpa kebocoran memori terukur; tap-to-move berfungsi; lembar ukur doc 26 §5 terisi; 2D fallback setara berjalan.
