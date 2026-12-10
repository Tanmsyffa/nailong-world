import { useEffect, useMemo, useRef } from 'react';
import { Html, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import { ZONE_LAYOUTS } from '../../content/zoneLayouts';
import type { CitizenVisualStyle } from '../../services/persistence/storage';
import { GlbModel } from './GlbModel';
import { NailongCitizenNpc } from './NailongCitizenNpc';
import { createWaterTexture } from './proceduralTextures';

interface ZoneEnvironmentProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  completedIds: readonly string[];
  nearbyInteractionId: string | null;
  reducedMotion: boolean;
  citizenVisualStyle: CitizenVisualStyle;
  onSelectHotspot: (interactionId: string) => void;
}

/**
 * Rich painterly fantasy environment for all 6 approved zones (OD-21):
 * - Every solid prop renders directly from ZONE_LAYOUTS (1:1 synced with collision!).
 * - Painterly procedural PBR canvas textures (meadow grass, cobblestone road, shimmering water).
 * - Rolling layered valley hills + drifting golden fireflies for true golden-hour warmth.
 * - Explicit geometry/material/texture disposal on zone switch (ADR-013, QA-W07).
 */
export function ZoneEnvironment({
  zone,
  interactions,
  completedIds,
  nearbyInteractionId,
  reducedMotion,
  citizenVisualStyle,
  onSelectHotspot,
}: ZoneEnvironmentProps) {
  const terrainRef = useRef<THREE.Group>(null);
  const portalVeilRefs = useRef<Array<THREE.Mesh | null>>([]);
  const motesRef = useRef<THREE.Points>(null);
  const celebrationRef = useRef<THREE.Group>(null);

  const layout = ZONE_LAYOUTS[zone.id];

  // Load ultra-HD Nano Banana seamless PBR textures for meadow grass & fairytale cobblestone!
  const [meadowRaw, cobbleRaw] = useTexture([
    '/assets/2d/textures/meadow-grass-hd.jpg',
    '/assets/2d/textures/cobblestone-hd.jpg',
  ]);

  const textures = useMemo(() => {
    const meadow = meadowRaw.clone();
    meadow.wrapS = THREE.RepeatWrapping;
    meadow.wrapT = THREE.RepeatWrapping;
    meadow.repeat.set(7, 7);
    meadow.anisotropy = 8;
    meadow.colorSpace = THREE.SRGBColorSpace;
    meadow.needsUpdate = true;

    const cobble = cobbleRaw.clone();
    cobble.wrapS = THREE.RepeatWrapping;
    cobble.wrapT = THREE.RepeatWrapping;
    cobble.repeat.set(2, 5);
    cobble.anisotropy = 8;
    cobble.colorSpace = THREE.SRGBColorSpace;
    cobble.needsUpdate = true;

    const cobbleRound = cobbleRaw.clone();
    cobbleRound.wrapS = THREE.RepeatWrapping;
    cobbleRound.wrapT = THREE.RepeatWrapping;
    cobbleRound.repeat.set(3, 3);
    cobbleRound.anisotropy = 8;
    cobbleRound.colorSpace = THREE.SRGBColorSpace;
    cobbleRound.needsUpdate = true;

    return {
      meadow,
      cobble,
      cobbleRound,
      water: createWaterTexture(5),
    };
  }, [meadowRaw, cobbleRaw]);

  const groundTint: Record<ZoneId, string> = {
    'z0-pelataran': '#FFF8F0',
    'z1-taman-bunga': '#F6FFEC',
    'z2-danau-awan': '#EFF7F0',
    'z3-hutan-lentera': '#C4D4BE',
    'z4-kastel-harapan': '#FFF4E8',
    'z5-puncak-rahasia': '#FFEAE0',
  };

  useEffect(() => {
    return () => {
      textures.meadow.dispose();
      textures.cobble.dispose();
      textures.cobbleRound.dispose();
      textures.water.dispose();
    };
  }, [textures]);

  // Dispose procedural terrain meshes on zone unmount
  useEffect(() => {
    const group = terrainRef.current;
    return () => {
      if (!group) return;
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, [zone.id]);

  // Magical golden fireflies / petal motes positions
  const motePositions = useMemo(() => {
    const count = 48;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 * 3;
      const r = 3 + ((i * 7) % 13);
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 1.0 + ((i * 13) % 35) / 10;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    portalVeilRefs.current.forEach((mesh, idx) => {
      if (mesh) {
        const s = 1 + Math.sin(t * 2.2 + idx) * 0.04;
        mesh.scale.set(s, s, 1);
      }
    });
    if (zone.id === 'z2-danau-awan') {
      textures.water.offset.x = (textures.water.offset.x + delta * 0.03) % 1;
      textures.water.offset.y = (textures.water.offset.y + delta * 0.015) % 1;
    }
    if (motesRef.current) {
      motesRef.current.rotation.y = t * 0.05;
      motesRef.current.position.y = Math.sin(t * 0.8) * 0.25;
    }
    if (celebrationRef.current) {
      celebrationRef.current.children.forEach((child, idx) => {
        child.position.y += Math.sin(t * 1.4 + idx) * 0.0025;
      });
    }
  });

  // Outer rolling pastel valley hills (gives storybook depth instead of a flat saucer)
  const valleyHills = useMemo(
    () => [
      { pos: [-26, -1.5, -24] as [number, number, number], scale: [14, 7.5, 12] as [number, number, number], color: '#A5C78E' },
      { pos: [28, -1.5, -22] as [number, number, number], scale: [15, 8.2, 13] as [number, number, number], color: '#9FC188' },
      { pos: [-30, -1.8, 12] as [number, number, number], scale: [14, 6.4, 14] as [number, number, number], color: '#B0CE97' },
      { pos: [30, -1.8, 16] as [number, number, number], scale: [13, 6.0, 14] as [number, number, number], color: '#A7C88E' },
      { pos: [0, -2.2, 32] as [number, number, number], scale: [18, 6.2, 12] as [number, number, number], color: '#B2CF9B' },
    ],
    [],
  );

  return (
    <group name={`ZONE_${zone.id}`}>
      {/* Textured Playable Terrain, Cobblestone Roads, Valley Hills & Fireflies */}
      <group ref={terrainRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} name="SM_GROUND">
          <circleGeometry args={[18.5, 48]} />
          <meshStandardMaterial
            map={textures.meadow}
            color={groundTint[zone.id]}
            roughness={0.9}
            metalness={0.02}
          />
        </mesh>

        {/* Outer valley meadow apron */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} name="SM_VALLEY_FLOOR">
          <ringGeometry args={[17.8, 52, 48]} />
          <meshStandardMaterial color="#9BBF84" roughness={0.96} />
        </mesh>

        {/* Rolling distant fairytale hills */}
        {valleyHills.map((h, i) => (
          <mesh key={i} position={h.pos} scale={h.scale}>
            <sphereGeometry args={[1, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={h.color} roughness={0.94} />
          </mesh>
        ))}

        {/* Warm cobblestone plaza & pathways (matching reference foreground) */}
        {zone.id !== 'z2-danau-awan' && (
          <group position={[0, 0.025, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
              <circleGeometry args={[4.6, 32]} />
              <meshStandardMaterial map={textures.cobbleRound} roughness={0.86} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 7]}>
              <planeGeometry args={[3.6, 13.5]} />
              <meshStandardMaterial map={textures.cobble} roughness={0.86} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.5, 0.005, 2.4]}>
              <planeGeometry args={[11.5, 2.9]} />
              <meshStandardMaterial map={textures.cobble} roughness={0.86} />
            </mesh>
          </group>
        )}

        {/* Shimmering Cloud-Lake Water & Misty Cloud Shore for Danau Awan */}
        {zone.id === 'z2-danau-awan' && (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 1.5]}>
              <circleGeometry args={[11.5, 44]} />
              <meshStandardMaterial
                map={textures.water}
                roughness={0.18}
                metalness={0.22}
                emissive="#A4CCE6"
                emissiveIntensity={0.14}
              />
            </mesh>
            {/* Soft grassy bank landings at both bridge ends */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.8, 0.055, 1.5]}>
              <circleGeometry args={[3.8, 24]} />
              <meshStandardMaterial map={textures.cobbleRound} roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.8, 0.055, 1.5]}>
              <circleGeometry args={[3.8, 24]} />
              <meshStandardMaterial map={textures.cobbleRound} roughness={0.88} />
            </mesh>
            {/* Dreamy low cloud pillows floating around the cloud lake */}
            {[
              [-11.5, 0.5, -5.5, 2.4],
              [11.8, 0.4, -4.8, 2.6],
              [0, 0.3, -11.2, 3.1],
              [-7.5, 0.35, -10.4, 2.3],
              [8.2, 0.35, -9.8, 2.2],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} position={[x, y, z]} scale={[1.6, 0.55, 1.2]}>
                <sphereGeometry args={[r, 14, 10]} />
                <meshBasicMaterial color="#FFF7F2" transparent opacity={0.78} />
              </mesh>
            ))}
          </group>
        )}

        {/* Floating golden fireflies / magical sunset motes */}
        <points ref={motesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[motePositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#FFF2A8"
            size={0.18}
            transparent
            opacity={0.82}
            sizeAttenuation
          />
        </points>
      </group>

      {/* Rustic Wooden Fence Ring aligned strictly outside playableRadius */}
      <WoodenFenceRing radius={layout.playableRadius + 0.65} count={16} />

      {/* ALL Zone Props rendered directly from ZONE_LAYOUTS (1:1 synced with colliders!) */}
      <group name={`GLB_SET_${zone.id}`}>
        {layout.props.map((p) => {
          const rotY = p.rotationY ?? 0;
          const sc = p.scale ?? 1;
          // Position warm lantern glow halo directly at the hanging lantern bulb
          const lanternGlowPos: [number, number, number] | null =
            p.kind === 'wooden-lantern'
              ? [
                  p.position[0] + Math.cos(rotY) * 0.88 * sc,
                  p.position[1] + 2.34 * sc,
                  p.position[2] - Math.sin(rotY) * 0.88 * sc,
                ]
              : null;

          return (
            <group key={p.id}>
              <GlbModel
                path={`/assets/3d/props/${p.kind}.glb`}
                position={p.position}
                rotation={rotY ? [0, rotY, 0] : undefined}
                scale={sc}
                name={p.id}
              />
              {lanternGlowPos && (
                <mesh position={lanternGlowPos}>
                  <sphereGeometry args={[0.52 * sc, 12, 10]} />
                  <meshBasicMaterial
                    color="#FFD97D"
                    transparent
                    opacity={zone.id === 'z3-hutan-lentera' ? 0.36 : 0.24}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* Celebratory floating pastel balloons in Puncak Rahasia (Z5 Finale Terrace) */}
      {zone.id === 'z5-puncak-rahasia' && (
        <group ref={celebrationRef} name="CELEBRATION_BALLOONS">
          {[
            [-3.8, 3.2, -3.2, '#E8A8B8'],
            [3.8, 3.5, -3.2, '#F4E5B2'],
            [-4.6, 2.9, 1.4, '#E9E2F2'],
            [4.6, 3.1, 1.4, '#DDE9DB'],
            [0, 4.4, -7.2, '#FFD23F'],
          ].map(([bx, by, bz, col], idx) => (
            <group key={idx} position={[bx as number, by as number, bz as number]}>
              <mesh scale={[1, 1.18, 1]}>
                <sphereGeometry args={[0.42, 14, 12]} />
                <meshStandardMaterial color={col as string} roughness={0.32} metalness={0.08} />
              </mesh>
              <mesh position={[0, -0.78, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.95, 6]} />
                <meshBasicMaterial color="#FFFDF9" transparent opacity={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Fairytale Wooden & Floral Portal Archways */}
      {zone.portals.map((portal, idx) => {
        const angleToCenter = Math.atan2(-portal.position[0], -portal.position[2]);
        return (
          <group
            key={portal.id}
            position={portal.position}
            rotation={[0, angleToCenter, 0]}
            name={`PORTAL_${portal.id}`}
          >
            {/* Glowing cobblestone stepping pad */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
              <ringGeometry args={[1.15, 1.68, 32]} />
              <meshBasicMaterial color="#9A4A66" side={THREE.DoubleSide} transparent opacity={0.82} />
            </mesh>
            {/* Warm wooden arch posts */}
            <mesh position={[-1.15, 1.25, 0]}>
              <cylinderGeometry args={[0.13, 0.16, 2.5, 10]} />
              <meshStandardMaterial color="#8B5E43" roughness={0.85} />
            </mesh>
            <mesh position={[1.15, 1.25, 0]}>
              <cylinderGeometry args={[0.13, 0.16, 2.5, 10]} />
              <meshStandardMaterial color="#8B5E43" roughness={0.85} />
            </mesh>
            {/* Curved pastel arch lintel */}
            <mesh position={[0, 2.45, 0]}>
              <torusGeometry args={[1.15, 0.14, 10, 24, Math.PI]} />
              <meshStandardMaterial color="#A87454" roughness={0.82} />
            </mesh>
            {/* Floral blossom accents on arch */}
            {[-0.85, 0, 0.85].map((fx, fi) => (
              <mesh key={fi} position={[fx, 2.52 + (fi === 1 ? 0.98 : 0.65), 0.12]}>
                <dodecahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial color={fi === 1 ? '#F4E5B2' : '#E8A8B8'} roughness={0.55} />
              </mesh>
            ))}
            {/* Soft golden shimmer curtain inside arch */}
            <mesh
              ref={(el) => {
                portalVeilRefs.current[idx] = el;
              }}
              position={[0, 1.45, 0]}
            >
              <circleGeometry args={[1.04, 24]} />
              <meshBasicMaterial
                color="#FFE8C2"
                transparent
                opacity={0.34}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {/* Floating wooden signpost label */}
            <Html position={[0, 3.85, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
              <div className="portal-signpost">{portal.label}</div>
            </Html>
          </group>
        );
      })}

      {/* Interactive Nailong Citizen NPCs (.glb or HD 2.5D) */}
      {interactions.map((item, idx) => (
        <NailongCitizenNpc
          key={item.id}
          interaction={item}
          index={idx}
          isDone={completedIds.includes(item.id)}
          isNear={nearbyInteractionId === item.id}
          reducedMotion={reducedMotion}
          visualStyle={citizenVisualStyle}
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
