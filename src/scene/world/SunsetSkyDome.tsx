import { useEffect, useMemo, useRef } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SunsetSkyDomeProps {
  zoneId: string;
  reducedMotion: boolean;
}

/**
 * HD Golden-Hour Fantasy Sky Panorama powered by Nano Banana (/assets/2d/skybox-golden-hour.jpg)
 * wrapped around the entire 3D world horizon + drifting iridescent magic bubbles!
 * Matches assets/visual-reference/fantasy-world-environment-reference.png seamlessly.
 */
export function SunsetSkyDome({ zoneId, reducedMotion }: SunsetSkyDomeProps) {
  const bubblesRef = useRef<THREE.Group>(null);
  const skyTex = useTexture('/assets/2d/skybox-golden-hour.jpg');

  useEffect(() => {
    skyTex.colorSpace = THREE.SRGBColorSpace;
    skyTex.wrapS = THREE.MirroredRepeatWrapping;
    skyTex.wrapT = THREE.ClampToEdgeWrapping;
    skyTex.repeat.set(2, 1);
    skyTex.needsUpdate = true;
  }, [skyTex]);

  const tintColor = useMemo(() => {
    if (zoneId === 'z3-hutan-lentera') return '#D9B8CE';
    if (zoneId === 'z2-danau-awan') return '#F2E8FF';
    return '#FFFFFF';
  }, [zoneId]);

  const bubbleSpecs = useMemo(
    () => [
      { x: -10, y: 4.5, z: -9, r: 0.72, speed: 0.35, phase: 0.4 },
      { x: 9, y: 6.2, z: -12, r: 1.0, speed: 0.28, phase: 1.6 },
      { x: -5, y: 8.4, z: -16, r: 1.15, speed: 0.24, phase: 2.8 },
      { x: 13, y: 4.0, z: -4, r: 0.65, speed: 0.4, phase: 3.9 },
      { x: -14, y: 5.5, z: 3, r: 0.82, speed: 0.32, phase: 5.1 },
      { x: 4, y: 7.2, z: 8, r: 0.6, speed: 0.36, phase: 2.1 },
    ],
    [],
  );

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (bubblesRef.current) {
      bubblesRef.current.children.forEach((child, idx) => {
        const b = bubbleSpecs[idx];
        if (!b) return;
        child.position.y = b.y + Math.sin(t * b.speed + b.phase) * 1.1;
        child.position.x = b.x + Math.cos(t * b.speed * 0.7 + b.phase) * 0.45;
      });
    }
  });

  return (
    <group name="SUNSET_SKY_BACKDROP">
      {/* Upper pastel zenith cap so looking straight up is always smooth lavender-pink */}
      <mesh position={[0, 12, 0]} scale={[-1, 1, 1]}>
        <sphereGeometry args={[102, 24, 16]} />
        <meshBasicMaterial color={zoneId === 'z3-hutan-lentera' ? '#8E73A8' : '#E7A9C4'} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Ultra-HD Golden-Hour Fairytale Panorama Cylinder (Castle, Floating Islands, Sunset Clouds) */}
      <mesh position={[0, 16, 0]} rotation={[0, -Math.PI * 0.52, 0]}>
        <cylinderGeometry args={[86, 86, 56, 48, 1, true]} />
        <meshBasicMaterial
          map={skyTex}
          color={tintColor}
          side={THREE.BackSide}
          fog={false}
          depthWrite={false}
        />
      </mesh>

      {/* Drifting Iridescent Magic Bubbles */}
      <group ref={bubblesRef}>
        {bubbleSpecs.map((b, i) => (
          <mesh key={i} position={[b.x, b.y, b.z]}>
            <sphereGeometry args={[b.r, 16, 14]} />
            <meshPhysicalMaterial
              color="#FFF0F8"
              roughness={0.08}
              metalness={0.05}
              transparent
              opacity={0.34}
              iridescence={0.85}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
