# Security and Privacy

## 1. Data classification
- Public product assets: intended to be reachable by anyone with URL.
- Personal content: memories, photos, letter, names/nicknames; treat as sensitive personal material even without account system.
- Technical diagnostics: asset IDs, error type, build version; exclude personal copy/media.
- Secrets: must never be shipped in frontend bundle.

## 2. Link access model
A shareable/unlisted URL is not authentication. Anyone who receives or discovers the link may access and copy public assets. Do not describe the site as private or password-protected unless an actual access-control feature is implemented and tested.

## 3. Threats and mitigations
| Threat | Mitigation |
|---|---|
| Link forwarded | Assume all deployed content is accessible to link holders |
| Personal image metadata leaks location/device | Strip EXIF before publishing |
| Public asset URL copied | Publish only content approved for sharing |
| Third-party script collects data | No third-party analytics by default; review every dependency |
| Secret accidentally bundled | Automated secret scan and code review |
| XSS through content | Treat content as text; avoid unsafe HTML injection |
| Dependency vulnerability | Lock versions and review advisories before release |
| Cache serves stale/mixed app | Versioned cache and controlled activation |
| Asset license dispute | Provenance/license record and approval gate |

## 4. Privacy requirements
- Collect no visitor account details.
- No forms asking for sensitive recipient information.
- Do not embed private metadata.
- Do not add tracking pixels or marketing tags.
- Avoid storing photos or letter content in local storage.
- Do not log personal content.
- Review all content with the creator before deployment.

## 5. Content consent and sharing
Creator must confirm that photos, messages, and any third-party images are appropriate to publish at a shareable URL. If any content should not be exposed to link holders generally, it must not be deployed under the current access model.

## 6. Security release checklist
HTTPS; no secrets; dependency scan; content review; metadata stripping; asset provenance; no unsafe HTML; service worker cache review; public-link risk accepted by creator.

---
## Addendum v1.2
- Font dibundel lokal (tanpa permintaan ke CDN pihak ketiga) — mendukung privasi dan offline.
- Dunia 3D menambah banyak aset statis; semua dari origin sendiri; tidak ada skrip pihak ketiga.
- Foto memori dalam manifest wajib bebas EXIF (validator + langkah build). Tautan tetap dianggap dapat diteruskan (OD-14).
- Log diagnostik tidak boleh memuat isi memori/surat; hanya ID aset/zona.
