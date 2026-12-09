import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import {
  findEnteredPortal,
  findNearestHotspot,
  isOutOfSafeRange,
  resolveKinematicPosition,
} from '../controller/collision';
import { getIntentVector, worldInput } from '../controller/inputStore';

interface CharacterControllerProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  inputEnabled: boolean;
  reducedMotion: boolean;
  onNearbyChange: (interactionId: string | null) => void;
  onPortalEnter: (targetZoneId: ZoneId) => void;
  onStuckChange: (isStuck: boolean) => void;
}

const MOVE_SPEED = 6.2; // m/s (spike tuning baseline)
const STUCK_THRESHOLD_SECONDS = 2.2;

/**
 * Kinematic Character Controller + Technical Stand-in + Third-Person Follow Camera.
 * - ZERO physics engine (ADR-011).
 * - Technical stand-in geometry ONLY — clearly NOT a licensed Nailong asset (OD-24).
 * - Supports virtual joystick + WASD/arrows (OD-22; no tap-to-move).
 * - Anti-stuck & automatic safe respawn (SRS-FR-020).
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

  const posRef = useRef(new THREE.Vector3(...zone.spawnPoint));
  const facingRef = useRef(0);
  const lastNearbyRef = useRef<string | null>(null);
  const stuckTimeRef = useRef(0);
  const wasStuckRef = useRef(false);
  const portalCooldownRef = useRef(1.2);
  const camTargetRef = useRef(new THREE.Vector3(...zone.spawnPoint));

  // Reset character cleanly on zone change
  useEffect(() => {
    posRef.current.set(...zone.spawnPoint);
    worldInput.playerX = zone.spawnPoint[0];
    worldInput.playerZ = zone.spawnPoint[2];
    worldInput.playerFacing = 0;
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
    }
    camTargetRef.current.set(zone.spawnPoint[0], 1.2, zone.spawnPoint[2]);
  }, [zone.id, zone.spawnPoint, onNearbyChange, onStuckChange]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05); // clamp delta for stability on tab resume

    if (portalCooldownRef.current > 0) {
      portalCooldownRef.current = Math.max(0, portalCooldownRef.current - dt);
    }

    // Handle explicit anti-stuck respawn request
    if (worldInput.respawnRequested) {
      worldInput.respawnRequested = false;
      posRef.current.set(...zone.spawnPoint);
      stuckTimeRef.current = 0;
      if (wasStuckRef.current) {
        wasStuckRef.current = false;
        onStuckChange(false);
      }
    }

    // Integrate kinematic movement only when exploring (input disabled during overlays/pause)
    const intent = inputEnabled ? getIntentVector() : { x: 0, z: 0 };
    const intentMag = Math.hypot(intent.x, intent.z);

    if (intentMag > 0.06) {
      const yaw = worldInput.cameraYaw;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);

      // Transform screen-relative input into world XZ based on camera yaw
      const moveX = intent.x * cosY + intent.z * sinY;
      const moveZ = -intent.x * sinY + intent.z * cosY;

      const prevX = posRef.current.x;
      const prevZ = posRef.current.z;

      const resolved = resolveKinematicPosition(
        {
          x: prevX + moveX * MOVE_SPEED * dt,
          z: prevZ + moveZ * MOVE_SPEED * dt,
        },
        zone.playableBounds,
        zone.colliders,
      );

      const movedDist = Math.hypot(resolved.x - prevX, resolved.z - prevZ);
      posRef.current.set(resolved.x, 0, resolved.z);

      // Smooth facing rotation
      const targetAngle = Math.atan2(moveX, moveZ);
      let diff = targetAngle - facingRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facingRef.current += diff * Math.min(1, dt * 12);

      // Anti-stuck detection (SRS-FR-020)
      if (movedDist < 0.015 * dt * 60 && intentMag > 0.45) {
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
    }

    // Safety respawn if somehow outside valid bounds
    if (isOutOfSafeRange(posRef.current, zone.playableBounds)) {
      posRef.current.set(...zone.spawnPoint);
    }

    // Publish lightweight logical coords for minimap
    worldInput.playerX = posRef.current.x;
    worldInput.playerZ = posRef.current.z;
    worldInput.playerFacing = facingRef.current;

    // Update character transform via ref
    if (charRef.current) {
      charRef.current.position.copy(posRef.current);
      charRef.current.rotation.y = facingRef.current;
    }

    // Gentle walk bob (disabled under reduced-motion)
    if (bodyRef.current) {
      if (!reducedMotion && intentMag > 0.08) {
        bodyRef.current.position.y = Math.abs(Math.sin(state.clock.elapsedTime * 9)) * 0.14;
      } else {
        bodyRef.current.position.y = 0;
      }
    }

    // Hotspot proximity check (cheap squared distance, no raycast)
    const nearest = findNearestHotspot(
      { x: posRef.current.x, z: posRef.current.z },
      interactions,
    );
    const nearestId = nearest?.id ?? null;
    if (nearestId !== lastNearbyRef.current) {
      lastNearbyRef.current = nearestId;
      onNearbyChange(nearestId);
    }

    // Portal entry check for walking seamlessly between Z0 <-> Z1
    if (inputEnabled && portalCooldownRef.current <= 0) {
      const portal = findEnteredPortal({ x: posRef.current.x, z: posRef.current.z }, zone.portals);
      if (portal) {
        portalCooldownRef.current = 2.0;
        onPortalEnter(portal.targetZoneId);
      }
    }

    // Third-person follow camera (OD-23, SRS-FR-019)
    const camDist = 8.4;
    const pitch = Math.max(0.22, Math.min(0.95, worldInput.cameraPitch));
    const yaw = worldInput.cameraYaw;

    const desiredTarget = new THREE.Vector3(posRef.current.x, 1.35, posRef.current.z);
    const desiredCamPos = new THREE.Vector3(
      posRef.current.x + Math.sin(yaw) * Math.cos(pitch) * camDist,
      1.35 + Math.sin(pitch) * camDist,
      posRef.current.z + Math.cos(yaw) * Math.cos(pitch) * camDist,
    );

    // Clamp camera softly inside outer ring to avoid clipping geometry
    const outerLimit = 18.5;
    desiredCamPos.x = Math.max(-outerLimit, Math.min(outerLimit, desiredCamPos.x));
    desiredCamPos.z = Math.max(-outerLimit, Math.min(outerLimit, desiredCamPos.z));
    desiredCamPos.y = Math.max(2.2, desiredCamPos.y);

    const smoothFactor = reducedMotion ? 1 : Math.min(1, dt * 7.5);
    camTargetRef.current.lerp(desiredTarget, smoothFactor);
    camera.position.lerp(desiredCamPos, smoothFactor);
    camera.lookAt(camTargetRef.current);
  });

  return (
    <group ref={charRef} name="CHARACTER_STANDIN">
      {/* Technical stand-in marker (clearly neutral placeholder geometry, NOT a Nailong asset) */}
      <group ref={bodyRef}>
        <mesh position={[0, 0.72, 0]}>
          <capsuleGeometry args={[0.38, 0.52, 8, 16]} />
          <meshStandardMaterial color="#F4E5B2" roughness={0.6} />
        </mesh>
        {/* Soft nose/direction marker so player immediately sees facing direction */}
        <mesh position={[0, 0.95, 0.36]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial color="#9A4A66" roughness={0.5} />
        </mesh>
      </group>
      {/* Ground contact shadow disc (cheap — avoids expensive realtime shadow maps on mobile) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.52, 20]} />
        <meshBasicMaterial color="#342A3D" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}
