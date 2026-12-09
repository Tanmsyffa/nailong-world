import { describe, expect, it } from 'vitest';
import { SPIKE_MANIFEST } from '../../content/spike-manifest';
import type { InteractionManifestItem, ZoneCollider } from '../../content/types';
import { getDerivedZoneColliders, getWalkableElevation } from '../../content/zoneLayouts';
import {
  CHARACTER_RADIUS,
  findNearestHotspot,
  isOutOfSafeRange,
  NPC_COLLIDER_RADIUS,
  resolveFullKinematicPosition,
  resolveKinematicPosition,
} from './collision';

const BOUNDS: [number, number, number, number] = [-16, 16, -16, 16];
const COLLIDERS: ZoneCollider[] = [
  { id: 'COL_BOX', label: 'Box', minX: -2, maxX: 2, minZ: -2, maxZ: 2 },
];

describe('kinematic collision, bridge elevation & hotspot proximity (ADR-011, QA-W03, QA-W06)', () => {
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

  it('prevents walking through circular props, NPC bodies, and circular perimeter fences', () => {
    const derived = getDerivedZoneColliders('z0-pelataran');
    // Gazebo at [8.8, -3.8], radius 2.85 -> trying to enter center must be pushed outside
    const pushed = resolveFullKinematicPosition(
      { x: 9.2, z: -3.8 },
      { bounds: BOUNDS, playableRadius: derived.playableRadius, boxes: derived.boxes, circles: derived.circles },
    );
    expect(Math.hypot(pushed.x - 8.8, pushed.z - -3.8)).toBeGreaterThanOrEqual(
      2.85 + CHARACTER_RADIUS - 0.01,
    );

    // Corner diagonal attempt must stay inside circular fence playableRadius
    const corner = resolveFullKinematicPosition(
      { x: 15.5, z: 15.5 },
      { bounds: BOUNDS, playableRadius: derived.playableRadius, boxes: derived.boxes, circles: derived.circles },
    );
    expect(Math.hypot(corner.x, corner.z)).toBeLessThanOrEqual(
      derived.playableRadius - CHARACTER_RADIUS + 0.01,
    );

    // NPC body collision stops player cleanly in front of citizen
    const npcStop = resolveFullKinematicPosition(
      { x: 0.2, z: 0 },
      {
        bounds: BOUNDS,
        boxes: [],
        circles: [{ id: 'npc', x: 0, z: 0, radius: NPC_COLLIDER_RADIUS }],
      },
    );
    expect(Math.hypot(npcStop.x, npcStop.z)).toBeGreaterThanOrEqual(
      CHARACTER_RADIUS + NPC_COLLIDER_RADIUS - 0.01,
    );
  });

  it('elevates player and NPCs cleanly on top of arched stone bridges (Danau Awan & Kastel Harapan)', () => {
    const z2BridgeCrest = getWalkableElevation(0, 1.5, 'z2-danau-awan');
    const z2NpcOnBridge = getWalkableElevation(1.6, 1.5, 'z2-danau-awan');
    const z2Shore = getWalkableElevation(8.6, 5.4, 'z2-danau-awan');
    expect(z2BridgeCrest).toBeGreaterThan(1.1);
    expect(z2NpcOnBridge).toBeGreaterThan(1.0);
    expect(z2Shore).toBe(0);

    const z4BridgeCrest = getWalkableElevation(0, 4.2, 'z4-kastel-harapan');
    expect(z4BridgeCrest).toBeGreaterThan(0.9);
  });

  it('ensures every zone has derived colliders and clean spawn points', () => {
    for (const z of SPIKE_MANIFEST.zones) {
      const d = getDerivedZoneColliders(z.id);
      expect(d.circles.length + d.boxes.length).toBeGreaterThan(0);
      const distFromOrigin = Math.hypot(z.spawnPoint[0], z.spawnPoint[2]);
      expect(distFromOrigin).toBeLessThan(d.playableRadius - CHARACTER_RADIUS);
    }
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
