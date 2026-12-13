import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import { getDerivedZoneColliders, getWalkableElevation } from '../../content/zoneLayouts';
import { audioService } from '../../services/audio/audioService';
import {
  findEnteredPortal,
  findNearestHotspot,
  isOutOfSafeRange,
  NPC_COLLIDER_RADIUS,
  resolveFullKinematicPosition,
} from '../controller/collision';
import { getIntentVector, npcLivePositions, worldInput } from '../controller/inputStore';
import { GlbModel } from './GlbModel';

interface CharacterControllerProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  inputEnabled: boolean;
  reducedMotion: boolean;
  onNearbyChange: (interactionId: string | null) => void;
  onPortalEnter: (targetZoneId: ZoneId) => void;
  onStuckChange: (isStuck: boolean) => void;
}

const MOVE_SPEED = 6.4;
const STUCK_THRESHOLD_SECONDS = 2.2;
const DUST_POOL = 6;
const HEART_POOL = 3;

interface PuffSlot {
  x: number;
  y: number;
  z: number;
  age: number;
  life: number;
  active: boolean;
}

/**
 * Kinematic Character Controller + Player Nailong (.glb) + Third-Person Follow Camera:
 * - Unified collision against solid props, bridge rails, perimeter fence, and Nailong citizens.
 * - Smooth walkable elevation Y on arched stone bridges.
 * - Pooled footstep dust puffs, soft footstep audio, and Space/button joyful jump + floating hearts.
 */
