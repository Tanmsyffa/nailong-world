import { lazy, Suspense, useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { Icon } from '../components/Icon';
import { getZoneById, getZoneInteractions, SPIKE_MANIFEST } from '../content/spike-manifest';
import type { ZoneId } from '../content/types';
import { Fallback2DView } from '../features/fallback/Fallback2DView';
import { FinaleScreen, LetterScreen } from '../features/finale/FinaleAndLetter';
import { ObjectSheet } from '../features/interactions/ObjectSheet';
import { IntroScreen, InvitationScreen, OnboardingScreen } from '../features/invitation/EntryScreens';
import {
  JournalScreen,
  MemoriesGalleryScreen,
  MemoryDetailScreen,
} from '../features/journal/JournalAndMemories';
import { WorldMapModal } from '../features/map/WorldMapModal';
import {
  LoadingZoneScreen,
  PauseMenu,
  RecoverableErrorScreen,
  SettingsScreen,
  ZoneTransitionScreen,
} from '../features/pause/PauseAndSettings';
import { WorldHud } from '../features/world/WorldHud';
import {
  resetMovementInputs,
  spikeTelemetry,
  worldInput,
} from '../scene/controller/inputStore';
const WorldCanvas = lazy(() =>
  import('../scene/world/WorldCanvas').then((m) => ({ default: m.WorldCanvas })),
);
import { audioService } from '../services/audio/audioService';
import { detectRuntimeCapabilities } from '../services/capability/webgl';
import {
  clearProgress,
  createDefaultProgress,
  loadProgress,
  saveProgress,
  type TextScale,
} from '../services/persistence/storage';
import { createInitialExperienceState, experienceReducer } from '../state/experienceMachine';

export function App() {
  const capabilities = useMemo(() => detectRuntimeCapabilities(), []);
  const initialStorage = useMemo(
    () => loadProgress(capabilities.prefersReducedMotion, capabilities.webglSupported),
    [capabilities],
  );

  const [state, dispatch] = useReducer(
    experienceReducer,
    {
      webglSupported: capabilities.webglSupported,
      storageAvailable: initialStorage.storageAvailable,
      progress: initialStorage.progress,
    },
    createInitialExperienceState,
  );

  const [tabHidden, setTabHidden] = useState(false);
  const [isStuck, setIsStuck] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);

  const debugMode = useMemo(
    () =>
      import.meta.env.DEV &&
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('debug') === '1',
    [],
  );

  const currentZone = getZoneById(state.currentZoneId);
  const zoneInteractions = useMemo(
    () => getZoneInteractions(state.currentZoneId),
    [state.currentZoneId],
  );
  const nearbyInteraction = useMemo(
    () => zoneInteractions.find((i) => i.id === state.nearbyInteractionId) ?? null,
    [zoneInteractions, state.nearbyInteractionId],
  );
  const activeInteraction = useMemo(
    () => SPIKE_MANIFEST.interactions.find((i) => i.id === state.activeInteractionId) ?? null,
    [state.activeInteractionId],
  );

  const journalUnreadCount = useMemo(() => {
    return SPIKE_MANIFEST.journalEntries.filter(
      (entry) =>
        state.progress.completedInteractions.includes(entry.unlockedByInteractionId) &&
        !state.progress.readJournalIds.includes(entry.id),
    ).length;
  }, [state.progress.completedInteractions, state.progress.readJournalIds]);

  // Reflect accessibility preferences onto <html> data attributes
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.reducedMotion = String(state.progress.preferences.reducedMotion);
    root.dataset.highContrast = String(state.progress.preferences.highContrast);
    root.dataset.textScale = state.progress.preferences.textScale;
  }, [state.progress.preferences]);

  // Persist non-sensitive progress/preferences to localStorage (OD-09, SRS-FR-015)
  useEffect(() => {
    if (state.storageAvailable) {
      saveProgress(state.progress);
    }
  }, [state.progress, state.storageAvailable]);

  // Guard against bfcache / stale tab restore after 24h PIN session expires
  useEffect(() => {
    const verifySession = () => {
      fetch('/api/session', { credentials: 'same-origin', cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { unlocked?: boolean } | null) => {
          if (data && data.unlocked === false) {
            window.location.replace('/unlock/');
          }
        })
        .catch(() => {});
    };
    verifySession();
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) verifySession();
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  // Auto-dismiss transient toast notifications
  useEffect(() => {
    if (!state.toastMessage) return;
    const id = window.setTimeout(() => dispatch({ type: 'DISMISS_TOAST' }), 4200);
    return () => window.clearTimeout(id);
  }, [state.toastMessage]);

  // Pause render loop & clear movement inputs when browser tab is hidden (QA-W13)
  useEffect(() => {
    const onVisibility = () => {
      const hidden = document.hidden;
      setTabHidden(hidden);
      if (hidden) resetMovementInputs();
    };
    const onOnline = () => dispatch({ type: 'SET_OFFLINE', offline: false });
    const onOffline = () => dispatch({ type: 'SET_OFFLINE', offline: true });

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Freeze movement whenever leaving exploring screen (SRS-FR-018)
  const isExploring3D =
    state.screen === 'exploring' &&
    state.progress.preferences.renderMode === '3d' &&
    state.webglSupported &&
    currentZone.has3DScene;

  useEffect(() => {
    audioService.setZone(state.currentZoneId);
  }, [state.currentZoneId]);

  useEffect(() => {
    audioService.setPaused(tabHidden || state.screen === 'paused');
  }, [tabHidden, state.screen]);

  useEffect(() => {
    if (!isExploring3D) {
      resetMovementInputs();
      setPhotoMode(false);
    }
  }, [isExploring3D]);

  // Simulate progressive zone streaming loader & record load duration in spike telemetry
  useEffect(() => {
    if (state.screen !== 'loading-zone') return;
    const t0 = performance.now();
    const step1 = window.setTimeout(() => dispatch({ type: 'ZONE_LOAD_PROGRESS', progress: 54 }), 140);
    const step2 = window.setTimeout(() => dispatch({ type: 'ZONE_LOAD_PROGRESS', progress: 88 }), 290);
    const done = window.setTimeout(() => {
      spikeTelemetry.lastZoneLoadMs = Math.round(performance.now() - t0);
      spikeTelemetry.zoneTransitionsCount += 1;
      dispatch({ type: 'ZONE_LOAD_SUCCESS', showCinematic: true });
      audioService.playChime('zone');
    }, 440);
    return () => {
      window.clearTimeout(step1);
      window.clearTimeout(step2);
      window.clearTimeout(done);
    };
  }, [state.screen, state.currentZoneId, state.zoneLoadRetries]);

  // Keyboard controls: WASD / Arrows + E interact + M map + J journal + Esc pause/close (OD-22)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();

      if (k === 'escape') {
        if (photoMode) {
          setPhotoMode(false);
          return;
        }
        if (
          state.screen === 'map' ||
          state.screen === 'journal' ||
          state.screen === 'memories' ||
          state.screen === 'memory-detail' ||
          state.screen === 'interacting' ||
          state.screen === 'settings' ||
          state.screen === 'paused'
        ) {
          dispatch({ type: 'CLOSE_OVERLAY' });
        } else if (state.screen === 'exploring') {
          dispatch({ type: 'OPEN_PAUSE' });
        }
        return;
      }

      if (!isExploring3D) return;

      if (k === 'w' || k === 'arrowup') worldInput.up = true;
      else if (k === 's' || k === 'arrowdown') worldInput.down = true;
      else if (k === 'a' || k === 'arrowleft') worldInput.left = true;
      else if (k === 'd' || k === 'arrowright') worldInput.right = true;
      else if (k === ' ') {
        e.preventDefault();
        worldInput.cheerRequested = true;
        audioService.playEmote();
      } else if (k === 'm') dispatch({ type: 'OPEN_MAP' });
      else if (k === 'j') dispatch({ type: 'OPEN_JOURNAL' });
      else if (k === 'e' && state.nearbyInteractionId) {
        dispatch({ type: 'OPEN_INTERACTION', interactionId: state.nearbyInteractionId });
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') worldInput.up = false;
      else if (k === 's' || k === 'arrowdown') worldInput.down = false;
      else if (k === 'a' || k === 'arrowleft') worldInput.left = false;
      else if (k === 'd' || k === 'arrowright') worldInput.right = false;
    };

    const onBlur = () => resetMovementInputs();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isExploring3D, photoMode, state.screen, state.nearbyInteractionId]);

  const handleNearbyChange = useCallback((id: string | null) => {
    dispatch({ type: 'SET_NEARBY_INTERACTION', interactionId: id });
  }, []);

  const handleSelectHotspot = useCallback((id: string) => {
    dispatch({ type: 'OPEN_INTERACTION', interactionId: id });
  }, []);

  const handlePortalEnter = useCallback((targetZoneId: ZoneId) => {
    dispatch({ type: 'TRAVEL_TO_ZONE', zoneId: targetZoneId });
  }, []);

  const handleToggleAudio = useCallback((next: boolean) => {
    const active = audioService.setEnabled(next);
    dispatch({ type: 'SET_AUDIO_ENABLED', enabled: active });
  }, []);

  const handleCycleTextScale = useCallback(() => {
    const order: TextScale[] = ['sm', 'md', 'lg'];
    const idx = order.indexOf(state.progress.preferences.textScale);
    dispatch({ type: 'SET_TEXT_SCALE', scale: order[(idx + 1) % order.length] });
  }, [state.progress.preferences.textScale]);

  const handleContextLost = useCallback(() => {
    dispatch({ type: 'WEBGL_CONTEXT_LOST' });
  }, []);

  const handleContextRestored = useCallback(() => {
    dispatch({ type: 'WEBGL_CONTEXT_RESTORED' });
  }, []);

  const handleFatalSceneError = useCallback((msg: string) => {
    dispatch({ type: 'ZONE_LOAD_FAILED', error: msg });
  }, []);

  const handleResetProgress = useCallback(() => {
    clearProgress();
    audioService.setEnabled(false);
    const fresh = createDefaultProgress(
      capabilities.prefersReducedMotion,
      capabilities.webglSupported,
    );
    dispatch({ type: 'RESET_PROGRESS', freshProgress: fresh });
  }, [capabilities]);

  const shouldMount3D =
    state.webglSupported &&
    state.progress.preferences.renderMode === '3d' &&
    currentZone.has3DScene &&
    (state.screen === 'exploring' ||
      state.screen === 'interacting' ||
      state.screen === 'map' ||
      state.screen === 'journal' ||
      state.screen === 'memories' ||
      state.screen === 'memory-detail' ||
      state.screen === 'paused' ||
      state.screen === 'settings' ||
      state.screen === 'zone-transition');

  const isScenePaused = tabHidden || state.screen !== 'exploring';

  return (
    <div className="app-root">
      {/* Persistent honest offline notice banner (SRS-FR-013) */}
      {state.isOffline && (
        <div className="offline-banner" role="status">
          <Icon name="wifioff" size={16} />
          <span>Kamu sedang offline · Konten inti tersimpan tetap bisa dibuka</span>
        </div>
      )}

      {/* Toast notifications */}
      {state.toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <Icon name="check" size={16} />
          <span>{state.toastMessage}</span>
          <button
            type="button"
            onClick={() => dispatch({ type: 'DISMISS_TOAST' })}
            aria-label="Tutup pemberitahuan"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {/* 3D World Canvas (lazy-loaded only when 3D is active so entry & 2D mode stay ultra-light) */}
      {shouldMount3D && (
        <Suspense fallback={null}>
          <WorldCanvas
            zone={currentZone}
            interactions={zoneInteractions}
            completedIds={state.progress.completedInteractions}
            nearbyInteractionId={state.nearbyInteractionId}
            paused={isScenePaused}
            inputEnabled={isExploring3D}
            reducedMotion={state.progress.preferences.reducedMotion}
            citizenVisualStyle={state.progress.preferences.citizenVisualStyle}
            onNearbyChange={handleNearbyChange}
            onSelectHotspot={handleSelectHotspot}
            onPortalEnter={handlePortalEnter}
            onStuckChange={setIsStuck}
            onContextLost={handleContextLost}
            onContextRestored={handleContextRestored}
            onFatalError={handleFatalSceneError}
          />
        </Suspense>
      )}

      {/* Active HUD while exploring 3D */}
      {isExploring3D && (
        <WorldHud
          zone={currentZone}
          interactions={zoneInteractions}
          completedIds={state.progress.completedInteractions}
          nearbyInteraction={nearbyInteraction}
          journalUnreadCount={journalUnreadCount}
          isStuck={isStuck}
          inputDisabled={!isExploring3D}
          audioEnabled={state.progress.preferences.audioEnabled}
          photoMode={photoMode}
          debugMode={debugMode}
          showDiagnostics={debugMode && state.showDiagnostics}
          contextLost={state.contextLost}
          onActionPress={() => {
            if (state.nearbyInteractionId) {
              dispatch({ type: 'OPEN_INTERACTION', interactionId: state.nearbyInteractionId });
            }
          }}
          onCheerPress={() => {
            worldInput.cheerRequested = true;
            audioService.playEmote();
          }}
          onToggleAudio={() => handleToggleAudio(!state.progress.preferences.audioEnabled)}
          onTogglePhotoMode={() => setPhotoMode((prev) => !prev)}
          onSelectHotspotFromDom={handleSelectHotspot}
          onOpenMap={() => dispatch({ type: 'OPEN_MAP' })}
          onOpenJournal={() => dispatch({ type: 'OPEN_JOURNAL' })}
          onOpenPause={() => dispatch({ type: 'OPEN_PAUSE' })}
          onRespawnSafe={() => {
            worldInput.respawnRequested = true;
            setIsStuck(false);
          }}
          onSwitchTo2D={() => dispatch({ type: 'SWITCH_RENDER_MODE', mode: '2d' })}
          onToggleDiagnostics={() => dispatch({ type: 'TOGGLE_DIAGNOSTICS' })}
          onSimulateLoadFailure={() =>
            dispatch({
              type: 'ZONE_LOAD_FAILED',
              error: 'Simulasi kegagalan muat aset zona (QA-W08).',
            })
          }
        />
      )}

      {/* Entry & Onboarding Screens */}
      {state.screen === 'invitation' && (
        <InvitationScreen
          releaseDateLabel={SPIKE_MANIFEST.releaseDateLabel}
          reducedMotion={state.progress.preferences.reducedMotion}
          onStart={() => dispatch({ type: 'START_EXPERIENCE' })}
          onOpenSettings={() => dispatch({ type: 'OPEN_SETTINGS' })}
        />
      )}

      {state.screen === 'intro' && (
        <IntroScreen
          reducedMotion={state.progress.preferences.reducedMotion}
          onContinue={() => dispatch({ type: 'OPEN_ONBOARDING' })}
          onSkip={() => dispatch({ type: 'SKIP_INTRO' })}
          onBack={() => dispatch({ type: 'BOOT_COMPLETE' })}
        />
      )}

      {state.screen === 'onboarding' && (
        <OnboardingScreen
          reducedMotion={state.progress.preferences.reducedMotion}
          onDone={() => dispatch({ type: 'COMPLETE_ONBOARDING' })}
          onSkip={() => dispatch({ type: 'COMPLETE_ONBOARDING' })}
        />
      )}

      {/* Loading & Zone Transition */}
      {state.screen === 'loading-zone' && (
        <LoadingZoneScreen
          zone={currentZone}
          progress={state.zoneLoadProgress}
          onUse2D={() => dispatch({ type: 'SWITCH_RENDER_MODE', mode: '2d' })}
        />
      )}

      {state.screen === 'zone-transition' && (
        <ZoneTransitionScreen
          zone={currentZone}
          reducedMotion={state.progress.preferences.reducedMotion}
          onDone={() => dispatch({ type: 'FINISH_ZONE_TRANSITION' })}
        />
      )}

      {/* Full 2D Fallback Mode */}
      {state.screen === 'fallback-2d' && (
        <Fallback2DView
          currentZoneId={state.currentZoneId}
          completedInteractions={state.progress.completedInteractions}
          webglSupported={state.webglSupported}
          reducedMotion={state.progress.preferences.reducedMotion}
          onSelectZone={(zoneId) => dispatch({ type: 'TRAVEL_TO_ZONE', zoneId })}
          onSelectInteraction={handleSelectHotspot}
          onOpenJournal={() => dispatch({ type: 'OPEN_JOURNAL' })}
          onOpenMemories={() => dispatch({ type: 'OPEN_MEMORIES' })}
          onOpenSettings={() => dispatch({ type: 'OPEN_SETTINGS' })}
          onSwitchTo3D={() => dispatch({ type: 'SWITCH_RENDER_MODE', mode: '3d' })}
        />
      )}

      {/* Interactive Object Detail Sheet */}
      {state.screen === 'interacting' && activeInteraction && (
        <ObjectSheet
          interaction={activeInteraction}
          alreadyCompleted={state.progress.completedInteractions.includes(activeInteraction.id)}
          reducedMotion={state.progress.preferences.reducedMotion}
          onConfirm={() => {
            audioService.playChime('discover');
            dispatch({ type: 'COMPLETE_INTERACTION', interactionId: activeInteraction.id });
          }}
          onClose={() => dispatch({ type: 'CLOSE_OVERLAY' })}
        />
      )}

      {/* World Map */}
      {state.screen === 'map' && (
        <WorldMapModal
          currentZoneId={state.currentZoneId}
          visitedZones={state.progress.visitedZones}
          completedInteractions={state.progress.completedInteractions}
          reducedMotion={state.progress.preferences.reducedMotion}
          onTravel={(zoneId) => dispatch({ type: 'TRAVEL_TO_ZONE', zoneId })}
          onClose={() => dispatch({ type: 'CLOSE_OVERLAY' })}
        />
      )}

      {/* Journal & Memories */}
      {state.screen === 'journal' && (
        <JournalScreen
          completedInteractions={state.progress.completedInteractions}
          readJournalIds={state.progress.readJournalIds}
          reducedMotion={state.progress.preferences.reducedMotion}
          onMarkRead={(journalId) => dispatch({ type: 'MARK_JOURNAL_READ', journalId })}
          onOpenMemories={() => dispatch({ type: 'OPEN_MEMORIES' })}
          onClose={() => dispatch({ type: 'CLOSE_OVERLAY' })}
        />
      )}

      {state.screen === 'memories' && (
        <MemoriesGalleryScreen
          unlockedMemoryIds={state.progress.unlockedMemories}
          reducedMotion={state.progress.preferences.reducedMotion}
          onSelectMemory={(memoryId) => dispatch({ type: 'OPEN_MEMORY_DETAIL', memoryId })}
          onClose={() => dispatch({ type: 'CLOSE_OVERLAY' })}
        />
      )}

      {state.screen === 'memory-detail' && state.activeMemoryId && (
        <MemoryDetailScreen
          memoryId={state.activeMemoryId}
          unlockedMemoryIds={state.progress.unlockedMemories}
          reducedMotion={state.progress.preferences.reducedMotion}
          onSelectMemory={(memoryId) => dispatch({ type: 'OPEN_MEMORY_DETAIL', memoryId })}
          onClose={() => dispatch({ type: 'CLOSE_OVERLAY' })}
        />
      )}

      {/* Birthday Finale & Personal Letter */}
      {state.screen === 'finale' && (
        <FinaleScreen
          reducedMotion={state.progress.preferences.reducedMotion}
          onOpenLetter={() => dispatch({ type: 'OPEN_LETTER' })}
          onBackToWorld={() => dispatch({ type: 'CLOSE_OVERLAY' })}
        />
      )}

      {state.screen === 'letter' && (
        <LetterScreen
          textScale={state.progress.preferences.textScale}
          reducedMotion={state.progress.preferences.reducedMotion}
          claimedVouchers={state.progress.claimedVouchers ?? []}
          birthdayWish={state.progress.birthdayWish ?? ''}
          onToggleVoucher={(voucherId) => dispatch({ type: 'TOGGLE_CLAIM_VOUCHER', voucherId })}
          onSaveWish={(wish) => dispatch({ type: 'SAVE_BIRTHDAY_WISH', wish })}
          onCycleTextScale={handleCycleTextScale}
          onCloseToWorld={() => dispatch({ type: 'CLOSE_OVERLAY' })}
          onReplayFinale={() => dispatch({ type: 'OPEN_FINALE' })}
        />
      )}

      {/* Pause & Settings */}
      {state.screen === 'paused' && (
        <PauseMenu
          hasProgress={state.progress.completedInteractions.length > 0}
          journalUnreadCount={journalUnreadCount}
          onResume={() => dispatch({ type: 'CLOSE_OVERLAY' })}
          onOpenMap={() => dispatch({ type: 'OPEN_MAP' })}
          onOpenJournal={() => dispatch({ type: 'OPEN_JOURNAL' })}
          onOpenMemories={() => dispatch({ type: 'OPEN_MEMORIES' })}
          onOpenSettings={() => dispatch({ type: 'OPEN_SETTINGS' })}
          onLockSession={() => {
            void (async () => {
              try {
                await fetch('/api/lock', { method: 'POST', credentials: 'same-origin' });
              } catch {
                // Continue clearing local caches even if offline
              }
              try {
                if ('serviceWorker' in navigator) {
                  const regs = await navigator.serviceWorker.getRegistrations();
                  await Promise.all(regs.map((r) => r.unregister()));
                }
                if ('caches' in window) {
                  const keys = await window.caches.keys();
                  await Promise.all(keys.map((k) => window.caches.delete(k)));
                }
              } catch {
                // Best-effort local cache cleanup
              }
              window.location.replace('/');
            })();
          }}
          onResetConfirm={handleResetProgress}
        />
      )}

      {state.screen === 'settings' && (
        <SettingsScreen
          reducedMotion={state.progress.preferences.reducedMotion}
          highContrast={state.progress.preferences.highContrast}
          textScale={state.progress.preferences.textScale}
          renderMode={state.progress.preferences.renderMode}
          citizenVisualStyle={state.progress.preferences.citizenVisualStyle}
          audioEnabled={state.progress.preferences.audioEnabled}
          webglSupported={state.webglSupported}
          storageAvailable={state.storageAvailable}
          onToggleReducedMotion={(enabled) => dispatch({ type: 'SET_REDUCED_MOTION', enabled })}
          onToggleHighContrast={(enabled) => dispatch({ type: 'SET_HIGH_CONTRAST', enabled })}
          onChangeTextScale={(scale) => dispatch({ type: 'SET_TEXT_SCALE', scale })}
          onChangeRenderMode={(mode) => dispatch({ type: 'SWITCH_RENDER_MODE', mode })}
          onChangeCitizenVisualStyle={(style) =>
            dispatch({ type: 'SET_CITIZEN_VISUAL_STYLE', style })
          }
          onToggleAudio={handleToggleAudio}
          onClose={() => dispatch({ type: 'CLOSE_OVERLAY' })}
        />
      )}

      {/* Recoverable Zone Load Failure (QA-W08) */}
      {state.screen === 'recoverable-error' && (
        <RecoverableErrorScreen
          zoneName={currentZone.navigationLabel}
          errorMessage={state.zoneLoadError ?? 'Gagal memuat aset zona.'}
          retriesUsed={state.zoneLoadRetries}
          onRetry={() => dispatch({ type: 'RETRY_ZONE_LOAD' })}
          onUse2D={() => dispatch({ type: 'SWITCH_RENDER_MODE', mode: '2d' })}
        />
      )}
    </div>
  );
}
