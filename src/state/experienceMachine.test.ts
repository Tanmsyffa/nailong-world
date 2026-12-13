import { describe, expect, it } from 'vitest';
import { isZoneUnlocked } from '../content/spike-manifest';
import { createDefaultProgress } from '../services/persistence/storage';
import { createInitialExperienceState, experienceReducer } from './experienceMachine';

function makeState(webglSupported = true) {
  return createInitialExperienceState({
    webglSupported,
    storageAvailable: true,
    progress: createDefaultProgress(false, webglSupported),
  });
}

describe('experienceMachine (Fase 0-1 Spike)', () => {
  it('opens invitation with audio OFF by default (ADR-007) and guards duplicate start (QA-002)', () => {
    const s0 = makeState(true);
    expect(s0.screen).toBe('invitation');
    expect(s0.progress.preferences.audioEnabled).toBe(false);

    const s1 = experienceReducer(s0, { type: 'START_EXPERIENCE' });
    expect(s1.screen).toBe('intro');

    // Duplicate start from intro should be ignored
    const s2 = experienceReducer(s1, { type: 'START_EXPERIENCE' });
    expect(s2).toBe(s1);
  });

  it('keeps 5 exploration zones unlocked from start and locks only Puncak Rahasia (OD-25)', () => {
    const s0 = makeState(true);
    expect(isZoneUnlocked('z0-pelataran', [])).toBe(true);
    expect(isZoneUnlocked('z1-taman-bunga', [])).toBe(true);
    expect(isZoneUnlocked('z2-danau-awan', [])).toBe(true);
    expect(isZoneUnlocked('z3-hutan-lentera', [])).toBe(true);
    expect(isZoneUnlocked('z4-kastel-harapan', [])).toBe(true);
    expect(isZoneUnlocked('z5-puncak-rahasia', [])).toBe(false);

    const blocked = experienceReducer(s0, {
      type: 'TRAVEL_TO_ZONE',
      zoneId: 'z5-puncak-rahasia',
    });
    expect(blocked.currentZoneId).toBe('z0-pelataran');
    expect(blocked.toastMessage).toContain('Puncak Rahasia');
  });

  it('bounds zone load retries to 1 then routes safely to 2D fallback (QA-W08)', () => {
    let s = makeState(true);
    s = experienceReducer(s, { type: 'COMPLETE_ONBOARDING' });
    expect(s.screen).toBe('loading-zone');

    s = experienceReducer(s, { type: 'ZONE_LOAD_FAILED', error: 'Simulated network error' });
    expect(s.screen).toBe('recoverable-error');

    // First retry is allowed
    s = experienceReducer(s, { type: 'RETRY_ZONE_LOAD' });
    expect(s.screen).toBe('loading-zone');
    expect(s.zoneLoadRetries).toBe(1);

    // Second failure -> retry switches directly to 2D fallback (no infinite loop)
    s = experienceReducer(s, { type: 'ZONE_LOAD_FAILED', error: 'Simulated network error 2' });
    s = experienceReducer(s, { type: 'RETRY_ZONE_LOAD' });
    expect(s.screen).toBe('fallback-2d');
    expect(s.progress.preferences.renderMode).toBe('2d');
  });

  it('preserves zone, journal, and unlocked memories when switching 3D -> 2D (QA-W10)', () => {
    let s = makeState(true);
    s = experienceReducer(s, { type: 'COMPLETE_ONBOARDING' });
    s = experienceReducer(s, { type: 'ZONE_LOAD_SUCCESS', showCinematic: false });
    s = experienceReducer(s, { type: 'COMPLETE_INTERACTION', interactionId: 'hs-hub-signpost' });
    s = experienceReducer(s, { type: 'CLOSE_OVERLAY' });
    s = experienceReducer(s, { type: 'TRAVEL_TO_ZONE', zoneId: 'z1-taman-bunga' });
    s = experienceReducer(s, { type: 'ZONE_LOAD_SUCCESS', showCinematic: false });
    expect(s.screen).toBe('exploring');
    expect(s.currentZoneId).toBe('z1-taman-bunga');

    const switched = experienceReducer(s, { type: 'SWITCH_RENDER_MODE', mode: '2d' });
    expect(switched.screen).toBe('fallback-2d');
    expect(switched.currentZoneId).toBe('z1-taman-bunga');
    expect(switched.progress.completedInteractions).toContain('hs-hub-signpost');
    expect(switched.progress.unlockedMemories).toContain('mem-slot-01');
  });

  it('completes full journey in 2D-only mode without WebGL up to Finale & Letter and returns to explore (QA-W11, OD-16/27)', () => {
    let s = makeState(false); // WebGL disabled
    s = experienceReducer(s, { type: 'START_EXPERIENCE' });
    s = experienceReducer(s, { type: 'OPEN_ONBOARDING' });
    expect(s.screen).toBe('fallback-2d');

    s = experienceReducer(s, { type: 'COMPLETE_INTERACTION', interactionId: 'hs-hub-signpost' });
    s = experienceReducer(s, { type: 'CLOSE_OVERLAY' });
    s = experienceReducer(s, { type: 'TRAVEL_TO_ZONE', zoneId: 'z1-taman-bunga' });
    s = experienceReducer(s, { type: 'COMPLETE_INTERACTION', interactionId: 'hs-z1-memory-bench' });
    s = experienceReducer(s, { type: 'CLOSE_OVERLAY' });

    // Puncak Rahasia should now be unlocked
    expect(isZoneUnlocked('z5-puncak-rahasia', s.progress.completedInteractions)).toBe(true);
    s = experienceReducer(s, { type: 'TRAVEL_TO_ZONE', zoneId: 'z5-puncak-rahasia' });
    s = experienceReducer(s, { type: 'OPEN_INTERACTION', interactionId: 'hs-z5-finale-gate' });
    expect(s.screen).toBe('finale');

    s = experienceReducer(s, { type: 'OPEN_LETTER' });
    expect(s.screen).toBe('letter');

    // OD-16/27: closing letter returns to world exploration
    s = experienceReducer(s, { type: 'CLOSE_OVERLAY' });
    expect(s.screen).toBe('fallback-2d');
  });

  it('preserves session progress on WebGL context lost (QA-W12)', () => {
    let s = makeState(true);
    s = experienceReducer(s, { type: 'COMPLETE_INTERACTION', interactionId: 'hs-hub-signpost' });
    const lost = experienceReducer(s, { type: 'WEBGL_CONTEXT_LOST' });
    expect(lost.contextLost).toBe(true);
    expect(lost.progress.completedInteractions).toContain('hs-hub-signpost');
  });

  it('resumes directly at last zone & screen on page refresh instead of restarting at invitation', () => {
    let s = makeState(true);
    s = experienceReducer(s, { type: 'COMPLETE_ONBOARDING' });
    s = experienceReducer(s, { type: 'TRAVEL_TO_ZONE', zoneId: 'z2-danau-awan' });

    const reloaded = createInitialExperienceState({
      webglSupported: true,
      storageAvailable: true,
      progress: s.progress,
    });
    expect(reloaded.screen).toBe('exploring');
    expect(reloaded.currentZoneId).toBe('z2-danau-awan');

    // Reloading while on Letter after unlocking Puncak Rahasia restores Letter directly
    let s2 = experienceReducer(s, { type: 'COMPLETE_INTERACTION', interactionId: 'hs-hub-signpost' });
    s2 = experienceReducer(s2, { type: 'COMPLETE_INTERACTION', interactionId: 'hs-z1-memory-bench' });
    s2 = experienceReducer(s2, { type: 'TRAVEL_TO_ZONE', zoneId: 'z5-puncak-rahasia' });
    s2 = experienceReducer(s2, { type: 'OPEN_LETTER' });

    const reloadedLetter = createInitialExperienceState({
      webglSupported: true,
      storageAvailable: true,
      progress: s2.progress,
    });
    expect(reloadedLetter.screen).toBe('letter');
    expect(reloadedLetter.currentZoneId).toBe('z5-puncak-rahasia');
  });

  it('toggles claimed promise vouchers and saves birthday wish in persisted progress', () => {
    let s = makeState(true);
    s = experienceReducer(s, { type: 'TOGGLE_CLAIM_VOUCHER', voucherId: 'voucher-meal' });
    expect(s.progress.claimedVouchers).toEqual(['voucher-meal']);

    s = experienceReducer(s, { type: 'TOGGLE_CLAIM_VOUCHER', voucherId: 'voucher-evening' });
    expect(s.progress.claimedVouchers).toEqual(['voucher-meal', 'voucher-evening']);

    s = experienceReducer(s, { type: 'TOGGLE_CLAIM_VOUCHER', voucherId: 'voucher-meal' });
    expect(s.progress.claimedVouchers).toEqual(['voucher-evening']);

    s = experienceReducer(s, { type: 'SAVE_BIRTHDAY_WISH', wish: '  Semoga selalu sehat dan tenang  ' });
    expect(s.progress.birthdayWish).toBe('Semoga selalu sehat dan tenang');
    expect(s.toastMessage).toBeTruthy();
  });
});
