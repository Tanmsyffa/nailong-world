# Content Data Model

## 1. Database decision
No relational database/ERD is justified for MVP because current scope has no user accounts, server-side writes, transactions, multi-device sync, or content management service. Content is authored by the creator and shipped as static files. An ERD would imply entities/relationships that the product does not currently need.

If future requirements add account-based progress, creator CMS, multiple recipients, or synchronized data, revisit backend and ERD explicitly.

## 2. Content principles
- Static content is the source of truth.
- Every item has stable unique ID.
- Required content must be owner-approved.
- No fake photos, captions, letters, dates, character facts, or memories.
- Asset references must resolve at build time.
- Unpublished content must not be reachable in production.

## 3. Conceptual entities
| Entity | Purpose | Persistence |
|---|---|---|
| ExperienceConfig | App title, locale, feature flags | Static |
| Chapter | Narrative grouping | Static |
| Area | Navigable world destination | Static |
| Interaction | Trigger and action mapping | Static |
| CharacterPresentation | Approved model/illustration reference | Static |
| MemoryItem | Owner-provided image/text content | Static |
| FinaleContent | Birthday scene copy and assets | Static |
| LetterContent | Approved letter body | Static |
| AssetManifest | Paths, types, dimensions, provenance | Static |
| LocalProgress | Completed interaction IDs | Browser-local optional |

## 4. Example schema shape (structure only)
This is a schema illustration, not sample production content. Do not populate it with invented personal content.
```ts
type ContentStatus = "draft" | "approved" | "published";

type AssetRef = {
  id: string;
  path: string;
  mediaType: "image" | "model" | "audio";
  status: ContentStatus;
  sourceRecordId: string;
  licenseStatus: "owned" | "licensed" | "permission-granted" | "not-cleared";
};

type MemoryItem = {
  id: string;
  status: ContentStatus;
  title?: string;
  body?: string;
  imageAssetId?: string;
  altText?: string;
  sortOrder: number;
};

type Area = {
  id: string;
  status: ContentStatus;
  navigationLabel: string;
  sceneAssetIds: string[];
  interactionIds: string[];
};
```
IDs and values must be supplied by the project content author; schema fields do not authorize invented data.

## 5. Local progress
If collection/progress is implemented, store only:
- schema version;
- completed interaction IDs;
- optional audio/motion preference if owner approves.
Do not store private letter text, original photos, personal profile, or sensitive data. Handle malformed/old storage versions and user-cleared storage.

## 6. Validation rules
- unique IDs;
- valid references;
- all required fields present for published items;
- published asset paths exist;
- asset license status is cleared;
- no draft item referenced by published scene;
- no unresolved tokens such as `TODO`, `TBD`, `PLACEHOLDER`, `[isi ...]`;
- letter and birthday copy explicitly approved;
- images have alt text or decorative flag;
- no EXIF metadata in public image output.

## 7. Why no ERD
An ERD models persistent relational data. Current MVP has static authored content and optional local progress. A content schema and asset manifest are the correct artifacts. Do not create a fictional relational schema just to fill a documentation section.
