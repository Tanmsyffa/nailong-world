import { getZoneById, isZoneUnlocked, SPIKE_MANIFEST } from '../content/spike-manifest';
import type { ZoneId } from '../content/types';
import type {
  CitizenVisualStyle,
  PersistedProgress,
  RenderMode,
  TextScale,
} from '../services/persistence/storage';

export type ExperienceScreen =
  | 'booting'
  | 'invitation'
  | 'intro'
  | 'onboarding'
  | 'loading-zone'
  | 'exploring'
  | 'interacting'
  | 'map'
  | 'journal'
  | 'memories'
  | 'memory-detail'
  | 'paused'
  | 'settings'
  | 'zone-transition'
  | 'finale'
  | 'letter'
  | 'fallback-2d'
  | 'offline'
  | 'recoverable-error';

export interface ExperienceState {
  screen: ExperienceScreen;
  previousScreen: ExperienceScreen;
  currentZoneId: ZoneId;
  pendingZoneId: ZoneId | null;
  zoneLoadProgress: number;
  zoneLoadRetries: number;
  zoneLoadError: string | null;
  activeInteractionId: string | null;
  activeMemoryId: string | null;
  nearbyInteractionId: string | null;
  toastMessage: string | null;
  startPending: boolean;
  webglSupported: boolean;
  contextLost: boolean;
  storageAvailable: boolean;
  isOffline: boolean;
  showDiagnostics: boolean;
  progress: PersistedProgress;
}

export type ExperienceAction =
  | { type: 'BOOT_COMPLETE' }
  | { type: 'START_EXPERIENCE' }
  | { type: 'OPEN_ONBOARDING' }
  | { type: 'SKIP_INTRO' }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'ZONE_LOAD_PROGRESS'; progress: number }
  | { type: 'ZONE_LOAD_SUCCESS'; showCinematic?: boolean }
  | { type: 'ZONE_LOAD_FAILED'; error: string }
  | { type: 'RETRY_ZONE_LOAD' }
  | { type: 'FINISH_ZONE_TRANSITION' }
  | { type: 'TRAVEL_TO_ZONE'; zoneId: ZoneId }
  | { type: 'SET_NEARBY_INTERACTION'; interactionId: string | null }
  | { type: 'OPEN_INTERACTION'; interactionId: string }
  | { type: 'COMPLETE_INTERACTION'; interactionId: string }
  | { type: 'CLOSE_OVERLAY' }
  | { type: 'OPEN_MAP' }
  | { type: 'OPEN_JOURNAL' }
  | { type: 'MARK_JOURNAL_READ'; journalId: string }
  | { type: 'OPEN_MEMORIES' }
  | { type: 'OPEN_MEMORY_DETAIL'; memoryId: string }
  | { type: 'OPEN_PAUSE' }
  | { type: 'OPEN_SETTINGS' }
  | { type: 'OPEN_FINALE' }
  | { type: 'OPEN_LETTER' }
  | { type: 'TOGGLE_CLAIM_VOUCHER'; voucherId: string }
  | { type: 'SAVE_BIRTHDAY_WISH'; wish: string }
  | { type: 'SWITCH_RENDER_MODE'; mode: RenderMode }
  | { type: 'SET_CITIZEN_VISUAL_STYLE'; style: CitizenVisualStyle }
  | { type: 'SET_REDUCED_MOTION'; enabled: boolean }
  | { type: 'SET_HIGH_CONTRAST'; enabled: boolean }
  | { type: 'SET_TEXT_SCALE'; scale: TextScale }
  | { type: 'SET_AUDIO_ENABLED'; enabled: boolean }
  | { type: 'WEBGL_CONTEXT_LOST' }
  | { type: 'WEBGL_CONTEXT_RESTORED' }
  | { type: 'SET_OFFLINE'; offline: boolean }
  | { type: 'DISMISS_TOAST' }
  | { type: 'TOGGLE_DIAGNOSTICS' }
  | { type: 'RESET_PROGRESS'; freshProgress: PersistedProgress };

