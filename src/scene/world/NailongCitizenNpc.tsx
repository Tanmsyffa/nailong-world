import { useEffect, useRef, useState } from 'react';
import { Billboard, Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem } from '../../content/types';
import { getWalkableElevation } from '../../content/zoneLayouts';
import type { CitizenVisualStyle } from '../../services/persistence/storage';
import { worldInput } from '../controller/inputStore';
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
  chatPeerPosition?: [number, number] | null;
  onSelect: (id: string) => void;
}

/**
 * Interactive Nailong Citizen NPC:
 * - Renders HD Pixar Nano Banana transparent billboard sprite when available (in hd-25d style),
 *   or its custom 3D .glb model (in 3d-glb style or when portrait is not yet generated).
 * - Participates in ambient Nailong-to-Nailong conversations (facing peer & displaying speech bubble).
 * - Always stands cleanly on walkable terrain / arched stone bridges.
 */
export function NailongCitizenNpc({
  interaction,
  index,
  isDone,
  isNear,
  reducedMotion,
  visualStyle,
  banterText = null,
  chatPeerPosition = null,
  onSelect,
}: NailongCitizenNpcProps) {
  const rootRef = useRef<THREE.Group>(null);
  const modelWrapRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const yawRef = useRef((index * 1.1) % (Math.PI * 2));
  const [spriteTex, setSpriteTex] = useState<THREE.CanvasTexture | null>(null);

  const [px, , pz] = interaction.position;
  const groundY = getWalkableElevation(px, pz, interaction.zoneId);
  const modelPath = interaction.citizenModelPath ?? '/assets/3d/citizens/nailong-ceria.glb';
  const portraitPath = interaction.citizenPortraitPath;
  const beaconColor = isDone ? '#6F9F73' : isNear ? '#9A4A66' : '#E8A8B8';
  const isSpeaking = Boolean(banterText) && !isNear;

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

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (!spriteTex) {
      // Face player when close; otherwise face Nailong conversation partner if chatting
      const dxP = worldInput.playerX - px;
      const dzP = worldInput.playerZ - pz;
      const playerDistSq = dxP * dxP + dzP * dzP;
      let targetYaw: number | null = null;

      if (playerDistSq < 20) {
        targetYaw = Math.atan2(dxP, dzP);
      } else if (chatPeerPosition) {
        targetYaw = Math.atan2(chatPeerPosition[0] - px, chatPeerPosition[1] - pz);
      } else if (playerDistSq < 45) {
        targetYaw = Math.atan2(dxP, dzP);
      }

      if (targetYaw !== null) {
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * Math.min(1, dt * (isNear ? 8 : 3.6));
      }
    }

    if (modelWrapRef.current) {
      if (!spriteTex) {
        modelWrapRef.current.rotation.y = yawRef.current;
      }
      if (!reducedMotion) {
        const hopSpeed = isNear ? 7.2 : isSpeaking ? 5.2 : 2.3;
        const hopAmp = isNear ? 0.14 : isSpeaking ? 0.08 : 0.04;
        modelWrapRef.current.position.y = Math.abs(Math.sin(t * hopSpeed + index * 1.3)) * hopAmp;
        // Gentle idle head/body sway so citizens feel relaxed and alive
        modelWrapRef.current.rotation.z = Math.sin(t * 1.4 + index * 1.7) * (isSpeaking ? 0.05 : 0.025);
        // Subtle local pacing offset when not on bridge & player is not right next to them
        const allowIdleStep = !isNear && groundY < 0.05;
        modelWrapRef.current.position.x = allowIdleStep ? Math.sin(t * 0.55 + index * 2.1) * 0.16 : 0;
      } else {
        modelWrapRef.current.position.y = 0;
        modelWrapRef.current.position.x = 0;
        modelWrapRef.current.rotation.z = 0;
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
        <circleGeometry args={[0.58, 20]} />
        <meshBasicMaterial color="#342A3D" transparent opacity={0.26} />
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
                alphaTest={0.12}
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
        <Html position={[0, 2.05, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="npc-bubble-compact">
            <span>{isDone ? '✓' : '•'}</span> {interaction.title}
          </div>
        </Html>
      )}

      {/* Ambient Nailong-to-Nailong conversation bubble */}
      {isSpeaking && (
        <Html position={[0, 2.18, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
          <div className="npc-banter-bubble">
            <strong>{interaction.title}</strong>
            <span>{banterText}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
