import { describe, expect, it } from 'vitest';
import type { InteractionManifestItem, ZoneCollider } from '../../content/types';
import {
  CHARACTER_RADIUS,
  findNearestHotspot,
  isOutOfSafeRange,
  resolveKinematicPosition,
} from './collision';

const BOUNDS: [number, number, number, number] = [-16, 16, -16, 16];
const COLLIDERS: ZoneCollider[] = [
  { id: 'COL_BOX', label: 'Box', minX: -2, maxX: 2, minZ: -2, maxZ: 2 },
];

describe('kinematic collision & hotspot proximity (ADR-011, QA-W03, QA-W06)', () => {
  it('clamps movement strictly inside playable world bounds', () => {
    const res = resolveKinematicPosition({ x: 99, z: -99 }, BOUNDS, COLLIDERS);
    expect(res.x).toBeCloseTo(16 - CHARACTER_RADIUS, 4);
    expect(res.z).toBeCloseTo(-16 + CHARACTER_RADIUS, 4);
  });

  it('prevents penetration into AABB collider while allowing lateral sliding', () => {
    const res = resolveKinematicPosition({ x: 2.2, z: 0.4 }, BOUNDS, COLLIDERS);
    expect(res.x).toBeGreaterThanOrEqual(2 + CHARACTER_RADIUS - 0.001);
    expect(res.z).toBeCloseTo(0.4, 3);
  });

  it('detects out-of-safe-range fall for respawn (SRS-FR-020)', () => {
    expect(isOutOfSafeRange({ x: 0, y: -5, z: 0 }, BOUNDS)).toBe(true);
    expect(isOutOfSafeRange({ x: 0, y: 0, z: 5 }, BOUNDS)).toBe(false);
  });

  it('returns only the single closest hotspot when trigger radii overlap (SRS-FR-022)', () => {
    const hotspots: InteractionManifestItem[] = [
      {
        id: 'hs-a',
        zoneId: 'z0-pelataran',
        status: 'draft',
        accessibleLabel: 'A',
        title: 'A',
        summary: 'A',
        action: 'open-dialog',
        position: [0, 0, 0],
        triggerRadius: 3,
      },
      {
        id: 'hs-b',
        zoneId: 'z0-pelataran',
        status: 'draft',
        accessibleLabel: 'B',
        title: 'B',
        summary: 'B',
        action: 'open-dialog',
        position: [1, 0, 0],
        triggerRadius: 3,
      },
    ];
    const picked = findNearestHotspot({ x: 0.9, z: 0 }, hotspots);
    expect(picked?.id).toBe('hs-b');
  });
});