export function CharacterController({
  zone,
  interactions,
  inputEnabled,
  reducedMotion,
  onNearbyChange,
  onPortalEnter,
  onStuckChange,
}: CharacterControllerProps) {
  const charRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const dustRefs = useRef<Array<THREE.Mesh | null>>([]);
  const heartRefs = useRef<Array<THREE.Mesh | null>>([]);
  const { camera } = useThree();

  const dustSlots = useRef<PuffSlot[]>(
    Array.from({ length: DUST_POOL }, () => ({ x: 0, y: -10, z: 0, age: 1, life: 0.48, active: false })),
  );
  const heartSlots = useRef<PuffSlot[]>(
    Array.from({ length: HEART_POOL }, () => ({ x: 0, y: -10, z: 0, age: 1, life: 1.15, active: false })),
  );
  const dustCursorRef = useRef(0);
  const dustCooldownRef = useRef(0);
  const cheerTimerRef = useRef(0);

  const staticCollisionConfig = useMemo(() => {
    const derived = getDerivedZoneColliders(zone.id);
    return {
      bounds: zone.playableBounds,
      playableRadius: derived.playableRadius,
      boxes: [...zone.colliders, ...derived.boxes],
      staticCircles: derived.circles,
    };
  }, [zone.id, zone.playableBounds, zone.colliders]);

  const initialGroundY = getWalkableElevation(zone.spawnPoint[0], zone.spawnPoint[2], zone.id);
  const posRef = useRef(new THREE.Vector3(zone.spawnPoint[0], initialGroundY, zone.spawnPoint[2]));
  const facingRef = useRef(Math.PI);
  const lastNearbyRef = useRef<string | null>(null);
  const stuckTimeRef = useRef(0);
  const wasStuckRef = useRef(false);
  const portalCooldownRef = useRef(1.4);
  const camTargetRef = useRef(new THREE.Vector3(zone.spawnPoint[0], initialGroundY + 1.25, zone.spawnPoint[2]));

  // Reset character, particles & camera cleanly on zone change
  useEffect(() => {
    const startY = getWalkableElevation(zone.spawnPoint[0], zone.spawnPoint[2], zone.id);
    posRef.current.set(zone.spawnPoint[0], startY, zone.spawnPoint[2]);
    facingRef.current = Math.PI;
    worldInput.cameraYaw = 0;
    worldInput.cameraPitch = 0.32;
    worldInput.playerX = zone.spawnPoint[0];
    worldInput.playerZ = zone.spawnPoint[2];
    worldInput.playerFacing = Math.PI;
    worldInput.cheerRequested = false;
    cheerTimerRef.current = 0;
    stuckTimeRef.current = 0;
    portalCooldownRef.current = 1.4;
    dustSlots.current.forEach((s) => {
      s.active = false;
    });
    heartSlots.current.forEach((s) => {
      s.active = false;
    });
    if (wasStuckRef.current) {
      wasStuckRef.current = false;
      onStuckChange(false);
    }
    if (lastNearbyRef.current !== null) {
      lastNearbyRef.current = null;
      onNearbyChange(null);
    }
    if (charRef.current) {
      charRef.current.position.copy(posRef.current);
      charRef.current.rotation.y = Math.PI;
    }
    camTargetRef.current.set(zone.spawnPoint[0], startY + 1.25, zone.spawnPoint[2]);
    camera.position.set(zone.spawnPoint[0], startY + 4.1, zone.spawnPoint[2] + 8.4);
    camera.lookAt(camTargetRef.current);
  }, [zone.id, zone.spawnPoint, camera, onNearbyChange, onStuckChange]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (portalCooldownRef.current > 0) {
      portalCooldownRef.current = Math.max(0, portalCooldownRef.current - dt);
    }

    if (worldInput.respawnRequested) {
      worldInput.respawnRequested = false;
      const sy = getWalkableElevation(zone.spawnPoint[0], zone.spawnPoint[2], zone.id);
      posRef.current.set(zone.spawnPoint[0], sy, zone.spawnPoint[2]);
      stuckTimeRef.current = 0;
      if (wasStuckRef.current) {
        wasStuckRef.current = false;
        onStuckChange(false);
      }
    }

    // Trigger joyful jump + floating pastel hearts on Space / HUD heart press
    if (worldInput.cheerRequested) {
      worldInput.cheerRequested = false;
      cheerTimerRef.current = 0.68;
      if (!reducedMotion) {
        heartSlots.current.forEach((slot, idx) => {
          const spreadAngle = (idx - 1) * 0.7;
          slot.x = posRef.current.x + Math.sin(spreadAngle) * 0.45;
          slot.y = posRef.current.y + 1.45 + idx * 0.12;
          slot.z = posRef.current.z + Math.cos(spreadAngle) * 0.25;
          slot.age = 0;
          slot.life = 1.05 + idx * 0.14;
          slot.active = true;
        });
      }
    }

    const intent = inputEnabled ? getIntentVector() : { x: 0, z: 0 };
    const intentMag = Math.hypot(intent.x, intent.z);
    let movedDist = 0;

    if (intentMag > 0.06) {
      const yaw = worldInput.cameraYaw;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);

      const moveX = intent.x * cosY + intent.z * sinY;
      const moveZ = -intent.x * sinY + intent.z * cosY;

      const prevX = posRef.current.x;
      const prevZ = posRef.current.z;

      const liveNpcCircles = interactions.map((item) => {
        const live = npcLivePositions.get(item.id);
        return {
          id: `NPC_COL_${item.id}`,
          x: live ? live.x : item.position[0],
          z: live ? live.z : item.position[2],
          radius: NPC_COLLIDER_RADIUS,
        };
      });

      const resolved = resolveFullKinematicPosition(
        {
          x: prevX + moveX * MOVE_SPEED * dt,
          z: prevZ + moveZ * MOVE_SPEED * dt,
        },
        {
          bounds: staticCollisionConfig.bounds,
          playableRadius: staticCollisionConfig.playableRadius,
          boxes: staticCollisionConfig.boxes,
          circles: [...staticCollisionConfig.staticCircles, ...liveNpcCircles],
        },
      );

      movedDist = Math.hypot(resolved.x - prevX, resolved.z - prevZ);
      const targetGroundY = getWalkableElevation(resolved.x, resolved.z, zone.id);
      const nextY = THREE.MathUtils.lerp(posRef.current.y, targetGroundY, Math.min(1, dt * 16));
      posRef.current.set(resolved.x, nextY, resolved.z);

      const targetAngle = Math.atan2(moveX, moveZ);
      let diff = targetAngle - facingRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facingRef.current += diff * Math.min(1, dt * 12);

      if (movedDist > 0.015) {
        audioService.playFootstep();
        if (!reducedMotion) {
          dustCooldownRef.current -= dt;
          if (dustCooldownRef.current <= 0) {
            dustCooldownRef.current = 0.16;
            const slot = dustSlots.current[dustCursorRef.current % DUST_POOL];
            dustCursorRef.current += 1;
            slot.x = prevX + (Math.random() - 0.5) * 0.24;
            slot.y = nextY + 0.1;
            slot.z = prevZ + (Math.random() - 0.5) * 0.24;
            slot.age = 0;
            slot.life = 0.45;
            slot.active = true;
          }
        }
      }

      if (movedDist < 0.012 * dt * 60 && intentMag > 0.5) {
        stuckTimeRef.current += dt;
        if (stuckTimeRef.current > STUCK_THRESHOLD_SECONDS && !wasStuckRef.current) {
          wasStuckRef.current = true;
          onStuckChange(true);
        }
      } else {
        stuckTimeRef.current = 0;
        if (wasStuckRef.current) {
          wasStuckRef.current = false;
          onStuckChange(false);
        }
      }
    } else {
      stuckTimeRef.current = 0;
      const targetGroundY = getWalkableElevation(posRef.current.x, posRef.current.z, zone.id);
      posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, targetGroundY, Math.min(1, dt * 14));
    }

    if (isOutOfSafeRange(posRef.current, zone.playableBounds)) {
      const sy = getWalkableElevation(zone.spawnPoint[0], zone.spawnPoint[2], zone.id);
      posRef.current.set(zone.spawnPoint[0], sy, zone.spawnPoint[2]);
    }

    worldInput.playerX = posRef.current.x;
    worldInput.playerZ = posRef.current.z;
    worldInput.playerFacing = facingRef.current;

    if (charRef.current) {
      charRef.current.position.copy(posRef.current);
      charRef.current.rotation.y = facingRef.current;
    }

    // Body bounce: joyful cheer jump takes priority over walk bounce
    if (bodyRef.current) {
      const t = state.clock.elapsedTime;
      if (cheerTimerRef.current > 0) {
        cheerTimerRef.current = Math.max(0, cheerTimerRef.current - dt);
        const p = 1 - cheerTimerRef.current / 0.68;
        const arc = Math.sin(p * Math.PI);
        bodyRef.current.position.y = reducedMotion ? 0 : arc * 0.72;
        bodyRef.current.rotation.y = reducedMotion ? 0 : p * Math.PI * 2;
        bodyRef.current.rotation.z = 0;
      } else {
        bodyRef.current.rotation.y = 0;
        if (!reducedMotion && intentMag > 0.08 && movedDist > 0.005) {
          bodyRef.current.position.y = Math.abs(Math.sin(t * 9.5)) * 0.14;
          bodyRef.current.rotation.z = Math.sin(t * 9.5) * 0.08;
        } else if (!reducedMotion) {
          bodyRef.current.position.y = Math.sin(t * 2.2) * 0.025;
          bodyRef.current.rotation.z = 0;
        } else {
          bodyRef.current.position.y = 0;
          bodyRef.current.rotation.z = 0;
        }
      }
    }

    // Animate pooled footstep dust puffs
    dustSlots.current.forEach((slot, i) => {
      const mesh = dustRefs.current[i];
      if (!mesh) return;
      if (!slot.active) {
        mesh.visible = false;
        return;
      }
      slot.age += dt;
      if (slot.age >= slot.life) {
        slot.active = false;
        mesh.visible = false;
        return;
      }
      const p = slot.age / slot.life;
      mesh.visible = true;
      mesh.position.set(slot.x, slot.y + p * 0.25, slot.z);
      const s = 0.08 + p * 0.16;
      mesh.scale.setScalar(s);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.45;
    });

    // Animate pooled floating cheer hearts
    heartSlots.current.forEach((slot, i) => {
      const mesh = heartRefs.current[i];
      if (!mesh) return;
      if (!slot.active) {
        mesh.visible = false;
        return;
      }
      slot.age += dt;
      if (slot.age >= slot.life) {
        slot.active = false;
        mesh.visible = false;
        return;
      }
      const p = slot.age / slot.life;
      mesh.visible = true;
      mesh.position.set(slot.x + Math.sin(p * 5 + i) * 0.12, slot.y + p * 1.2, slot.z);
      const s = (1 - Math.abs(p - 0.3) * 0.6) * 0.22;
      mesh.scale.set(s, s * 1.15, s);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.9;
    });

    const liveInteractions = interactions.map((item) => {
      const live = npcLivePositions.get(item.id);
      return live
        ? { ...item, position: [live.x, item.position[1], live.z] as [number, number, number] }
        : item;
    });
    const nearest = findNearestHotspot(
      { x: posRef.current.x, z: posRef.current.z },
      liveInteractions,
    );
    const nearestId = nearest?.id ?? null;
    if (nearestId !== lastNearbyRef.current) {
      lastNearbyRef.current = nearestId;
      onNearbyChange(nearestId);
    }

    if (inputEnabled && portalCooldownRef.current <= 0) {
      const portal = findEnteredPortal({ x: posRef.current.x, z: posRef.current.z }, zone.portals);
      if (portal) {
        portalCooldownRef.current = 2.0;
        onPortalEnter(portal.targetZoneId);
      }
    }

    const camDist = 8.4;
    const pitch = Math.max(0.2, Math.min(0.88, worldInput.cameraPitch));
    const yaw = worldInput.cameraYaw;

    const desiredTarget = new THREE.Vector3(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);
    const desiredCamPos = new THREE.Vector3(
      posRef.current.x + Math.sin(yaw) * Math.cos(pitch) * camDist,
      posRef.current.y + 1.35 + Math.sin(pitch) * camDist,
      posRef.current.z + Math.cos(yaw) * Math.cos(pitch) * camDist,
    );

    const outerLimit = 21;
    desiredCamPos.x = Math.max(-outerLimit, Math.min(outerLimit, desiredCamPos.x));
    desiredCamPos.z = Math.max(-outerLimit, Math.min(outerLimit, desiredCamPos.z));
    desiredCamPos.y = Math.max(posRef.current.y + 2.1, desiredCamPos.y);

    const smoothFactor = reducedMotion ? 1 : Math.min(1, dt * 7.5);
    camTargetRef.current.lerp(desiredTarget, smoothFactor);
    camera.position.lerp(desiredCamPos, smoothFactor);
    camera.lookAt(camTargetRef.current);
  });

  return (
    <group>
      <group ref={charRef} name="PLAYER_NAILONG">
        <group ref={bodyRef}>
          <GlbModel path="/assets/3d/citizens/nailong-player.glb" targetHeight={1.35} />
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <circleGeometry args={[0.56, 20]} />
          <meshBasicMaterial color="#342A3D" transparent opacity={0.22} />
        </mesh>
      </group>

      {/* Pooled footstep dust puffs */}
      {Array.from({ length: DUST_POOL }).map((_, i) => (
        <mesh
          key={`dust-${i}`}
          ref={(el) => {
            dustRefs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#FFF6E8" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      ))}

      {/* Pooled joyful cheer hearts */}
      {Array.from({ length: HEART_POOL }).map((_, i) => (
        <mesh
          key={`heart-${i}`}
          ref={(el) => {
            heartRefs.current[i] = el;
          }}
          visible={false}
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshBasicMaterial
            color={i === 1 ? '#F4E5B2' : '#E8859A'}
            transparent
            opacity={0.85}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
