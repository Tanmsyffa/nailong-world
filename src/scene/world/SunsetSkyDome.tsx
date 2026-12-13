import { useEffect, useMemo, useRef } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ZoneId } from '../../content/types';
import { ZONE_SKYBOX_PATH } from '../../content/zoneSkyboxes';

interface SunsetSkyDomeProps {
  zoneId: ZoneId;
  reducedMotion: boolean;
}

/** Zenith color matched to the top edge of each Nano Banana panorama so looking up stays seamless. */
const ZENITH_COLOR: Record<ZoneId, string> = {
  'z0-pelataran': '#B4C8DB',
  'z1-taman-bunga': '#A6CBE6',
  'z2-danau-awan': '#B4CBE7',
  'z3-hutan-lentera': '#524B74',
  'z4-kastel-harapan': '#9F96C3',
  'z5-puncak-rahasia': '#605B8A',
};

/**
 * Per-zone horizon sky: each map wraps its own HD panorama around a 360-degree cylinder.
 * MirroredRepeat x2 hides the left/right seam of non-tiling source paintings.
 */
export function SunsetSkyDome({ zoneId, reducedMotion }: SunsetSkyDomeProps) {
  const accentRef = useRef<THREE.Group>(null);
  const skyTex = useTexture(ZONE_SKYBOX_PATH[zoneId]);

  useEffect(() => {
    skyTex.colorSpace = THREE.SRGBColorSpace;
    skyTex.wrapS = THREE.MirroredRepeatWrapping;
    skyTex.wrapT = THREE.ClampToEdgeWrapping;
    skyTex.repeat.set(2, 1);
    skyTex.anisotropy = 4;
    skyTex.needsUpdate = true;
  }, [skyTex]);

  // Zone-appropriate drifting accents: lantern orbs (forest), cloud puffs (lake/summit), bubbles (others)
  const skyAccentSpecs = useMemo(() => {
    if (zoneId === 'z3-hutan-lentera') {
      return [
        { x: -11, y: 5.5, z: -10, r: 0.24, speed: 0.5, phase: 0.2 },
        { x: 9, y: 6.2, z: -11, r: 0.28, speed: 0.42, phase: 1.4 },
        { x: -4, y: 7.0, z: -15, r: 0.22, speed: 0.48, phase: 2.3 },
        { x: 12, y: 5.0, z: -3, r: 0.26, speed: 0.55, phase: 3.1 },
        { x: -13, y: 6.1, z: 4, r: 0.24, speed: 0.44, phase: 4.5 },
      ];
    }
    return [
      { x: -10, y: 4.8, z: -9, r: 0.72, speed: 0.35, phase: 0.4 },
      { x: 9, y: 6.4, z: -12, r: 0.95, speed: 0.28, phase: 1.6 },
      { x: -5, y: 8.6, z: -16, r: 1.1, speed: 0.24, phase: 2.8 },
      { x: 13, y: 4.4, z: -4, r: 0.65, speed: 0.4, phase: 3.9 },
      { x: -14, y: 5.8, z: 3, r: 0.8, speed: 0.32, phase: 5.1 },
    ];
  }, [zoneId]);

  useFrame((state) => {
    if (reducedMotion || !accentRef.current) return;
    const t = state.clock.elapsedTime;
    accentRef.current.children.forEach((child, idx) => {
      const b = skyAccentSpecs[idx];
      if (!b) return;
      child.position.y = b.y + Math.sin(t * b.speed + b.phase) * 0.9;
      child.position.x = b.x + Math.cos(t * b.speed * 0.7 + b.phase) * 0.4;
    });
  });

  const isLanternOrbs = zoneId === 'z3-hutan-lentera';
  const isCloudPuffs = zoneId === 'z2-danau-awan' || zoneId === 'z5-puncak-rahasia';

  return (
    <group name="ZONE_SKY_BACKDROP">
      {/* Upper zenith dome */}
      <mesh position={[0, 8, 0]} scale={[-1, 1, 1]}>
        <sphereGeometry args={[104, 24, 16]} />
        <meshBasicMaterial color={ZENITH_COLOR[zoneId]} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* 360-degree HD panorama cylinder aligned cleanly to camera horizon level */}
      <mesh position={[0, 4.5, 0]} rotation={[0, -Math.PI * 0.52, 0]}>
        <cylinderGeometry args={[90, 90, 48, 48, 1, true]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      <group ref={accentRef}>
        {skyAccentSpecs.map((b, i) => (
          <mesh key={i} position={[b.x, b.y, b.z]} scale={isCloudPuffs ? [1.7, 0.7, 1.3] : [1, 1, 1]}>
            <sphereGeometry args={[b.r, 14, 12]} />
            {isLanternOrbs ? (
              <meshBasicMaterial color="#FFE28A" transparent opacity={0.85} />
            ) : isCloudPuffs ? (
              <meshBasicMaterial color="#FFF9F4" transparent opacity={0.78} />
            ) : (
              <meshPhysicalMaterial
                color="#FFF0F8"
                roughness={0.08}
                metalness={0.05}
                transparent
                opacity={0.32}
                iridescence={0.85}
              />
            )}
          </mesh>
        ))}
      </group>
    </group>
  );
}
