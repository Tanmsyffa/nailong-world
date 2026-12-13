export type ContentStatus = 'draft' | 'approved' | 'published';

export type ZoneId =
  | 'z0-pelataran'
  | 'z1-taman-bunga'
  | 'z2-danau-awan'
  | 'z3-hutan-lentera'
  | 'z4-kastel-harapan'
  | 'z5-puncak-rahasia';

export type ZoneKind = 'hub' | 'zone' | 'secret';

export type ZoneIconName =
  | 'home'
  | 'flower'
  | 'water'
  | 'tree'
  | 'castle'
  | 'mountain'
  | 'sparkle';

export type InteractionAction =
  | 'open-dialog'
  | 'unlock-memory'
  | 'unlock-journal-entry'
  | 'advance-journey'
  | 'open-finale';

export interface ZoneCollider {
  id: string;
  label: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ZonePortal {
  id: string;
  targetZoneId: ZoneId;
  label: string;
  position: [number, number, number];
  radius: number;
}

export interface ZoneManifestItem {
  id: ZoneId;
  status: ContentStatus;
  navigationLabel: string;
  subtitle: string;
  kind: ZoneKind;
  icon: ZoneIconName;
  /** Whether a playable 3D blockout is ready in this phase (Fase 0-1 spike = Z0 & Z1). */
  has3DScene: boolean;
  /** Coordinates on the 400x340 SVG World Map */
  mapCoords: [number, number];
  /** Warm visual backdrop palette for 2D fallback & transition banner */
  backdropGradient: string;
  spawnPoint: [number, number, number];
  /** Playable half-extent bounds [minX, maxX, minZ, maxZ] */
  playableBounds: [number, number, number, number];
  colliders: ZoneCollider[];
  portals: ZonePortal[];
  unlock?: {
    requiresInteractionIds?: string[];
    requiresZoneIds?: ZoneId[];
    lockedHint: string;
  };
  sceneAssetIds: string[];
  interactionIds: string[];
  connectsTo: ZoneId[];
}

export interface InteractionManifestItem {
  id: string;
  zoneId: ZoneId;
  status: ContentStatus;
  accessibleLabel: string;
  title: string;
  summary: string;
  /** Optional Nailong citizen NPC .glb asset path & role badge */
  citizenModelPath?: string;
  /** Optional HD Nano Banana studio render portrait/sprite (.jpg) */
  citizenPortraitPath?: string;
  citizenRole?: string;
  action: InteractionAction;
  targetId?: string;
  position: [number, number, number];
  triggerRadius: number;
}

export interface JournalManifestItem {
  id: string;
  zoneId: ZoneId;
  title: string;
  summary: string;
  unlockedByInteractionId: string;
}

export interface MemoryManifestItem {
  id: string;
  zoneId: ZoneId;
  status: ContentStatus;
  /** Neutral label only in spike; real owner title replaces this before release. */
  slotLabel: string;
  title: string | null;
  date: string | null;
  body: string | null;
  imageUrl: string | null;
  altText: string;
  sortOrder: number;
  unlockedByInteractionId: string;
}

export interface CopyBlock {
  status: ContentStatus;
  approvedByOwner: boolean;
  paragraphs: string[];
}

export interface ExperienceManifest {
  schemaVersion: '1.2';
  /** Explicitly separates spike/dev builds from owner-approved production builds. */
  buildMode: 'spike' | 'production';
  productName: string;
  releaseDateLabel: string;
  zones: ZoneManifestItem[];
  interactions: InteractionManifestItem[];
  journalEntries: JournalManifestItem[];
  memories: MemoryManifestItem[];
  finale: CopyBlock;
  letter: CopyBlock;
}
