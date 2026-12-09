import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import { GlbModel } from './GlbModel';
import { NailongCitizenNpc } from './NailongCitizenNpc';

interface ZoneEnvironmentProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  completedIds: readonly string[];
  nearbyInteractionId: string | null;
  reducedMotion: boolean;
  onSelectHotspot: (interactionId: string) => void;
}

/**
 * Rich fantasy environment for all 6 approved zones (OD-21) powered by real .glb props
 * & interactive Nailong Citizen NPCs (.glb), inspired by assets/visual-reference/.
 * Explicitly disposes procedural terrain meshes on zone switch (ADR-013, QA-W07).
 */
export function ZoneEnvironment({
  zone,
  interactions,
  completedIds,
  nearbyInteractionId,
  reducedMotion,
  onSelectHotspot,
}: ZoneEnvironmentProps) {
  const terrainRef = useRef<THREE.Group>(null);
  const portalRefs = useRef<Array<THREE.Mesh | null>>([]);

  // Dispose procedural terrain meshes on zone unmount (GLB cache managed by Drei useGLTF)
  useEffect(() => {
    const group = terrainRef.current;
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

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    portalRefs.current.forEach((mesh) => {
      if (mesh) mesh.rotation.z = t * 0.55;
    });
  });

  const groundPalette: Record<ZoneId, { main: string; rim: string }> = {
    'z0-pelataran': { main: '#C4D9A7', rim: '#A9C38C' },
    'z1-taman-bunga': { main: '#BED89F', rim: '#9FBF82' },
    'z2-danau-awan': { main: '#D4E4F0', rim: '#B4CFE2' },
    'z3-hutan-lentera': { main: '#9BB98E', rim: '#7C9B73' },
    'z4-kastel-harapan': { main: '#D6D9B2', rim: '#B7BF95' },
    'z5-puncak-rahasia': { main: '#F6E8D8', rim: '#E8A8B8' },
  };
  const pal = groundPalette[zone.id];

  return (
    <group name={`ZONE_${zone.id}`}>
      {/* Procedural Terrain & Cobblestone Paths (disposed per zone) */}
      <group ref={terrainRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} name="SM_GROUND">
          <circleGeometry args={[18.5, 48]} />
          <meshStandardMaterial color={pal.main} roughness={0.92} metalness={0.02} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} name="SM_BORDER_RING">
          <ringGeometry args={[17.5, 29, 48]} />
          <meshStandardMaterial color={pal.rim} roughness={0.95} />
        </mesh>

        {/* Warm fairytale cobblestone path matching reference foreground */}
        {zone.id !== 'z2-danau-awan' && (
          <group position={[0, 0.02, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
              <circleGeometry args={[4.4, 28]} />
              <meshStandardMaterial color="#EEDAC4" roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 7]}>
              <planeGeometry args={[3.4, 14]} />
              <meshStandardMaterial color="#EAD2BA" roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.5, 0.005, 2.4]}>
              <planeGeometry args={[12, 2.8]} />
              <meshStandardMaterial color="#EAD2BA" roughness={0.88} />
            </mesh>
          </group>
        )}

        {/* Shimmering Cloud-Lake Water for Danau Awan */}
        {zone.id === 'z2-danau-awan' && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -2]}>
            <circleGeometry args={[13.5, 40]} />
            <meshStandardMaterial
              color="#B8DCF0"
              roughness={0.22}
              metalness={0.18}
              emissive="#A6C8E8"
              emissiveIntensity={0.15}
            />
          </mesh>
        )}
      </group>

      {/* Rustic Wooden Fence Perimeter (.glb) */}
      <WoodenFenceRing radius={16.1} count={14} />

      {/* Zone-Specific Fantasy .glb Landmarks & Foliage */}
      <ZoneGlbSet zoneId={zone.id} />

      {/* Walkable Zone Transition Portals */}
      {zone.portals.map((portal, idx) => (
        <group key={portal.id} position={portal.position} name={`PORTAL_${portal.id}`}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
            <ringGeometry args={[1.25, 1.8, 32]} />
            <meshBasicMaterial color="#9A4A66" side={THREE.DoubleSide} transparent opacity={0.85} />
          </mesh>
          <mesh
            ref={(el) => {
              portalRefs.current[idx] = el;
            }}
            position={[0, 1.65, 0]}
          >
            <torusGeometry args={[1.25, 0.12, 12, 32]} />
            <meshStandardMaterial color="#E8A8B8" emissive="#9A4A66" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}

      {/* Interactive Nailong Citizen NPCs (.glb) */}
      {interactions.map((item, idx) => (
        <NailongCitizenNpc
          key={item.id}
          interaction={item}
          index={idx}
          isDone={completedIds.includes(item.id)}
          isNear={nearbyInteractionId === item.id}
          reducedMotion={reducedMotion}
          onSelect={onSelectHotspot}
        />
      ))}
    </group>
  );
}

