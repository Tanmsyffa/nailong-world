import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem, ZoneManifestItem } from '../../content/types';

interface ZoneEnvironmentProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  completedIds: readonly string[];
  nearbyInteractionId: string | null;
  reducedMotion: boolean;
  onSelectHotspot: (interactionId: string) => void;
}

/**
 * Procedural low-poly blockout environment for Fase 0-1 Spike (Z0 Pelataran & Z1 Taman Bunga).
 * Explicitly disposes every geometry and material on unmount / zone switch (ADR-013, QA-W07).
 * Uses instanced meshes for foliage/flowers to keep draw calls low on mobile.
 */
export function ZoneEnvironment({
  zone,
  interactions,
  completedIds,
  nearbyInteractionId,
  reducedMotion,
  onSelectHotspot,
}: ZoneEnvironmentProps) {
  const rootRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<Array<THREE.Mesh | null>>([]);
  const portalRef = useRef<THREE.Mesh | null>(null);

  // Explicit GPU resource disposal on zone switch/unmount (SRS-FR-021, QA-W07)
  useEffect(() => {
    const group = rootRef.current;
    return () => {
      if (!group) return;
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, [zone.id]);

  // Subtle ambient animation via refs (never React state per frame)
  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    ringRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const scale = 1 + Math.sin(t * 2.4 + idx) * 0.08;
      mesh.scale.set(scale, scale, 1);
    });
    if (portalRef.current) {
      portalRef.current.rotation.z = t * 0.55;
    }
  });

  const isHub = zone.id === 'z0-pelataran';
  const groundColor = isHub ? '#E9DFCF' : '#CFE2CA';
  const rimColor = isHub ? '#C7B8A1' : '#A9C4A4';

  return (
    <group ref={rootRef} name={`ZONE_${zone.id}`}>
      {/* Playable ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow name="SM_GROUND">
        <circleGeometry args={[18, 48]} />
        <meshStandardMaterial color={groundColor} roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Outer decorative meadow / border ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} name="SM_BORDER_RING">
        <ringGeometry args={[16.2, 24, 48]} />
        <meshStandardMaterial color={rimColor} roughness={0.95} />
      </mesh>

      {/* Decorative perimeter fence posts indicating playable boundary */}
      <PerimeterPosts count={24} radius={16.2} color={isHub ? '#B96F86' : '#8BA988'} />

      {/* Zone-specific blockout landmarks matching COL_* colliders */}
      {isHub ? <PelataranBlockout /> : <TamanBungaBlockout />}

      {/* Zone transition portals */}
      {zone.portals.map((portal) => (
        <group key={portal.id} position={portal.position} name={`PORTAL_${portal.id}`}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
            <ringGeometry args={[1.3, 1.85, 32]} />
            <meshBasicMaterial color="#9A4A66" side={THREE.DoubleSide} transparent opacity={0.85} />
          </mesh>
          <mesh ref={portalRef} position={[0, 1.7, 0]}>
            <torusGeometry args={[1.3, 0.14, 12, 32]} />
            <meshStandardMaterial color="#E8A8B8" emissive="#9A4A66" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}

      {/* Interactive hotspots (HS_*) */}
      {interactions.map((item, idx) => {
        const isDone = completedIds.includes(item.id);
        const isNear = nearbyInteractionId === item.id;
        const beaconColor = isDone ? '#6F9F73' : isNear ? '#9A4A66' : '#E8A8B8';
        return (
          <group
            key={item.id}
            position={item.position}
            name={`HS_${item.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectHotspot(item.id);
            }}
          >
            {/* Glowing floor ring (high visibility, paired with shape change when near/done) */}
            <mesh
              ref={(el) => {
                ringRefs.current[idx] = el;
              }}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.05, 0]}
            >
              <ringGeometry args={[isNear ? 0.95 : 0.75, isNear ? 1.35 : 1.05, 28]} />
              <meshBasicMaterial color={beaconColor} side={THREE.DoubleSide} />
            </mesh>

            {/* Pedestal prop */}
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.32, 0.44, 1.1, 14]} />
              <meshStandardMaterial color="#FFFDF9" roughness={0.7} />
            </mesh>

            {/* Floating crystal / star indicator */}
            <mesh position={[0, 1.55, 0]} rotation={[0.4, 0.6, 0]}>
              <octahedronGeometry args={[isNear ? 0.42 : 0.32, 0]} />
              <meshStandardMaterial
                color={isDone ? '#DDE9DB' : '#F4E5B2'}
                emissive={beaconColor}
                emissiveIntensity={isNear ? 0.65 : 0.3}
                roughness={0.35}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function PerimeterPosts({
  count,
  radius,
  color,
}: {
  count: number;
  radius: number;
  color: string;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radius, 0.65, Math.sin(angle) * radius);
      dummy.rotation.set(0, -angle, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, radius]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} name="SM_PERIMETER_POSTS">
      <cylinderGeometry args={[0.16, 0.2, 1.3, 8]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </instancedMesh>
  );
}

function PelataranBlockout() {
  return (
    <group name="SM_PELATARAN_SET">
      {/* Center fountain matching COL_HUB_FOUNTAIN (-2.4..2.4) */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[2.1, 2.3, 0.9, 24]} />
        <meshStandardMaterial color="#FFFDF9" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.85, 24]} />
        <meshStandardMaterial color="#B8D8EA" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.35, 0.55, 1.5, 16]} />
        <meshStandardMaterial color="#E9E2F2" roughness={0.65} />
      </mesh>

      {/* Cobble walkways */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[3.1, 4.9, 32]} />
        <meshStandardMaterial color="#F4E5B2" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.5, 0.02, 3]}>
        <planeGeometry args={[10, 2.6]} />
        <meshStandardMaterial color="#E6D5BE" roughness={0.92} />
      </mesh>

      {/* Bench matching COL_HUB_BENCH_W */}
      <mesh position={[-8, 0.45, 0]}>
        <boxGeometry args={[2.6, 0.9, 2.2]} />
        <meshStandardMaterial color="#C89E89" roughness={0.85} />
      </mesh>

      {/* Decorative north gate pillars matching COL_HUB_ARCH_N / N2 */}
      <mesh position={[-4.35, 2.2, -12.35]}>
        <boxGeometry args={[1.9, 4.4, 1.9]} />
        <meshStandardMaterial color="#E9E2F2" roughness={0.75} />
      </mesh>
      <mesh position={[4.35, 2.2, -12.35]}>
        <boxGeometry args={[1.9, 4.4, 1.9]} />
        <meshStandardMaterial color="#E9E2F2" roughness={0.75} />
      </mesh>
      <mesh position={[0, 4.6, -12.35]}>
        <boxGeometry args={[10.8, 0.8, 2.1]} />
        <meshStandardMaterial color="#E8A8B8" roughness={0.7} />
      </mesh>
    </group>
  );
}

function TamanBungaBlockout() {
  const flowersRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = flowersRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const coords: Array<[number, number, number]> = [];
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      const r = 5.5 + (i % 5) * 1.9;
      coords.push([Math.cos(a) * r, 0.28, Math.sin(a) * r]);
    }
    coords.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(0.8 + (i % 3) * 0.25);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group name="SM_TAMAN_BUNGA_SET">
      {/* Center Gazebo matching COL_Z1_GAZEBO */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[2.9, 3.1, 0.7, 8]} />
        <meshStandardMaterial color="#FFFDF9" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <coneGeometry args={[3.5, 1.8, 8]} />
        <meshStandardMaterial color="#E8A8B8" roughness={0.72} />
      </mesh>

      {/* Garden planter boulders matching COL_Z1_PLANTER_N & S */}
      <mesh position={[-9, 0.9, -8]}>
        <dodecahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#D5CEDB" roughness={0.88} />
      </mesh>
      <mesh position={[6, 0.7, 9]}>
        <cylinderGeometry args={[1.4, 1.6, 1.2, 12]} />
        <meshStandardMaterial color="#E9E2F2" roughness={0.82} />
      </mesh>

      {/* Instanced low-poly flower clusters */}
      <instancedMesh ref={flowersRef} args={[undefined, undefined, 42]} name="SM_FLOWERS">
        <dodecahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#F4E5B2" roughness={0.7} />
      </instancedMesh>
    </group>
  );
}