export function createInitialExperienceState(params: {
  webglSupported: boolean;
  storageAvailable: boolean;
  progress: PersistedProgress;
}): ExperienceState {
  const { progress, webglSupported } = params;
  const candidateZone = progress.lastZoneId ?? 'z0-pelataran';
  const restoredZoneId: ZoneId = isZoneUnlocked(candidateZone, progress.completedInteractions)
    ? candidateZone
    : 'z0-pelataran';
  const restoredZone = getZoneById(restoredZoneId);
  const worldScreen: ExperienceScreen =
    progress.preferences.renderMode === '2d' || !webglSupported || !restoredZone.has3DScene
      ? 'fallback-2d'
      : 'exploring';

  let initialScreen: ExperienceScreen = 'invitation';
  if (progress.onboardingDismissed) {
    const finaleUnlocked = isZoneUnlocked('z5-puncak-rahasia', progress.completedInteractions);
    if (progress.lastScreen === 'letter' && finaleUnlocked) {
      initialScreen = 'letter';
    } else if (progress.lastScreen === 'finale' && finaleUnlocked) {
      initialScreen = 'finale';
    } else {
      initialScreen = worldScreen;
    }
  }

  return {
    screen: initialScreen,
    previousScreen: initialScreen === 'invitation' ? 'invitation' : worldScreen,
    currentZoneId: progress.onboardingDismissed ? restoredZoneId : 'z0-pelataran',
    pendingZoneId: null,
    zoneLoadProgress: 0,
    zoneLoadRetries: 0,
    zoneLoadError: null,
    activeInteractionId: null,
    activeMemoryId: null,
    nearbyInteractionId: null,
    toastMessage: null,
    startPending: false,
    webglSupported,
    contextLost: false,
    storageAvailable: params.storageAvailable,
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    showDiagnostics: false,
    progress,
  };
}

function getWorldHomeScreen(state: ExperienceState): ExperienceScreen {
  const zone = getZoneById(state.currentZoneId);
  if (state.progress.preferences.renderMode === '2d' || !state.webglSupported || !zone.has3DScene) {
    return 'fallback-2d';
  }
  return 'exploring';
}

function addUnique<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? [...list] : [...list, item];
}

