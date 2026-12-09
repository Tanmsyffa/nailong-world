# Asset Production Guide

## 1. Asset categories
- 3D: environment, props, approved character models.
- 2D: UI illustrations, portraits, decorations, fallback scenes.
- Photography: owner-supplied memory images.
- Audio: optional music and sound effects.
- Typography: licensed fonts.

## 2. Provenance and rights
Every asset must record creator/source, date acquired, permission/license, permitted distribution, modification rights, attribution requirements, and production status. Character assets must not be assumed safe merely because the project is personal/noncommercial. Use authorized assets or an original alternative that does not misleadingly copy protected expression.

## 3. 3D pipeline
1. Blockout scale and silhouette.
2. Review visual direction.
3. Model with mobile geometry budget in mind.
4. UV and texture.
5. Materials and lighting.
6. Rig/animation only where useful.
7. Export GLB/glTF.
8. Compress and validate.
9. Test on representative mobile device.
10. Record source file and export version.

## 4. 2D/image pipeline
- Use modern responsive formats where supported with fallback.
- Generate appropriate dimensions for display contexts.
- Compress without damaging meaningful detail.
- Strip EXIF/location/device metadata from personal photos.
- Supply alt text or mark decorative.
- Keep original source private; publish only approved derivatives.

## 5. Audio pipeline
- Confirm rights before use.
- Do not autoplay.
- Provide explicit controls.
- Normalize volume and test on phone speakers/headphones.
- Ensure audio is not required to understand story or letter.

## 6. Naming and folders
Use descriptive lowercase kebab-case names and stable IDs. Suggested organization:
```text
public/assets/
  2d/
  3d/
  photos/
  audio/
  fonts/
```
Keep working/source files separate from optimized production exports.

## 7. Optimization
- Avoid unnecessarily large textures.
- Compress models and remove unused mesh/material data.
- Use texture atlases where beneficial.
- Limit particle effects and dynamic lights.
- Lazy-load by area.
- Test memory and context loss.
- Do not optimize based only on desktop preview.

## 8. Asset acceptance
Asset is production-ready only when visual approval, technical validation, license/provenance, accessibility metadata, file size, and target-device testing are complete.

---
## Addendum v1.2
Daftar kebutuhan aset lengkap, status, kepemilikan lisensi, konvensi penamaan (`SM_/COL_/HS_/SP_`), dan lembar ukur spike ada di **`26-ASSET-REQUIREMENTS-LIST.md`**. Aset yang sudah dibuat di paket ini (ikon, ikon PWA, token, font OFL) berlisensi `owned`/OFL; karakter "stand-in" di mockup bukan aset.
