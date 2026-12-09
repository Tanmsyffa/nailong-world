import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GlbModel } from './GlbModel';

interface SunsetSkyDomeProps {
  zoneId: string;
  reducedMotion: boolean;
}

const VERTEX_SHADER = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, -0.1, 1.0);
    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(-0.02, 0.28, h));
    col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunGlow = pow(sunDot, 10.0) * 0.55 + pow(sunDot, 64.0) * 0.65;
    col += uSunColor * sunGlow;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Golden-hour pastel sunset sky dome + drifting translucent bubbles + distant floating islands & castle,
 * directly inspired by assets/visual-reference/fantasy-world-environment-reference.png.
 */
export function SunsetSkyDome({ zoneId, reducedMotion }: SunsetSkyDomeProps) {
  const bubblesRef = useRef<THREE.Group>(null);
  const island1Ref = useRef<THREE.Group>(null);
  const island2Ref = useRef<THREE.Group>(null);

  const uniforms = useMemo(() => {
    const isTwilight = zoneId === 'z3-hutan-lentera';
    const isLake = zoneId === 'z2-danau-awan';
    return {
      uTopColor: { value: new THREE.Color(isTwilight ? '#6B5A8E' : isLake ? '#C8B8E8' : '#E89EB8') },
      uMidColor: { value: new THREE.Color(isTwilight ? '#B37E9C' : isLake ? '#F4C5D4' : '#F8B9A8') },
      uHorizonColor: { value: new THREE.Color(isTwilight ? '#F4C39A' : '#FFE7BA') },
      uSunColor: { value: new THREE.Color('#FFF2B8') },
      uSunDir: { value: new THREE.Vector3(0.18, 0.22, -0.95) },
    };
  }, [zoneId]);

  const bubbleSpecs = useMemo(
    () => [
      { x: -10, y: 4.5, z: -9, r: 0.75, speed: 0.35, phase: 0.4 },
      { x: 9, y: 6.2, z: -12, r: 1.05, speed: 0.28, phase: 1.6 },
      { x: -5, y: 8.4, z: -16, r: 1.2, speed: 0.24, phase: 2.8 },
      { x: 13, y: 4.0, z: -4, r: 0.68, speed: 0.4, phase: 3.9 },
      { x: -14, y: 5.5, z: 3, r: 0.85, speed: 0.32, phase: 5.1 },
      { x: 4, y: 7.2, z: 8, r: 0.62, speed: 0.36, phase: 2.1 },
    ],
    [],
  );

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (island1Ref.current) {
      island1Ref.current.position.y = 14.5 + Math.sin(t * 0.55) * 0.65;
    }
    if (island2Ref.current) {
      island2Ref.current.position.y = 12.2 + Math.cos(t * 0.48 + 1.2) * 0.55;
    }
    if (bubblesRef.current) {
      bubblesRef.current.children.forEach((child, idx) => {
        const b = bubbleSpecs[idx];
        if (!b) return;
        child.position.y = b.y + Math.sin(t * b.speed + b.phase) * 1.1;
        child.position.x = b.x + Math.cos(t * b.speed * 0.7 + b.phase) * 0.45;
      });
    }
  });

  const showDistantCastle = zoneId !== 'z4-kastel-harapan';

  return (
    <group name="SUNSET_SKY_BACKDROP">
      {/* Gradient sunset sky sphere */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[95, 24, 18]} />
        <shaderMaterial
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Soft distant cloud puffs along horizon */}
      <group position={[0, 2, -46]}>
        {[
          [-26, 2, -6, 6.5],
          [-14, 0.5, -3, 5.2],
          [18, 1.5, -5, 6.2],
          [32, 3, -8, 7.0],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.6, 0.65, 1]}>
            <sphereGeometry args={[r, 14, 10]} />
            <meshBasicMaterial color="#FFE9DC" transparent opacity={0.62} />
          </mesh>
        ))}
      </group>

      {/* Distant Floating Islands with Waterfalls (.glb) */}
      <group ref={island1Ref} position={[-22, 14.5, -34]} rotation={[0, 0.4, 0]}>
        <GlbModel path="/assets/3d/props/floating-island.glb" scale={1.35} />
      </group>
      <group ref={island2Ref} position={[26, 12.2, -38]} rotation={[0, -0.5, 0]}>
        <GlbModel path="/assets/3d/props/floating-island.glb" scale={1.05} />
      </group>

      {/* Distant Fairytale Castle on Horizon Hill (.glb) */}
      {showDistantCastle && (
        <group position={[12, 1.8, -42]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, -2.5, 0]}>
            <coneGeometry args={[14, 8, 14]} />
            <meshStandardMaterial color="#B5C9A8" roughness={0.95} />
          </mesh>
          <GlbModel path="/assets/3d/props/fantasy-castle.glb" scale={1.2} />
        </group>
      )}

      {/* Drifting Iridescent Magic Bubbles (from visual reference!) */}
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
