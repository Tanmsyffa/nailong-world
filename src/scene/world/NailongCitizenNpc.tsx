import { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem } from '../../content/types';
import { getWalkableElevation } from '../../content/zoneLayouts';
import { worldInput } from '../controller/inputStore';
import { GlbModel } from './GlbModel';

interface NailongCitizenNpcProps {
  interaction: InteractionManifestItem;
  index: number;
  isDone: boolean;
  isNear: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
}

/**
 * Interactive Nailong Citizen NPC (.glb).
 * - Automatically stands on top of walkable terrain / arched stone bridges (zero sinking!).
 * - Gently idles; smoothly turns to face the player & hops happily when approached.
 * - Uses a compact, non-obstructive speech indicator so it never covers the Nailong or duplicates ProximityPrompt.
 */
export function NailongCitizenNpc({
  interaction,
  index,
  isDone,
  isNear,
  reducedMotion,
  onSelect,
}: NailongCitizenNpcProps) {
  const rootRef = useRef<THREE.Group>(null);
  const modelWrapRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const yawRef = useRef((index * 1.1) % (Math.PI * 2));

  const [px, , pz] = interaction.position;
  const groundY = getWalkableElevation(px, pz, interaction.zoneId);
  const modelPath = interaction.citizenModelPath ?? '/assets/3d/citizens/nailong-ceria.glb';
  const beaconColor = isDone ? '#6F9F73' : isNear ? '#9A4A66' : '#E8A8B8';

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    const dx = worldInput.playerX - px;
    const dz = worldInput.playerZ - pz;
    const distSq = dx * dx + dz * dz;
    if (distSq < 45) {
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - yawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yawRef.current += diff * Math.min(1, dt * (isNear ? 8 : 3.2));
    }

    if (modelWrapRef.current) {
      modelWrapRef.current.rotation.y = yawRef.current;
      if (!reducedMotion) {
        const hopSpeed = isNear ? 7.2 : 2.3;
        const hopAmp = isNear ? 0.13 : 0.035;
        modelWrapRef.current.position.y = Math.abs(Math.sin(t * hopSpeed + index * 1.3)) * hopAmp;
      } else {
        modelWrapRef.current.position.y = 0;
      }
    }

    if (ringRef.current && !reducedMotion) {
      const s = 1 + Math.sin(t * 2.8 + index) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group
      ref={rootRef}
      position={[px, groundY, pz]}
      name={`NPC_${interaction.id}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(interaction.id);
      }}
    >
      {/* Interactive floor ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[isNear ? 0.92 : 0.72, isNear ? 1.2 : 0.94, 28]} />
        <meshBasicMaterial color={beaconColor} side={THREE.DoubleSide} transparent opacity={0.86} />
      </mesh>

      {/* Soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <circleGeometry args={[0.56, 20]} />
        <meshBasicMaterial color="#342A3D" transparent opacity={0.24} />
      </mesh>

      {/* Unique Nailong Citizen .glb */}
      <group ref={modelWrapRef}>
        <GlbModel path={modelPath} scale={1.08} />
      </group>

      {/* Compact non-obstructive badge high above head (never covers Nailong or stacks with bottom prompt) */}
      {isNear && (
        <Html position={[0, 1.92, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="npc-bubble-compact">
            <span>{isDone ? '✓' : '✦'}</span> {interaction.title}
          </div>
        </Html>
      )}
    </group>
  );
}