function WoodenFenceRing({ radius, count }: { radius: number; count: number }) {
  const items: Array<{ pos: [number, number, number]; rotY: number }> = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    items.push({
      pos: [Math.cos(a) * radius, 0, Math.sin(a) * radius],
      rotY: -a + Math.PI / 2,
    });
  }
  return (
    <group name="GLB_FENCE_RING">
      {items.map((item, i) => (
        <GlbModel
          key={i}
          path="/assets/3d/props/wooden-fence.glb"
          position={item.pos}
          rotation={[0, item.rotY, 0]}
          scale={1.15}
        />
      ))}
    </group>
  );
}

function ZoneGlbSet({ zoneId }: { zoneId: ZoneId }) {
  switch (zoneId) {
    case 'z0-pelataran':
      return (
        <group name="GLB_SET_PELATARAN">
          {/* Pink Gazebo on east matching reference right side */}
          <GlbModel path="/assets/3d/props/gazebo-pink.glb" position={[8.8, 0, -3.8]} scale={1.08} />
          {/* Warm wooden lanterns along path */}
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[-5.2, 0, 5.2]} rotation={[0, 0.4, 0]} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[3.8, 0, 6.2]} rotation={[0, -2.5, 0]} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[-4.5, 0, -7.8]} rotation={[0, 0.8, 0]} />
          {/* Lush stylized fantasy trees */}
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[-10, 0, -7]} scale={1.3} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[10, 0, -11]} scale={1.2} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[-12, 0, 9]} scale={1.1} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[12, 0, 7]} scale={1.15} />
          {/* Foreground yellow/pink flower clusters */}
          {[
            [-3.5, 0, 7.2],
            [3.2, 0, 8.8],
            [-7.2, 0, 4.8],
            [6.4, 0, 2.2],
            [-2.2, 0, -5.6],
            [4.8, 0, -8.5],
          ].map((pos, i) => (
            <GlbModel
              key={i}
              path="/assets/3d/props/flower-cluster.glb"
              position={pos as [number, number, number]}
              rotation={[0, i * 1.1, 0]}
              scale={1.35}
            />
          ))}
        </group>
      );

    case 'z1-taman-bunga':
      return (
        <group name="GLB_SET_TAMAN_BUNGA">
          <GlbModel path="/assets/3d/props/gazebo-pink.glb" position={[0, 0, 0]} scale={1.05} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[5.6, 0, 4.2]} rotation={[0, -2.2, 0]} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[-6.4, 0, -3.5]} rotation={[0, 0.6, 0]} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[-10.5, 0, -8.5]} scale={1.25} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[10.2, 0, -9.2]} scale={1.2} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[-9.5, 0, 9.2]} scale={1.15} />
          {[
            [-4.2, 0, 5.5],
            [4.8, 0, 6.4],
            [-7.8, 0, 1.5],
            [6.8, 0, -2.2],
            [-3.4, 0, -7.8],
            [3.6, 0, -8.2],
            [-8.4, 0, -4.8],
            [8.2, 0, 3.8],
          ].map((pos, i) => (
            <GlbModel
              key={i}
              path="/assets/3d/props/flower-cluster.glb"
              position={pos as [number, number, number]}
              rotation={[0, i * 0.9, 0]}
              scale={1.55}
            />
          ))}
        </group>
      );

    case 'z2-danau-awan':
      return (
        <group name="GLB_SET_DANAU_AWAN">
          <GlbModel path="/assets/3d/props/stone-bridge.glb" position={[0, 0.1, 1.5]} scale={1.35} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[-6.2, 0, 6.2]} rotation={[0, 0.5, 0]} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[6.2, 0, 6.2]} rotation={[0, -2.5, 0]} />
          <GlbModel path="/assets/3d/props/floating-island.glb" position={[-9, 6.5, -10]} scale={0.75} />
          <GlbModel path="/assets/3d/props/floating-island.glb" position={[10, 7.2, -9]} scale={0.68} />
          <GlbModel path="/assets/3d/props/flower-cluster.glb" position={[-5.2, 0, 8.2]} scale={1.4} />
          <GlbModel path="/assets/3d/props/flower-cluster.glb" position={[5.2, 0, 8.2]} scale={1.4} />
        </group>
      );

    case 'z3-hutan-lentera':
      return (
        <group name="GLB_SET_HUTAN_LENTERA">
          {[
            [0, 0, 0, 1.4],
            [-8.5, 0, -6.5, 1.3],
            [8.5, 0, -6.8, 1.25],
            [-9.5, 0, 5.2, 1.2],
            [9.2, 0, 5.8, 1.25],
            [0, 0, -10.5, 1.35],
          ].map(([x, y, z, s], i) => (
            <GlbModel key={i} path="/assets/3d/props/fantasy-tree.glb" position={[x, y, z]} scale={s} />
          ))}
          {[
            [-3.8, 0, 4.8, 0.3],
            [3.8, 0, 4.8, -2.7],
            [-5.6, 0, -2.4, 0.8],
            [5.6, 0, -2.4, -2.2],
            [0, 0, -6.5, 1.5],
          ].map(([x, y, z, r], i) => (
            <GlbModel
              key={i}
              path="/assets/3d/props/wooden-lantern.glb"
              position={[x, y, z]}
              rotation={[0, r, 0]}
            />
          ))}
        </group>
      );

    case 'z4-kastel-harapan':
      return (
        <group name="GLB_SET_KASTEL">
          <GlbModel path="/assets/3d/props/fantasy-castle.glb" position={[0, 0, -9.8]} scale={1.12} />
          <GlbModel path="/assets/3d/props/stone-bridge.glb" position={[0, 0.08, 4.2]} rotation={[0, Math.PI / 2, 0]} scale={1.1} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[-4.5, 0, 0.5]} rotation={[0, 0.2, 0]} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[4.5, 0, 0.5]} rotation={[0, -2.9, 0]} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[-10.5, 0, -3.5]} scale={1.2} />
          <GlbModel path="/assets/3d/props/fantasy-tree.glb" position={[10.5, 0, -3.5]} scale={1.2} />
          <GlbModel path="/assets/3d/props/flower-cluster.glb" position={[-5.2, 0, 5.2]} scale={1.45} />
          <GlbModel path="/assets/3d/props/flower-cluster.glb" position={[5.2, 0, 5.2]} scale={1.45} />
        </group>
      );

    case 'z5-puncak-rahasia':
      return (
        <group name="GLB_SET_PUNCAK">
          <GlbModel path="/assets/3d/props/gazebo-pink.glb" position={[0, 0, -4.5]} scale={1.22} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[-4.8, 0, 1.8]} rotation={[0, 0.4, 0]} />
          <GlbModel path="/assets/3d/props/wooden-lantern.glb" position={[4.8, 0, 1.8]} rotation={[0, -2.6, 0]} />
          <GlbModel path="/assets/3d/props/flower-cluster.glb" position={[-3.4, 0, -1.2]} scale={1.6} />
          <GlbModel path="/assets/3d/props/flower-cluster.glb" position={[3.4, 0, -1.2]} scale={1.6} />
          <GlbModel path="/assets/3d/props/flower-cluster.glb" position={[0, 0, 3.8]} scale={1.5} />
        </group>
      );
  }
}