export function experienceReducer(
  state: ExperienceState,
  action: ExperienceAction,
): ExperienceState {
  switch (action.type) {
    case 'BOOT_COMPLETE':
      return { ...state, screen: 'invitation', startPending: false };

    case 'START_EXPERIENCE': {
      // SRS-FR-001: Guard against duplicate start activation
      if (state.screen !== 'invitation' || state.startPending) return state;
      return {
        ...state,
        previousScreen: 'invitation',
        screen: 'intro',
        startPending: false,
      };
    }

    case 'OPEN_ONBOARDING': {
      if (state.progress.preferences.renderMode === '2d' || !state.webglSupported) {
        return {
          ...state,
          previousScreen: state.screen,
          screen: 'fallback-2d',
          progress: {
            ...state.progress,
            onboardingDismissed: true,
            lastZoneId: state.currentZoneId,
            lastScreen: 'fallback-2d',
          },
        };
      }
      return {
        ...state,
        previousScreen: state.screen,
        screen: 'onboarding',
      };
    }

    case 'SKIP_INTRO':
    case 'COMPLETE_ONBOARDING': {
      const zone = getZoneById(state.currentZoneId);
      const is2D =
        state.progress.preferences.renderMode === '2d' || !state.webglSupported || !zone.has3DScene;
      const nextProgress: PersistedProgress = {
        ...state.progress,
        onboardingDismissed: true,
        visitedZones: addUnique(state.progress.visitedZones, state.currentZoneId),
        lastZoneId: state.currentZoneId,
        lastScreen: is2D ? 'fallback-2d' : 'exploring',
      };
      if (is2D) {
        return {
          ...state,
          previousScreen: state.screen,
          screen: 'fallback-2d',
          progress: nextProgress,
        };
      }
      return {
        ...state,
        previousScreen: state.screen,
        screen: 'loading-zone',
        pendingZoneId: state.currentZoneId,
        zoneLoadProgress: 12,
        zoneLoadRetries: 0,
        zoneLoadError: null,
        progress: nextProgress,
      };
    }

    case 'TRAVEL_TO_ZONE': {
      if (!isZoneUnlocked(action.zoneId, state.progress.completedInteractions)) {
        const lockedZone = getZoneById(action.zoneId);
        return {
          ...state,
          toastMessage:
            lockedZone.unlock?.lockedHint ?? 'Zona ini belum terbuka. Jelajahi zona lain dulu.',
        };
      }

      const targetZone = getZoneById(action.zoneId);
      const visitedZones = addUnique(state.progress.visitedZones, action.zoneId);
      const is2D =
        state.progress.preferences.renderMode === '2d' ||
        !state.webglSupported ||
        !targetZone.has3DScene;
      const nextProgress: PersistedProgress = {
        ...state.progress,
        visitedZones,
        lastZoneId: action.zoneId,
        lastScreen: is2D ? 'fallback-2d' : 'exploring',
      };

      // Secret finale zone directly opens finale route or 2D zone view
      if (is2D) {
        return {
          ...state,
          previousScreen: state.screen,
          currentZoneId: action.zoneId,
          pendingZoneId: null,
          activeInteractionId: null,
          nearbyInteractionId: null,
          screen: 'fallback-2d',
          progress: nextProgress,
        };
      }

      return {
        ...state,
        previousScreen: state.screen,
        currentZoneId: action.zoneId,
        pendingZoneId: action.zoneId,
        activeInteractionId: null,
        nearbyInteractionId: null,
        zoneLoadProgress: 15,
        zoneLoadRetries: 0,
        zoneLoadError: null,
        screen: 'loading-zone',
        progress: nextProgress,
      };
    }

    case 'ZONE_LOAD_PROGRESS':
      return {
        ...state,
        zoneLoadProgress: Math.min(100, Math.max(0, action.progress)),
      };

    case 'ZONE_LOAD_SUCCESS': {
      const reduced = state.progress.preferences.reducedMotion;
      const shouldShowCinematic = Boolean(action.showCinematic) && !reduced;
      return {
        ...state,
        pendingZoneId: null,
        zoneLoadProgress: 100,
        zoneLoadError: null,
        zoneLoadRetries: 0,
        screen: shouldShowCinematic ? 'zone-transition' : getWorldHomeScreen(state),
      };
    }

    case 'ZONE_LOAD_FAILED': {
      // SRS-FR-021: Bounded retry (max 1 retry), never infinite loop or blank screen
      return {
        ...state,
        zoneLoadError: action.error,
        screen: 'recoverable-error',
      };
    }

    case 'RETRY_ZONE_LOAD': {
      if (state.zoneLoadRetries >= 1) {
        // Max retry reached: offer 2D fallback seamlessly preserving session progress
        return {
          ...state,
          screen: 'fallback-2d',
          zoneLoadError: null,
          progress: {
            ...state.progress,
            preferences: { ...state.progress.preferences, renderMode: '2d' },
          },
          toastMessage: 'Dialihkan ke Mode Ringan 2D agar perjalanan tetap lancar.',
        };
      }
      return {
        ...state,
        zoneLoadRetries: state.zoneLoadRetries + 1,
        zoneLoadProgress: 10,
        zoneLoadError: null,
        screen: 'loading-zone',
      };
    }

    case 'FINISH_ZONE_TRANSITION':
      return {
        ...state,
        screen: getWorldHomeScreen(state),
      };

    case 'SET_NEARBY_INTERACTION':
      return {
        ...state,
        nearbyInteractionId: action.interactionId,
      };

    case 'OPEN_INTERACTION': {
      const item = SPIKE_MANIFEST.interactions.find((i) => i.id === action.interactionId);
      if (!item) return state;
      if (item.action === 'open-finale') {
        return {
          ...state,
          previousScreen: state.screen,
          screen: 'finale',
          progress: { ...state.progress, lastScreen: 'finale' },
        };
      }
      return {
        ...state,
        previousScreen: state.screen,
        activeInteractionId: action.interactionId,
        screen: 'interacting',
      };
    }

    case 'COMPLETE_INTERACTION': {
      const item = SPIKE_MANIFEST.interactions.find((i) => i.id === action.interactionId);
      if (!item) return state;

      const completedInteractions = addUnique(
        state.progress.completedInteractions,
        action.interactionId,
      );

      let unlockedMemories = state.progress.unlockedMemories;
      let toastMessage: string | null = 'Penemuan tercatat di Jurnal perjalanan.';

      const newlyUnlockedMem = SPIKE_MANIFEST.memories.find(
        (m) => m.unlockedByInteractionId === action.interactionId,
      );
      if (newlyUnlockedMem) {
        const wasAlready = unlockedMemories.includes(newlyUnlockedMem.id);
        unlockedMemories = addUnique(unlockedMemories, newlyUnlockedMem.id);
        toastMessage = wasAlready
          ? `${newlyUnlockedMem.slotLabel} sudah terbuka di Galeri.`
          : `Baru terbuka: ${newlyUnlockedMem.slotLabel}!`;
      }

      const wasFinaleLocked = !isZoneUnlocked(
        'z5-puncak-rahasia',
        state.progress.completedInteractions,
      );
      const isFinaleNowUnlocked = isZoneUnlocked('z5-puncak-rahasia', completedInteractions);
      if (wasFinaleLocked && isFinaleNowUnlocked) {
        toastMessage = 'Puncak Rahasia kini terbuka di Peta Dunia!';
      }

      const nextState: ExperienceState = {
        ...state,
        activeInteractionId: null,
        toastMessage,
        progress: {
          ...state.progress,
          completedInteractions,
          unlockedMemories,
        },
      };

      if (newlyUnlockedMem && item.action === 'unlock-memory') {
        return {
          ...nextState,
          previousScreen: getWorldHomeScreen(nextState),
          activeMemoryId: newlyUnlockedMem.id,
          screen: 'memory-detail',
        };
      }

      return {
        ...nextState,
        screen: getWorldHomeScreen(nextState),
      };
    }

    case 'CLOSE_OVERLAY': {
      if (state.screen === 'memory-detail') {
        return {
          ...state,
          activeMemoryId: null,
          screen: state.previousScreen === 'memories' ? 'memories' : getWorldHomeScreen(state),
        };
      }
      if (state.screen === 'settings' && state.previousScreen === 'invitation') {
        return { ...state, screen: 'invitation' };
      }
      if (state.screen === 'settings' && state.previousScreen === 'paused') {
        return { ...state, screen: 'paused' };
      }
      const home = getWorldHomeScreen(state);
      return {
        ...state,
        activeInteractionId: null,
        screen: home,
        progress: {
          ...state.progress,
          lastZoneId: state.currentZoneId,
          lastScreen: home === 'fallback-2d' ? 'fallback-2d' : 'exploring',
        },
      };
    }

    case 'OPEN_MAP':
      return { ...state, previousScreen: state.screen, screen: 'map' };

    case 'OPEN_JOURNAL':
      return { ...state, previousScreen: state.screen, screen: 'journal' };

    case 'MARK_JOURNAL_READ':
      return {
        ...state,
        progress: {
          ...state.progress,
          readJournalIds: addUnique(state.progress.readJournalIds, action.journalId),
        },
      };

    case 'OPEN_MEMORIES':
      return { ...state, previousScreen: state.screen, screen: 'memories' };

    case 'OPEN_MEMORY_DETAIL':
      return {
        ...state,
        previousScreen: state.screen,
        activeMemoryId: action.memoryId,
        screen: 'memory-detail',
      };

    case 'OPEN_PAUSE':
      return { ...state, previousScreen: state.screen, screen: 'paused' };

    case 'OPEN_SETTINGS':
      return { ...state, previousScreen: state.screen, screen: 'settings' };

    case 'OPEN_FINALE':
      return {
        ...state,
        previousScreen: state.screen,
        screen: 'finale',
        progress: { ...state.progress, lastScreen: 'finale' },
      };

    case 'OPEN_LETTER':
      return {
        ...state,
        previousScreen: state.screen,
        screen: 'letter',
        progress: { ...state.progress, lastScreen: 'letter' },
      };

    case 'SWITCH_RENDER_MODE': {
      // SRS-FR-026: Switching 3D <-> 2D preserves zone, journal, and unlocked memories
      const targetMode: RenderMode = !state.webglSupported ? '2d' : action.mode;
      const nextProgress: PersistedProgress = {
        ...state.progress,
        preferences: { ...state.progress.preferences, renderMode: targetMode },
      };
      const updatedState: ExperienceState = {
        ...state,
        progress: nextProgress,
        contextLost: targetMode === '2d' ? false : state.contextLost,
      };
      const onWorldScreen =
        state.screen === 'exploring' ||
        state.screen === 'fallback-2d' ||
        state.screen === 'loading-zone' ||
        state.screen === 'recoverable-error';
      return {
        ...updatedState,
        screen: onWorldScreen ? getWorldHomeScreen(updatedState) : state.screen,
      };
    }

    case 'SET_CITIZEN_VISUAL_STYLE':
      return {
        ...state,
        progress: {
          ...state.progress,
          preferences: { ...state.progress.preferences, citizenVisualStyle: action.style },
        },
      };

    case 'SET_REDUCED_MOTION':
      return {
        ...state,
        progress: {
          ...state.progress,
          preferences: { ...state.progress.preferences, reducedMotion: action.enabled },
        },
      };

    case 'SET_HIGH_CONTRAST':
      return {
        ...state,
        progress: {
          ...state.progress,
          preferences: { ...state.progress.preferences, highContrast: action.enabled },
        },
      };

    case 'SET_TEXT_SCALE':
      return {
        ...state,
        progress: {
          ...state.progress,
          preferences: { ...state.progress.preferences, textScale: action.scale },
        },
      };

    case 'SET_AUDIO_ENABLED':
      return {
        ...state,
        progress: {
          ...state.progress,
          preferences: { ...state.progress.preferences, audioEnabled: action.enabled },
        },
      };

    case 'TOGGLE_CLAIM_VOUCHER': {
      const current = state.progress.claimedVouchers ?? [];
      const exists = current.includes(action.voucherId);
      const next = exists
        ? current.filter((id) => id !== action.voucherId)
        : [...current, action.voucherId];
      return {
        ...state,
        progress: {
          ...state.progress,
          claimedVouchers: next,
        },
      };
    }

    case 'SAVE_BIRTHDAY_WISH': {
      const trimmed = action.wish.trim().slice(0, 500);
      return {
        ...state,
        toastMessage: trimmed ? 'Harapanmu tersimpan di kartu kenangan.' : null,
        progress: {
          ...state.progress,
          birthdayWish: trimmed,
        },
      };
    }

    case 'WEBGL_CONTEXT_LOST':
      // NFR-REL-W: Preserve all session progress on WebGL context loss
      return {
        ...state,
        contextLost: true,
        toastMessage: 'Tampilan 3D terputus sementara. Progresmu tetap aman.',
      };

    case 'WEBGL_CONTEXT_RESTORED':
      return {
        ...state,
        contextLost: false,
        toastMessage: 'Tampilan 3D berhasil pulih.',
      };

    case 'SET_OFFLINE':
      return {
        ...state,
        isOffline: action.offline,
      };

    case 'DISMISS_TOAST':
      return { ...state, toastMessage: null };

    case 'TOGGLE_DIAGNOSTICS':
      return { ...state, showDiagnostics: !state.showDiagnostics };

    case 'RESET_PROGRESS':
      return {
        ...state,
        screen: 'invitation',
        previousScreen: 'invitation',
        currentZoneId: 'z0-pelataran',
        pendingZoneId: null,
        activeInteractionId: null,
        activeMemoryId: null,
        nearbyInteractionId: null,
        toastMessage: 'Progres telah diatur ulang.',
        progress: action.freshProgress,
      };

    default:
      return state;
  }
}
