# UI/UX Design System

## 1. Art direction
Target: warm, playful, magical, romantic, carefully art-directed. Cute should not become cluttered or overly childish. Avoid generic AI-generated visual patterns: excessive gradients, random floating decorations, inconsistent icon families, arbitrary spacing, overuse of rounded cards, and meaningless motion.

## 2. Hybrid 2D/3D rules
- 3D: environment, spatial atmosphere, selected character/prop presentation.
- 2D: navigation, buttons, dialogs, captions, memory gallery, letter, accessibility alternatives.
- Establish consistent line weight, material roughness, lighting temperature, shadow softness, and silhouette language.
- Do not mix unrelated illustration styles in one scene.
- The UI must remain legible over 3D backgrounds; use controlled scrims/surfaces.

## 3. Draft color direction (not final approved tokens)
| Token | Draft | Intended role |
|---|---|---|
| Warm cream | `#FFF8ED` | Main light surface |
| Soft pink | `#F6DCE5` | Warm accent |
| Sage | `#DCEBDD` | Secondary accent |
| Butter yellow | `#F5E7A9` | Highlight |
| Muted lavender | `#81718E` | Accent/text candidate |

These are starting references, not approved contrast-safe tokens. Finalize foreground/background pairs using contrast checks. Never place text on a color merely because it looks harmonious.

## 4. Typography direction
- Candidate display face: Fraunces (use sparingly for emotional headings).
- Candidate UI/body face: Nunito Sans.
- Verify licensing, loading behavior, language glyph coverage, and legibility at small sizes.
- Body copy must prioritize readability over decorative character.
- Define type scale, line-height, weight, and max line length during prototype.

## 5. Spacing and shape
Use a consistent spacing scale (e.g. base 4/8 px rhythm) and document chosen tokens in code. Avoid per-component arbitrary values. Define radii by component role, not one universal pill shape. Keep touch controls generously sized and separated.

## 6. Layout and breakpoints
Mobile-first. Breakpoints must be selected from content behavior, not device marketing labels. Test narrow phone, large phone, tablet, laptop, and wide desktop. Keep primary action within comfortable reach on mobile. 3D canvas must respect viewport and safe areas.

## 7. Motion
- Motion must communicate transition, discovery, or feedback.
- Respect `prefers-reduced-motion`.
- Avoid forced long camera movement.
- Do not animate text while user is reading.
- Provide skip/continue for nonessential sequences.
- Avoid high-frequency flashing, strobing, and motion that may cause discomfort.
- Keep animation performance profiled on real devices.

## 8. Accessibility
- WCAG 2.2 AA is the target for semantic UI where applicable.
- Contrast checks for text, controls, focus indicators.
- Keyboard navigation and visible focus.
- Semantic headings, buttons, dialogs, lists.
- Alt text for informative images; empty alt for decorative images.
- Captions/transcripts for meaningful audio content.
- DOM alternatives for essential canvas interactions.
- Reduced motion and no autoplay audio.
- Do not rely on hover or color alone.

## 9. Component inventory
Required UI patterns:
- Invitation/hero
- Primary and secondary buttons
- Loading/progress indicator
- Onboarding hint
- Area navigation/hub
- Interactive object feedback
- Modal/dialog/detail panel
- Memory gallery and memory detail
- Finale message
- Letter reader
- Offline and recoverable error state
- 2D fallback notice
- Audio control (Should)

## 10. Content design
Use short, warm, natural Bahasa Indonesia. Avoid overly ornate language that obscures instructions. Personal copy must be supplied or approved by owner. No invented names, memories, relationship dates, or letter text.

## 11. Design QA
Review:
- hierarchy and clarity;
- color contrast;
- type readability;
- touch target size;
- responsive reflow;
- focus order;
- reduced motion;
- loading/error/empty states;
- consistency of 2D and 3D art direction;
- visual noise and unnecessary decoration.

---
## 12. Addendum v1.2 — Token v2 dan komponen dunia
- **Token v2** ada di `assets/tokens/tokens.css` dan `tokens.json`. Perubahan penting: `--color-action #9A4A66` untuk tombol utama (putih/aksi = 5.92:1) menggantikan teks putih di atas pink; `--color-muted #6B6173` (5.61:1). Pink `#E8A8B8` hanya fill dekoratif atau dengan teks ink (6.94:1). Rincian: doc 27 §4. Palet draf lama dengan `#81718E` ditinggalkan.
- **Tipografi:** Fraunces (display, hemat) + Nunito Sans (UI/body), dibundel lokal (`assets/fonts`, SIL OFL). Subset latin; verifikasi glyph konten final.
- **Bentuk menurut peran:** kontrol 16px, kartu 22px, sheet 28px, pill penuh hanya untuk chip.
- **Komponen dunia (baru):** `Joystick`, `ActionButton`, `ZoneChip`, `MiniMap`, `ProximityPrompt`, `WorldMap`, `PauseMenu`, `ZoneTransition`, `KeyHints` (desktop), `ObjectSheet`, `OfflineNotice`.
- **HUD di atas dunia:** kontrol memakai permukaan solid/semi-solid (bukan teks langsung di atas gambar); teks di atas gambar wajib memakai scrim terukur.
- **Status:** terkunci/ditemukan/dibaca = ikon + teks + outline; toggle berlabel ON/OFF.
- **Motion:** lihat doc 25. Satu momen unggulan per layar; tidak ada animasi dekoratif acak.
- **Aksesibilitas tambahan:** fokus terlihat di atas latar apa pun (outline 3px ink + offset); target sentuh ≥ 44px; jalur non-canvas untuk semua aksi esensial.
