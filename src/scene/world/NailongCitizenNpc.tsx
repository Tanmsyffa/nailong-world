import { useEffect, useMemo, useRef, useState } from 'react';
import { Billboard, Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CITIZEN_BEHAVIORS } from '../../content/citizenBehaviors';
import type { InteractionManifestItem } from '../../content/types';
import { getDerivedZoneColliders, getWalkableElevation } from '../../content/zoneLayouts';
import type { CitizenVisualStyle } from '../../services/persistence/storage';
import { resolveFullKinematicPosition } from '../controller/collision';
import { npcLivePositions, worldInput } from '../controller/inputStore';
import { GlbModel } from './GlbModel';
import { loadKeyedSpriteTexture } from './hdSpriteTexture';

interface NailongCitizenNpcProps {
  interaction: InteractionManifestItem;
  index: number;
  isDone: boolean;
  isNear: boolean;
  reducedMotion: boolean;
  visualStyle: CitizenVisualStyle;
  banterText?: string | null;
  chatPeerId?: string | null;
  fallbackPeerPos?: [number, number] | null;
  onSelect: (id: string) => void;
}

const ROAM_SPEED = 1.4;
const GREET_SPEED = 2.05;

/**
 * Living Interactive Nailong Citizen NPC:
 * - Supports 3 natural village behaviors: 'roam' (patrolling waypoints), 'greet' (trotting to welcome player),
 *   and 'idle' (relaxed sway & peer-to-peer chatting).
 * - Syncs its live XZ coordinate to npcLivePositions so player collision, hotspot trigger, and minimap stay exact.
 */
