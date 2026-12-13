import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearProgress,
  createDefaultProgress,
  loadProgress,
  saveProgress,
} from './storage';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => Array.from(map.keys())[index] ?? null,
    removeItem: (key) => {
      map.delete(key);
    },
    setItem: (key, value) => {
      map.set(key, String(value));
    },
  };
}

describe('local persistence adapter (OD-09, QA-012, ADR-007)', () => {
  let memStorage: Storage;

  beforeEach(() => {
    memStorage = createMemoryStorage();
    clearProgress(memStorage);
  });

  it('persists non-sensitive progress and always restores audioEnabled=false on reload', () => {
    const p = createDefaultProgress(false, true);
    p.completedInteractions = ['hs-hub-signpost'];
    p.preferences.audioEnabled = true;
    p.preferences.highContrast = true;

    expect(saveProgress(p, memStorage)).toBe(true);

    const loaded = loadProgress(false, true, memStorage);
    expect(loaded.storageAvailable).toBe(true);
    expect(loaded.progress.completedInteractions).toEqual(['hs-hub-signpost']);
    expect(loaded.progress.preferences.highContrast).toBe(true);
    expect(loaded.progress.preferences.audioEnabled).toBe(false);
  });

  it('recovers cleanly from corrupted localStorage without throwing', () => {
    memStorage.setItem('nww_progress_v1', '{bad-json');
    const loaded = loadProgress(true, false, memStorage);
    expect(loaded.storageAvailable).toBe(false);
    expect(loaded.progress.preferences.reducedMotion).toBe(true);
    expect(loaded.progress.preferences.renderMode).toBe('2d');
  });

  it('falls back to session-only mode when storage throws SecurityError (QA-012)', () => {
    const deniedStorage: Storage = {
      ...createMemoryStorage(),
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const loaded = loadProgress(false, true, deniedStorage);
    expect(loaded.storageAvailable).toBe(false);
    expect(saveProgress(loaded.progress, deniedStorage)).toBe(false);
  });

  it('sanitizes tampered localStorage payloads (invalid zone IDs, unsafe IDs, control chars)', () => {
    memStorage.setItem(
      'nww_progress_v1',
      JSON.stringify({
        schemaVersion: 1,
        visitedZones: ['z0-pelataran', '<script>alert(1)</script>', 'z2-danau-awan', 'z2-danau-awan'],
        completedInteractions: ['hs-hub-signpost', '../etc/passwd', 'a'.repeat(120)],
        claimedVouchers: ['voucher-meal', 'bad voucher with spaces'],
        birthdayWish: 'Halo\u0000\u0007Sayang\nSelamat ulang tahun',
        lastZoneId: '../../evil',
        lastScreen: 'javascript:alert(1)',
      }),
    );
    const loaded = loadProgress(false, true, memStorage);
    expect(loaded.progress.visitedZones).toEqual(['z0-pelataran', 'z2-danau-awan']);
    expect(loaded.progress.completedInteractions).toEqual(['hs-hub-signpost']);
    expect(loaded.progress.claimedVouchers).toEqual(['voucher-meal']);
    expect(loaded.progress.birthdayWish).toBe('HaloSayang\nSelamat ulang tahun');
    expect(loaded.progress.lastZoneId).toBeUndefined();
    expect(loaded.progress.lastScreen).toBeUndefined();
  });
});
