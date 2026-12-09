import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import { getDerivedZoneColliders, getWalkableElevation } from '../../content/zoneLayouts';
import {
  findEnteredPortal,
  findNearestHotspot,
  isOutOfSafeRange,
  NPC_COLLIDER_RADIUS,
  resolveFullKinematicPosition,
} from '../controller/collision';
import { getIntentVector, worldInput } from '../controller/inputStore';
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

/**
 * Kinematic Character Controller + Player Nailong (.glb) + Third-Person Follow Camera.
 * - Full unified collision against EVERY solid prop, bridge balustrade, circular fence,
 *   AND every Nailong citizen NPC (zero clipping!).
 * - Smooth walkable elevation Y on arched stone bridges (getWalkableElevation).
 * - Zero physics engine (ADR-011).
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
  const { camera } = useThree();

  // Derive ALL solid colliders (props + bridge rails + citizen NPC bodies + circular perimeter)
  const collisionConfig = useMemo(() => {
    const derived = getDerivedZoneColliders(zone.id);
    const npcCircles = interactions.map((item) => ({
      id: `NPC_COL_${item.id}`,
      x: item.position[0],
      z: item.position[2],
      radius: NPC_COLLIDER_RADIUS,
    }));
    return {
      bounds: zone.playableBounds,
      playableRadius: derived.playableRadius,
      boxes: [...zone.colliders, ...derived.boxes],
      circles: [...derived.circles, ...npcCircles],
    };
  }, [zone.id, zone.playableBounds, zone.colliders, interactions]);

  const initialGroundY = getWalkableElevation(zone.spawnPoint[0], zone.spawnPoint[2], zone.id);
  const posRef = useRef(new THREE.Vector3(zone.spawnPoint[0], initialGroundY, zone.spawnPoint[2]));
  const facingRef = useRef(Math.PI);
  const lastNearbyRef = useRef<string | null>(null);
  const stuckTimeRef = useRef(0);
  const wasStuckRef = useRef(false);
  const portalCooldownRef = useRef(1.4);
  const camTargetRef = useRef(new THREE.Vector3(zone.spawnPoint[0], initialGroundY + 1.25, zone.spawnPoint[2]));

  // Reset character & camera cleanly on zone change
  useEffect(() => {
    const startY = getWalkableElevation(zone.spawnPoint[0], zone.spawnPoint[2], zone.id);
    posRef.current.set(zone.spawnPoint[0], startY, zone.spawnPoint[2]);
    facingRef.current = Math.PI;
    worldInput.cameraYaw = 0;
    worldInput.cameraPitch = 0.32;
    worldInput.playerX = zone.spawnPoint[0];
    worldInput.playerZ = zone.spawnPoint[2];
    worldInput.playerFacing = Math.PI;
    stuckTimeRef.current = 0;
    portalCooldownRef.current = 1.4;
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

    const intent = inputEnabled ? getIntentVector() : { x: 0, z: 0 };
    const intentMag = Math.hypot(intent.x, intent.z);

    if (intentMag > 0.06) {
      const yaw = worldInput.cameraYaw;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);

      const moveX = intent.x * cosY + intent.z * sinY;
      const moveZ = -intent.x * sinY + intent.z * cosY;

      const prevX = posRef.current.x;
      const prevZ = posRef.current.z;

      const resolved = resolveFullKinematicPosition(
        {
          x: prevX + moveX * MOVE_SPEED * dt,
          z: prevZ + moveZ * MOVE_SPEED * dt,
        },
        collisionConfig,
      );

      const movedDist = Math.hypot(resolved.x - prevX, resolved.z - prevZ);
      const targetGroundY = getWalkableElevation(resolved.x, resolved.z, zone.id);
      const nextY = THREE.MathUtils.lerp(posRef.current.y, targetGroundY, Math.min(1, dt * 16));
      posRef.current.set(resolved.x, nextY, resolved.z);

      const targetAngle = Math.atan2(moveX, moveZ);
      let diff = targetAngle - facingRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facingRef.current += diff * Math.min(1, dt * 12);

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

    if (bodyRef.current) {
      const t = state.clock.elapsedTime;
      if (!reducedMotion && intentMag > 0.08) {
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

    const nearest = findNearestHotspot(
      { x: posRef.current.x, z: posRef.current.z },
      interactions,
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
    <group ref={charRef} name="PLAYER_NAILONG">
      <group ref={bodyRef}>
        <GlbModel path="/assets/3d/citizens/nailong-player.glb" targetHeight={1.35} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.56, 20]} />
        <meshBasicMaterial color="#342A3D" transparent opacity={0.25} />
      </mesh>
    </group>
  );
}
