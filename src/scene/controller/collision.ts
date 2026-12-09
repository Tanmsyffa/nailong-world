import type { InteractionManifestItem, ZoneCollider, ZonePortal } from '../../content/types';

export interface Vec2 {
  x: number;
  z: number;
}

export const CHARACTER_RADIUS = 0.55;

/**
 * Resolves 2D circle-vs-AABB collision with smooth sliding and playable world bounds.
 * Kinematic only — zero physics engine (ADR-011, SRS-FR-020).
 */
export function resolveKinematicPosition(
  proposed: Vec2,
  bounds: [number, number, number, number],
  colliders: readonly ZoneCollider[],
  radius = CHARACTER_RADIUS,
): Vec2 {
  const [minX, maxX, minZ, maxZ] = bounds;
  let x = Math.min(maxX - radius, Math.max(minX + radius, proposed.x));
  let z = Math.min(maxZ - radius, Math.max(minZ + radius, proposed.z));

  // Two relaxation passes handle corners cleanly without trapping the player
  for (let pass = 0; pass < 2; pass++) {
    for (const col of colliders) {
      const closestX = Math.max(col.minX, Math.min(x, col.maxX));
      const closestZ = Math.max(col.minZ, Math.min(z, col.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          // Center inside AABB: push out along nearest edge
          const left = Math.abs(x - col.minX);
          const right = Math.abs(col.maxX - x);
          const top = Math.abs(z - col.minZ);
          const bottom = Math.abs(col.maxZ - z);
          const m = Math.min(left, right, top, bottom);
          if (m === left) x = col.minX - radius;
          else if (m === right) x = col.maxX + radius;
          else if (m === top) z = col.minZ - radius;
          else z = col.maxZ + radius;
        }
      }
    }
    x = Math.min(maxX - radius, Math.max(minX + radius, x));
    z = Math.min(maxZ - radius, Math.max(minZ + radius, z));
  }

  return { x, z };
}

/**
 * Cheap squared-distance proximity check (no per-frame raycast, docs/05 §13).
 * Returns the single closest hotspot within radius to prevent ambiguous double activation (SRS-FR-022).
 */
export function findNearestHotspot(
  pos: Vec2,
  interactions: readonly InteractionManifestItem[],
): InteractionManifestItem | null {
  let best: InteractionManifestItem | null = null;
  let bestDistSq = Infinity;

  for (const item of interactions) {
    const dx = pos.x - item.position[0];
    const dz = pos.z - item.position[2];
    const dSq = dx * dx + dz * dz;
    const rSq = item.triggerRadius * item.triggerRadius;
    if (dSq <= rSq && dSq < bestDistSq) {
      bestDistSq = dSq;
      best = item;
    }
  }

  return best;
}

export function findEnteredPortal(
  pos: Vec2,
  portals: readonly ZonePortal[],
): ZonePortal | null {
  for (const portal of portals) {
    const dx = pos.x - portal.position[0];
    const dz = pos.z - portal.position[2];
    if (dx * dx + dz * dz <= portal.radius * portal.radius) {
      return portal;
    }
  }
  return null;
}

export function isOutOfSafeRange(
  pos: { x: number; y: number; z: number },
  bounds: [number, number, number, number],
): boolean {
  const [minX, maxX, minZ, maxZ] = bounds;
  return (
    pos.y < -3 ||
    pos.x < minX - 4 ||
    pos.x > maxX + 4 ||
    pos.z < minZ - 4 ||
    pos.z > maxZ + 4
  );
}
