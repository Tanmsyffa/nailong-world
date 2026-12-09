import type { InteractionManifestItem, ZoneCollider, ZonePortal } from '../../content/types';
import type { BoxCollider, CircleCollider } from '../../content/zoneLayouts';

export interface Vec2 {
  x: number;
  z: number;
}

export const CHARACTER_RADIUS = 0.56;
export const NPC_COLLIDER_RADIUS = 0.58;

export interface FullCollisionConfig {
  bounds: [number, number, number, number];
  playableRadius?: number;
  boxes: readonly (ZoneCollider | BoxCollider)[];
  circles?: readonly CircleCollider[];
  radius?: number;
}

/**
 * Resolves 2D kinematic movement against:
 * 1. Axis-aligned box colliders (castle, bridge balustrades, etc.)
 * 2. Circle colliders (trees, lanterns, gazebos, AND every Nailong citizen NPC!)
 * 3. Circular perimeter fence boundary + outer rectangular safety bounds
 * Zero physics engine (ADR-011, SRS-FR-020).
 */
export function resolveFullKinematicPosition(
  proposed: Vec2,
  config: FullCollisionConfig,
): Vec2 {
  const radius = config.radius ?? CHARACTER_RADIUS;
  const [minX, maxX, minZ, maxZ] = config.bounds;
  const circles = config.circles ?? [];
  const boxes = config.boxes;

  let x = Math.min(maxX - radius, Math.max(minX + radius, proposed.x));
  let z = Math.min(maxZ - radius, Math.max(minZ + radius, proposed.z));

  // Three relaxation passes cleanly handle corners, twin rails, and adjacent NPCs
  for (let pass = 0; pass < 3; pass++) {
    // 1. Circle vs AABB (sliding collision)
    for (const col of boxes) {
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

    // 2. Circle vs Circle (trees, lantern posts, gazebos, Nailong citizens)
    for (const c of circles) {
      const minDist = radius + c.radius;
      const dx = x - c.x;
      const dz = z - c.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = minDist - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          z += minDist;
        }
      }
    }

    // 3. Circular fence perimeter clamp (prevents walking through circular wooden fence at corners)
    if (config.playableRadius !== undefined) {
      const maxR = Math.max(1, config.playableRadius - radius);
      const rSq = x * x + z * z;
      if (rSq > maxR * maxR) {
        const r = Math.sqrt(rSq);
        x = (x / r) * maxR;
        z = (z / r) * maxR;
      }
    }

    x = Math.min(maxX - radius, Math.max(minX + radius, x));
    z = Math.min(maxZ - radius, Math.max(minZ + radius, z));
  }

  return { x, z };
}

/** Backwards-compatible wrapper for existing callers/tests */
export function resolveKinematicPosition(
  proposed: Vec2,
  bounds: [number, number, number, number],
  colliders: readonly ZoneCollider[],
  radius = CHARACTER_RADIUS,
): Vec2 {
  return resolveFullKinematicPosition(proposed, {
    bounds,
    boxes: colliders,
    radius,
  });
}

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