export function NailongCitizenNpc({
  interaction,
  index,
  isDone,
  isNear,
  reducedMotion,
  visualStyle,
  banterText = null,
  chatPeerId = null,
  fallbackPeerPos = null,
  onSelect,
}: NailongCitizenNpcProps) {
  const rootRef = useRef<THREE.Group>(null);
  const modelWrapRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const yawRef = useRef((index * 1.1) % (Math.PI * 2));

  const homeX = interaction.position[0];
  const homeZ = interaction.position[2];
  const posRef = useRef({
    x: homeX,
    y: getWalkableElevation(homeX, homeZ, interaction.zoneId),
    z: homeZ,
  });

  const behavior = CITIZEN_BEHAVIORS[interaction.id] ?? { mode: 'idle' };
  const wpIndexRef = useRef(0);
  const pauseTimerRef = useRef(0.8 + (index % 3) * 0.7);
  const [isGreetingWalk, setIsGreetingWalk] = useState(false);
  const greetingActiveRef = useRef(false);
  const [spriteTex, setSpriteTex] = useState<THREE.CanvasTexture | null>(null);

  const zoneColliders = useMemo(() => getDerivedZoneColliders(interaction.zoneId), [interaction.zoneId]);
  const modelPath = interaction.citizenModelPath ?? '/assets/3d/citizens/nailong-ceria.glb';
  const portraitPath = interaction.citizenPortraitPath;
  const beaconColor = isDone ? '#6F9F73' : isNear ? '#9A4A66' : '#E8A8B8';

  // Register & clean up live NPC coordinate
  useEffect(() => {
    const startY = getWalkableElevation(homeX, homeZ, interaction.zoneId);
    posRef.current = { x: homeX, y: startY, z: homeZ };
    npcLivePositions.set(interaction.id, { x: homeX, z: homeZ });
    return () => {
      npcLivePositions.delete(interaction.id);
    };
  }, [interaction.id, interaction.zoneId, homeX, homeZ]);

  useEffect(() => {
    let active = true;
    if (visualStyle === '3d-glb' || !portraitPath) {
      setSpriteTex(null);
      return;
    }
    loadKeyedSpriteTexture(portraitPath)
      .then((tex) => {
        if (active) setSpriteTex(tex);
      })
      .catch(() => {
        if (active) setSpriteTex(null);
      });
    return () => {
      active = false;
    };
  }, [portraitPath, visualStyle]);

  const activeBubbleText = !isNear
    ? isGreetingWalk && behavior.greetLine
      ? behavior.greetLine
      : banterText
    : null;
  const isSpeaking = Boolean(activeBubbleText);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const cur = posRef.current;

    const dxP = worldInput.playerX - cur.x;
    const dzP = worldInput.playerZ - cur.z;
    const distToPlayer = Math.hypot(dxP, dzP);

    let moving = false;
    let targetYaw: number | null = null;

    if (!reducedMotion) {
      if (behavior.mode === 'greet') {
        const homeDistFromPlayer = Math.hypot(worldInput.playerX - homeX, worldInput.playerZ - homeZ);
        const shouldApproach = homeDistFromPlayer < 7.2 && distToPlayer > 2.25;
        const shouldReturn = homeDistFromPlayer >= 8.2 && Math.hypot(homeX - cur.x, homeZ - cur.z) > 0.25;

        if (shouldApproach !== greetingActiveRef.current) {
          greetingActiveRef.current = shouldApproach;
          setIsGreetingWalk(shouldApproach);
        }

        let goalX: number | null = null;
        let goalZ: number | null = null;
        let speed = GREET_SPEED;

        if (shouldApproach) {
          // Stop politely in front of player without crowding
          goalX = worldInput.playerX - (dxP / Math.max(0.01, distToPlayer)) * 2.1;
          goalZ = worldInput.playerZ - (dzP / Math.max(0.01, distToPlayer)) * 2.1;
        } else if (shouldReturn) {
          goalX = homeX;
          goalZ = homeZ;
          speed = ROAM_SPEED;
        }

        if (goalX !== null && goalZ !== null) {
          const gx = goalX - cur.x;
          const gz = goalZ - cur.z;
          const gDist = Math.hypot(gx, gz);
          if (gDist > 0.14) {
            const step = Math.min(gDist, speed * dt);
            const resolved = resolveFullKinematicPosition(
              { x: cur.x + (gx / gDist) * step, z: cur.z + (gz / gDist) * step },
              {
                bounds: [-15, 15, -15, 15],
                playableRadius: zoneColliders.playableRadius - 0.6,
                boxes: zoneColliders.boxes,
                circles: zoneColliders.circles,
                radius: 0.6,
              },
            );
            // Keep max tether distance ~3.4m from home so greeters never wander off their landmark
            if (Math.hypot(resolved.x - homeX, resolved.z - homeZ) <= 3.4) {
              cur.x = resolved.x;
              cur.z = resolved.z;
              moving = true;
              targetYaw = Math.atan2(gx, gz);
            }
          }
        }
      } else if (behavior.mode === 'roam' && behavior.waypoints && behavior.waypoints.length > 1) {
        // Stop politely to chat if player is right beside them or while speaking banter
        if (distToPlayer < 3.4 || banterText) {
          pauseTimerRef.current = Math.max(pauseTimerRef.current, 0.8);
        } else if (pauseTimerRef.current > 0) {
          pauseTimerRef.current -= dt;
        } else {
          const [wx, wz] = behavior.waypoints[wpIndexRef.current % behavior.waypoints.length];
          const gx = wx - cur.x;
          const gz = wz - cur.z;
          const gDist = Math.hypot(gx, gz);
          if (gDist < 0.22) {
            wpIndexRef.current = (wpIndexRef.current + 1) % behavior.waypoints.length;
            pauseTimerRef.current = 2.0 + ((wpIndexRef.current + index) % 3) * 0.7;
          } else {
            const step = Math.min(gDist, ROAM_SPEED * dt);
            const resolved = resolveFullKinematicPosition(
              { x: cur.x + (gx / gDist) * step, z: cur.z + (gz / gDist) * step },
              {
                bounds: [-15, 15, -15, 15],
                playableRadius: zoneColliders.playableRadius - 0.6,
                boxes: zoneColliders.boxes,
                circles: zoneColliders.circles,
                radius: 0.6,
              },
            );
            cur.x = resolved.x;
            cur.z = resolved.z;
            moving = true;
            targetYaw = Math.atan2(gx, gz);
          }
        }
      }
    }

    cur.y = getWalkableElevation(cur.x, cur.z, interaction.zoneId);
    npcLivePositions.set(interaction.id, { x: cur.x, z: cur.z });

    if (rootRef.current) {
      rootRef.current.position.set(cur.x, cur.y, cur.z);
    }

    if (!spriteTex) {
      if (targetYaw === null) {
        if (distToPlayer < 4.8) {
          targetYaw = Math.atan2(dxP, dzP);
        } else if (chatPeerId || fallbackPeerPos) {
          const livePeer = chatPeerId ? npcLivePositions.get(chatPeerId) : null;
          const peerX = livePeer ? livePeer.x : fallbackPeerPos?.[0] ?? cur.x;
          const peerZ = livePeer ? livePeer.z : fallbackPeerPos?.[1] ?? cur.z;
          targetYaw = Math.atan2(peerX - cur.x, peerZ - cur.z);
        }
      }

      if (targetYaw !== null) {
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * Math.min(1, dt * (isNear || moving ? 7.5 : 3.4));
      }
    }

    if (modelWrapRef.current) {
      if (!spriteTex) {
        modelWrapRef.current.rotation.y = yawRef.current;
      }
      if (!reducedMotion) {
        const hopSpeed = moving ? 8.2 : isNear ? 6.8 : isSpeaking ? 5.0 : 2.2;
        const hopAmp = moving ? 0.11 : isNear ? 0.12 : isSpeaking ? 0.075 : 0.032;
        modelWrapRef.current.position.y = Math.abs(Math.sin(t * hopSpeed + index * 1.3)) * hopAmp;
        modelWrapRef.current.rotation.z = moving
          ? Math.sin(t * 8.2 + index) * 0.07
          : Math.sin(t * 1.4 + index * 1.7) * (isSpeaking ? 0.045 : 0.02);
      } else {
        modelWrapRef.current.position.y = 0;
        modelWrapRef.current.rotation.z = 0;
      }
    }

    if (ringRef.current && !reducedMotion) {
      const s = 1 + Math.sin(t * 2.8 + index) * 0.07;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group
      ref={rootRef}
      position={[homeX, posRef.current.y, homeZ]}
      name={`NPC_${interaction.id}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(interaction.id);
      }}
    >
      {/* Interactive floor ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[isNear ? 0.92 : 0.72, isNear ? 1.18 : 0.92, 28]} />
        <meshBasicMaterial color={beaconColor} side={THREE.DoubleSide} transparent opacity={0.82} />
      </mesh>

      {/* Soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <circleGeometry args={[0.56, 20]} />
        <meshBasicMaterial color="#342A3D" transparent opacity={0.22} />
      </mesh>

      {/* HD Pixar Alpha-Keyed Standee OR 3D .glb */}
      <group ref={modelWrapRef}>
        {spriteTex ? (
          <Billboard follow lockX={false} lockY={false} lockZ={false} position={[0, 0.92, 0]}>
            <mesh>
              <planeGeometry args={[1.85, 1.85]} />
              <meshBasicMaterial
                map={spriteTex}
                transparent
                alphaTest={0.14}
                side={THREE.DoubleSide}
              />
            </mesh>
          </Billboard>
        ) : (
          <GlbModel path={modelPath} targetHeight={1.38} />
        )}
      </group>

      {/* Compact name badge when player is within interaction range */}
      {isNear && (
        <Html position={[0, 2.08, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="npc-bubble-compact">
            <span>{isDone ? '✓' : '•'}</span> {interaction.title}
          </div>
        </Html>
      )}

      {/* Readable horizontal Nailong-to-Nailong banter or greeting speech bubble */}
      {activeBubbleText && (
        <Html position={[0, 2.25, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="npc-banter-bubble">
            <strong>{interaction.title}</strong>
            <span>{activeBubbleText}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
