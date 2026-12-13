import type { ZoneId } from '../../content/types';

export type TextScale = 'sm' | 'md' | 'lg';
export type RenderMode = '3d' | '2d';
export type CitizenVisualStyle = 'hd-25d' | '3d-glb';
export type RestorableScreen = 'exploring' | 'fallback-2d' | 'finale' | 'letter';

const VALID_ZONE_IDS: readonly ZoneId[] = [
  'z0-pelataran',
  'z1-taman-bunga',
  'z2-danau-awan',
  'z3-hutan-lentera',
  'z4-kastel-harapan',
  'z5-puncak-rahasia',
];

export interface PersistedProgress {
  schemaVersion: 1;
  visitedZones: ZoneId[];
  completedInteractions: string[];
  readJournalIds: string[];
  unlockedMemories: string[];
  claimedVouchers?: string[];
  birthdayWish?: string;
  onboardingDismissed: boolean;
  lastZoneId?: ZoneId;
  lastScreen?: RestorableScreen;
  preferences: {
    reducedMotion: boolean;
    highContrast: boolean;
    textScale: TextScale;
    renderMode: RenderMode;
    citizenVisualStyle: CitizenVisualStyle;
    audioEnabled: boolean;
  };
}

const STORAGE_KEY = 'nww_progress_v1';

export function createDefaultProgress(prefersReducedMotion: boolean, webglSupported: boolean): PersistedProgress {
  return {
    schemaVersion: 1,
    visitedZones: ['z0-pelataran'],
    completedInteractions: [],
    readJournalIds: [],
    unlockedMemories: [],
    onboardingDismissed: false,
    preferences: {
      reducedMotion: prefersReducedMotion,
      highContrast: false,
      textScale: 'sm',
      renderMode: webglSupported ? '3d' : '2d',
      citizenVisualStyle: 'hd-25d',
      // ADR-007: Audio ALWAYS defaults to OFF
      audioEnabled: false,
    },
  };
}

export interface StorageLoadResult {
  progress: PersistedProgress;
  storageAvailable: boolean;
}

/**
 * Loads non-sensitive progress/preferences from localStorage (OD-09, SRS-FR-015).
 * Gracefully falls back to session-only memory if storage is denied, corrupted, or unavailable.
 */
function getDefaultStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadProgress(
  prefersReducedMotion: boolean,
  webglSupported: boolean,
  storage: Storage | null = getDefaultStorage(),
): StorageLoadResult {
  const fallback = createDefaultProgress(prefersReducedMotion, webglSupported);
  if (!storage) {
    return { progress: fallback, storageAvailable: false };
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { progress: fallback, storageAvailable: true };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    if (parsed.schemaVersion !== 1) {
      return { progress: fallback, storageAvailable: true };
    }
    const prefs = parsed.preferences ?? fallback.preferences;
    return {
      storageAvailable: true,
      progress: {
        schemaVersion: 1,
        visitedZones: Array.isArray(parsed.visitedZones) && parsed.visitedZones.length > 0
          ? (parsed.visitedZones as ZoneId[])
          : fallback.visitedZones,
        completedInteractions: Array.isArray(parsed.completedInteractions)
          ? parsed.completedInteractions.filter((x): x is string => typeof x === 'string')
          : [],
        readJournalIds: Array.isArray(parsed.readJournalIds)
          ? parsed.readJournalIds.filter((x): x is string => typeof x === 'string')
          : [],
        unlockedMemories: Array.isArray(parsed.unlockedMemories)
          ? parsed.unlockedMemories.filter((x): x is string => typeof x === 'string')
          : [],
        claimedVouchers: Array.isArray(parsed.claimedVouchers)
          ? parsed.claimedVouchers.filter((x): x is string => typeof x === 'string')
          : [],
        birthdayWish:
          typeof parsed.birthdayWish === 'string' ? parsed.birthdayWish.slice(0, 500) : '',
        onboardingDismissed: Boolean(parsed.onboardingDismissed),
        lastZoneId:
          typeof parsed.lastZoneId === 'string' &&
          VALID_ZONE_IDS.includes(parsed.lastZoneId as ZoneId)
            ? (parsed.lastZoneId as ZoneId)
            : undefined,
        lastScreen:
          parsed.lastScreen === 'exploring' ||
          parsed.lastScreen === 'fallback-2d' ||
          parsed.lastScreen === 'finale' ||
          parsed.lastScreen === 'letter'
            ? parsed.lastScreen
            : undefined,
        preferences: {
          reducedMotion: Boolean(prefs.reducedMotion ?? prefersReducedMotion),
          highContrast: Boolean(prefs.highContrast ?? false),
          textScale: prefs.textScale === 'md' || prefs.textScale === 'lg' ? prefs.textScale : 'sm',
          renderMode: !webglSupported ? '2d' : prefs.renderMode === '2d' ? '2d' : '3d',
          citizenVisualStyle: prefs.citizenVisualStyle === '3d-glb' ? '3d-glb' : 'hd-25d',
          // Always restore audio as OFF on fresh load to guarantee zero unexpected autoplay (ADR-007)
          audioEnabled: false,
        },
      },
    };
  } catch {
    return { progress: fallback, storageAvailable: false };
  }
}

export function saveProgress(
  progress: PersistedProgress,
  storage: Storage | null = getDefaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    // Strip audioEnabled before saving so reload never auto-starts audio
    const safePayload: PersistedProgress = {
      ...progress,
      preferences: {
        ...progress.preferences,
        audioEnabled: false,
      },
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(safePayload));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(storage: Storage | null = getDefaultStorage()): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
