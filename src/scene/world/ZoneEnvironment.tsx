import { useEffect, useMemo, useRef, useState } from 'react';
import { Html, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ZONE_BANTER_SCRIPTS } from '../../content/citizenBanter';
import { isZoneUnlocked } from '../../content/spike-manifest';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import { ZONE_LAYOUTS } from '../../content/zoneLayouts';
import type { CitizenVisualStyle } from '../../services/persistence/storage';
import { GlbModel } from './GlbModel';
import { NailongCitizenNpc } from './NailongCitizenNpc';
import { createSoftGlowTexture, createWaterTexture } from './proceduralTextures';

interface ZoneEnvironmentProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  completedIds: readonly string[];
  nearbyInteractionId: string | null;
  reducedMotion: boolean;
  citizenVisualStyle: CitizenVisualStyle;
  onSelectHotspot: (interactionId: string) => void;
}

const GROUND_TINT: Record<ZoneId, string> = {
  'z0-pelataran': '#FFF8F0',
  'z1-taman-bunga': '#F6FFEC',
  'z2-danau-awan': '#EFF7F0',
  'z3-hutan-lentera': '#6D9264',
  'z4-kastel-harapan': '#F7F0E6',
  'z5-puncak-rahasia': '#FBECE2',
};

const APRON_COLOR: Record<ZoneId, string> = {
  'z0-pelataran': '#8FA584',
  'z1-taman-bunga': '#8CA575',
  'z2-danau-awan': '#DBE3ED',
  'z3-hutan-lentera': '#33483B',
  'z4-kastel-harapan': '#A3B8AD',
  'z5-puncak-rahasia': '#F5E9D6',
};

/**
 * Rich painterly fantasy environment tailored per zone:
 * - Distinct ground layout, paths, water/moat, cloud banks, and border treatment per map.
 * - All solid props come 1:1 from ZONE_LAYOUTS (synced with collision).
 * - Explicit Three.js geometry/material/texture cleanup on zone unmount (ADR-013, QA-W07).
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
  const banterScript = ZONE_BANTER_SCRIPTS[zone.id];
  const [banterStep, setBanterStep] = useState(0);

  // Cycle ambient Nailong-to-Nailong banter calmly every 4.2s (paused under reducedMotion)
  useEffect(() => {
    setBanterStep(0);
    if (reducedMotion || banterScript.length === 0) return;
    const id = window.setInterval(() => {
      setBanterStep((prev) => (prev + 1) % (banterScript.length + 1));
    }, 4200);
    return () => window.clearInterval(id);
  }, [zone.id, reducedMotion, banterScript.length]);

  const activeBanter =
    !reducedMotion && banterStep < banterScript.length ? banterScript[banterStep] : null;

  const interactionPosMap = useMemo(() => {
    const map = new Map<string, [number, number]>();
    for (const it of interactions) {
      map.set(it.id, [it.position[0], it.position[2]]);
    }
    return map;
  }, [interactions]);

  // Seamless HD meadow & cobblestone textures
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

    const cobbleVert = cobbleRaw.clone();
    cobbleVert.wrapS = THREE.RepeatWrapping;
    cobbleVert.wrapT = THREE.RepeatWrapping;
    cobbleVert.repeat.set(1.5, 5.6);
    cobbleVert.anisotropy = 8;
    cobbleVert.colorSpace = THREE.SRGBColorSpace;
    cobbleVert.needsUpdate = true;

    const cobbleHoriz = cobbleRaw.clone();
    cobbleHoriz.wrapS = THREE.RepeatWrapping;
    cobbleHoriz.wrapT = THREE.RepeatWrapping;
    cobbleHoriz.repeat.set(5.2, 1.3);
    cobbleHoriz.anisotropy = 8;
    cobbleHoriz.colorSpace = THREE.SRGBColorSpace;
    cobbleHoriz.needsUpdate = true;

    const cobbleCourt = cobbleRaw.clone();
    cobbleCourt.wrapS = THREE.RepeatWrapping;
    cobbleCourt.wrapT = THREE.RepeatWrapping;
    cobbleCourt.repeat.set(4.5, 3.2);
    cobbleCourt.anisotropy = 8;
    cobbleCourt.colorSpace = THREE.SRGBColorSpace;
    cobbleCourt.needsUpdate = true;

    const cobbleRound = cobbleRaw.clone();
    cobbleRound.wrapS = THREE.RepeatWrapping;
    cobbleRound.wrapT = THREE.RepeatWrapping;
    cobbleRound.repeat.set(3.2, 3.2);
    cobbleRound.anisotropy = 8;
    cobbleRound.colorSpace = THREE.SRGBColorSpace;
    cobbleRound.needsUpdate = true;

    return {
      meadow,
      cobbleVert,
      cobbleHoriz,
      cobbleCourt,
      cobbleRound,
      water: createWaterTexture(5),
      glow: createSoftGlowTexture(),
    };
  }, [meadowRaw, cobbleRaw]);

  useEffect(() => {
    return () => {
      textures.meadow.dispose();
      textures.cobbleVert.dispose();
      textures.cobbleHoriz.dispose();
      textures.cobbleCourt.dispose();
      textures.cobbleRound.dispose();
      textures.water.dispose();
      textures.glow.dispose();
    };
  }, [textures]);

  useEffect(() => {
    const group = terrainRef.current;
    return () => {
      if (!group) return;
      group.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.InstancedMesh ||
          obj instanceof THREE.Points
        ) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, [zone.id]);

  // Magical fireflies / golden dust motes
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
    if (zone.id === 'z2-danau-awan' || zone.id === 'z4-kastel-harapan') {
      textures.water.offset.x = (textures.water.offset.x + delta * 0.028) % 1;
      textures.water.offset.y = (textures.water.offset.y + delta * 0.014) % 1;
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

  // Outer soft cloud pillows ONLY on sky-altitude zones (z0, z1, z3, z4 showcase their Nano Banana painted hills cleanly!)
  const valleyHills = useMemo(() => {
    if (zone.id === 'z2-danau-awan' || zone.id === 'z5-puncak-rahasia') {
      return [
        { pos: [-24, -0.4, -22] as [number, number, number], scale: [12, 3.6, 10] as [number, number, number], color: '#FFF8F3' },
        { pos: [25, -0.4, -20] as [number, number, number], scale: [13, 3.8, 11] as [number, number, number], color: '#F9F4FB' },
        { pos: [-26, -0.6, 12] as [number, number, number], scale: [11, 3.2, 11] as [number, number, number], color: '#FFF8F3' },
        { pos: [26, -0.5, 14] as [number, number, number], scale: [12, 3.4, 10] as [number, number, number], color: '#FBF5F2' },
        { pos: [0, -0.6, -28] as [number, number, number], scale: [16, 4.2, 10] as [number, number, number], color: '#FFFDFB' },
      ];
    }
    return [];
  }, [zone.id]);

  // Z3 stepping stone positions
  const forestSteppingStones = useMemo(
    () => [
      [0, 8.2],
      [0.4, 6.1],
      [-0.6, 4.1],
      [2.2, 2.5],
      [3.5, 0.2],
      [4.0, -2.0],
      [-2.4, 2.8],
      [-4.2, 1.4],
      [-6.8, 2.8],
      [-9.5, 4.0],
    ],
    [],
  );

  return (
    <group name={`ZONE_${zone.id}`}>
      {/* Per-Zone Ground Surface, Pathways, Moat Water & Horizon Hills */}
      <group ref={terrainRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} name="SM_GROUND" receiveShadow>
          <circleGeometry args={[18.5, 48]} />
          <meshStandardMaterial
            map={textures.meadow}
            color={GROUND_TINT[zone.id]}
            roughness={0.9}
            metalness={0.02}
          />
        </mesh>

        {/* Outer valley / cloud sea apron reaching cleanly past the r=90 skybox cylinder */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} name="SM_VALLEY_FLOOR">
          <ringGeometry args={[17.8, 96, 48]} />
          <meshStandardMaterial color={APRON_COLOR[zone.id]} roughness={0.96} />
        </mesh>

        {/* Outer hills / cloud banks */}
        {valleyHills.map((h, i) => (
          <mesh key={i} position={h.pos} scale={h.scale}>
            <sphereGeometry args={[1, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={h.color} roughness={0.94} />
          </mesh>
        ))}

        {/* Z0 Pelataran: Grand hub plaza + properly proportioned cobblestone paths */}
        {zone.id === 'z0-pelataran' && (
          <group position={[0, 0.025, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 1]} receiveShadow>
              <circleGeometry args={[4.6, 36]} />
              <meshStandardMaterial map={textures.cobbleRound} roughness={0.86} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 7]} receiveShadow>
              <planeGeometry args={[3.4, 13.5]} />
              <meshStandardMaterial map={textures.cobbleVert} roughness={0.86} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.5, 0.005, 2.4]} receiveShadow>
              <planeGeometry args={[11.5, 2.8]} />
              <meshStandardMaterial map={textures.cobbleHoriz} roughness={0.86} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6.5, 0.005, 2.4]} receiveShadow>
              <planeGeometry args={[11.5, 2.8]} />
              <meshStandardMaterial map={textures.cobbleHoriz} roughness={0.86} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -6.5]} receiveShadow>
              <planeGeometry args={[2.8, 12.2]} />
              <meshStandardMaterial map={textures.cobbleVert} roughness={0.86} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            {/* Stepping stones toward Gazebo & Kastel Harapan */}
            {[
              [4.2, -0.4],
              [5.8, -1.6],
              [7.2, -2.6],
              [3.0, 6.2],
              [4.8, 8.2],
            ].map(([sx, sz], i) => (
              <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[sx, 0.008, sz]} receiveShadow>
                <circleGeometry args={[0.92, 16]} />
                <meshStandardMaterial map={textures.cobbleRound} roughness={0.86} polygonOffset polygonOffsetFactor={-1} />
              </mesh>
            ))}
          </group>
        )}

        {/* Z1 Taman Bunga: Circular gazebo walk & soft warm flower-bed soil rings */}
        {zone.id === 'z1-taman-bunga' && (
          <group position={[0, 0.02, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} receiveShadow>
              <ringGeometry args={[3.0, 5.2, 40]} />
              <meshStandardMaterial map={textures.cobbleRound} roughness={0.86} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8.6, 0.004, 2.5]} receiveShadow>
              <planeGeometry args={[8.5, 2.6]} />
              <meshStandardMaterial map={textures.cobbleHoriz} roughness={0.86} />
            </mesh>
            {/* Warm flower bed rings */}
            {[
              [-7.5, 1.5, 2.2],
              [6.8, -2.2, 2.0],
              [2.6, -6.8, 2.3],
            ].map(([fx, fz, fr], i) => (
              <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[fx, 0.003, fz]}>
                <circleGeometry args={[fr, 20]} />
                <meshStandardMaterial color="#D9C1A7" roughness={0.94} />
              </mesh>
            ))}
          </group>
        )}

        {/* Z2 Danau Awan: Shimmering cloud-lake, cobble shores, wooden dock & cloud billows */}
        {zone.id === 'z2-danau-awan' && (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 1.5]}>
              <circleGeometry args={[12.0, 48]} />
              <meshStandardMaterial
                map={textures.water}
                roughness={0.18}
                metalness={0.22}
                emissive="#A4CCE6"
                emissiveIntensity={0.14}
              />
            </mesh>
            {/* Stone landings at bridge approaches */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.8, 0.055, 1.5]}>
              <circleGeometry args={[3.9, 24]} />
              <meshStandardMaterial map={textures.cobbleRound} roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.8, 0.055, 1.5]}>
              <circleGeometry args={[3.9, 24]} />
              <meshStandardMaterial map={textures.cobbleRound} roughness={0.88} />
            </mesh>
            {/* Wooden lakeside pier beside Nailong Duyung */}
            <group position={[-7.2, 0.14, -0.4]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[2.6, 0.14, 2.2]} />
                <meshStandardMaterial color="#B5825B" roughness={0.84} />
              </mesh>
              {[-1.1, 1.1].map((px) =>
                [-0.9, 0.9].map((pz) => (
                  <mesh key={`${px}_${pz}`} position={[px, -0.1, pz]}>
                    <cylinderGeometry args={[0.1, 0.12, 0.35, 8]} />
                    <meshStandardMaterial color="#7D533B" roughness={0.88} />
                  </mesh>
                )),
              )}
            </group>
            {/* Fluffy cloud banks circling the cloud lake */}
            {[
              [-11.5, 0.5, -5.5, 2.4],
              [11.8, 0.4, -4.8, 2.6],
              [0, 0.3, -11.4, 3.2],
              [-7.5, 0.35, -10.4, 2.3],
              [8.2, 0.35, -9.8, 2.2],
              [-12.8, 0.45, 7.6, 2.4],
              [12.8, 0.45, 7.4, 2.3],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} position={[x, y, z]} scale={[1.6, 0.55, 1.2]}>
                <sphereGeometry args={[r, 14, 10]} />
                <meshBasicMaterial color="#FFF8F4" transparent opacity={0.82} />
              </mesh>
            ))}
          </group>
        )}

        {/* Z3 Hutan Lentera: Mossy stepping stones winding around the Great Tree */}
        {zone.id === 'z3-hutan-lentera' && (
          <group position={[0, 0.025, 0]}>
            {forestSteppingStones.map(([sx, sz], i) => (
              <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[sx, 0, sz]}>
                <circleGeometry args={[0.88, 16]} />
                <meshStandardMaterial map={textures.cobbleRound} color="#D8CFC2" roughness={0.88} />
              </mesh>
            ))}
          </group>
        )}

        {/* Z4 Kastel Harapan: Royal moat channel under bridge + wide ceremonial courtyard */}
        {zone.id === 'z4-kastel-harapan' && (
          <group>
            {/* Shimmering royal moat canal crossing underneath the stone bridge */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 4.2]}>
              <planeGeometry args={[28.5, 4.8]} />
              <meshStandardMaterial
                map={textures.water}
                roughness={0.18}
                metalness={0.2}
                emissive="#8CC4E2"
                emissiveIntensity={0.14}
              />
            </mesh>
            {/* Stone embankment curbs along canal banks */}
            <mesh position={[0, 0.09, 1.78]}>
              <boxGeometry args={[28, 0.14, 0.36]} />
              <meshStandardMaterial color="#DFD3C5" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.09, 6.62]}>
              <boxGeometry args={[28, 0.14, 0.36]} />
              <meshStandardMaterial color="#DFD3C5" roughness={0.86} />
            </mesh>
            {/* Grand forecourt plaza & south entrance path */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, -2.6]} receiveShadow>
              <planeGeometry args={[12.5, 8.2]} />
              <meshStandardMaterial map={textures.cobbleCourt} roughness={0.84} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 10.6]} receiveShadow>
              <planeGeometry args={[4.4, 7.6]} />
              <meshStandardMaterial map={textures.cobbleVert} roughness={0.84} />
            </mesh>
          </group>
        )}

        {/* Z5 Puncak Rahasia: Elevated sandstone sanctuary plateau & surrounding sea of clouds */}
        {zone.id === 'z5-puncak-rahasia' && (
          <group>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[12.8, 13.4, 0.12, 48]} />
              <meshStandardMaterial map={textures.cobbleRound} color="#F7EBDD" roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[12.85, 0.24, 10, 48]} />
              <meshStandardMaterial color="#E6D6C4" roughness={0.86} />
            </mesh>
            {/* Mountain summit clouds drifting around the terrace rim */}
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              const dist = 15.2 + (i % 2) * 1.4;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(a) * dist, -0.25 + (i % 3) * 0.25, Math.sin(a) * dist]}
                  scale={[2.2, 0.72, 1.7]}
                >
                  <sphereGeometry args={[2.1, 14, 10]} />
                  <meshBasicMaterial color="#FFF6F0" transparent opacity={0.84} />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Soft round glowing fireflies (radial orb sprite, zero square pixels!) */}
        <points ref={motesRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[motePositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            map={textures.glow}
            color={zone.id === 'z3-hutan-lentera' ? '#FFE27A' : '#FFF2B8'}
            size={zone.id === 'z3-hutan-lentera' ? 0.52 : 0.36}
            transparent
            opacity={0.85}
            alphaTest={0.02}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            sizeAttenuation
          />
        </points>
      </group>

      {/* Per-zone Perimeter Architecture */}
      {(zone.id === 'z0-pelataran' || zone.id === 'z1-taman-bunga' || zone.id === 'z4-kastel-harapan') && (
        <WoodenFenceRing radius={layout.playableRadius + 0.65} count={32} />
      )}
      {zone.id === 'z3-hutan-lentera' && (
        <ForestPerimeterRing radius={layout.playableRadius + 1.5} count={16} />
      )}

      {/* ALL Zone Props rendered directly from ZONE_LAYOUTS (1:1 synced with colliders!) */}
      <group name={`GLB_SET_${zone.id}`}>
        {layout.props.map((p) => {
          const rotY = p.rotationY ?? 0;
          const sc = p.scale ?? 1;
          const lanternGlowPos: [number, number, number] | null =
            p.kind === 'wooden-lantern'
              ? [
                  p.position[0] + Math.cos(rotY) * 0.88 * sc,
                  p.position[1] + 2.34 * sc,
                  p.position[2] - Math.sin(rotY) * 0.88 * sc,
                ]
              : p.kind === 'mushroom-lamp'
                ? [p.position[0], p.position[1] + 0.72 * sc, p.position[2]]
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
                  <sphereGeometry args={[(p.kind === 'mushroom-lamp' ? 0.48 : 0.42) * sc, 12, 10]} />
                  <meshBasicMaterial
                    color="#FFD97D"
                    transparent
                    opacity={zone.id === 'z3-hutan-lentera' ? 0.26 : 0.15}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* Celebratory floating pastel balloons in Puncak Rahasia */}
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
        const targetUnlocked = isZoneUnlocked(portal.targetZoneId, completedIds);
        return (
          <group
            key={portal.id}
            position={portal.position}
            rotation={[0, angleToCenter, 0]}
            name={`PORTAL_${portal.id}`}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
              <ringGeometry args={[1.15, 1.68, 32]} />
              <meshBasicMaterial
                color={targetUnlocked ? '#9A4A66' : '#8C8394'}
                side={THREE.DoubleSide}
                transparent
                opacity={0.82}
              />
            </mesh>
            <mesh position={[-1.15, 1.25, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.16, 2.5, 10]} />
              <meshStandardMaterial color="#8B5E43" roughness={0.85} />
            </mesh>
            <mesh position={[1.15, 1.25, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.16, 2.5, 10]} />
              <meshStandardMaterial color="#8B5E43" roughness={0.85} />
            </mesh>
            <mesh position={[0, 2.45, 0]} castShadow>
              <torusGeometry args={[1.15, 0.14, 10, 24, Math.PI]} />
              <meshStandardMaterial color="#A87454" roughness={0.82} />
            </mesh>
            {[-0.85, 0, 0.85].map((fx, fi) => (
              <mesh key={fi} position={[fx, 2.52 + (fi === 1 ? 0.98 : 0.65), 0.12]}>
                <dodecahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial
                  color={!targetUnlocked ? '#C8C0C6' : fi === 1 ? '#F4E5B2' : '#E8A8B8'}
                  roughness={0.55}
                />
              </mesh>
            ))}
            <mesh
              ref={(el) => {
                portalVeilRefs.current[idx] = el;
              }}
              position={[0, 1.45, 0]}
            >
              <circleGeometry args={[1.04, 24]} />
              <meshBasicMaterial
                color={targetUnlocked ? '#FFE8B8' : '#C7C1CC'}
                transparent
                opacity={targetUnlocked ? 0.16 : 0.12}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <Html position={[0, 3.85, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
              <div className="portal-signpost">
                {targetUnlocked ? portal.label : `Terkunci · ${portal.label.replace(/^Menuju\s+/i, '')}`}
              </div>
            </Html>
          </group>
        );
      })}

      {/* Living Interactive Nailong Citizens: roaming, approaching, and chatting pairs */}
      {interactions.map((item, idx) => {
        const isSpeaker = activeBanter?.speakerId === item.id;
        const isListener = activeBanter?.listenerId === item.id;
        const peerId = isSpeaker
          ? activeBanter.listenerId
          : isListener
            ? activeBanter.speakerId
            : null;
        return (
          <NailongCitizenNpc
            key={item.id}
            interaction={item}
            index={idx}
            isDone={completedIds.includes(item.id)}
            isNear={nearbyInteractionId === item.id}
            reducedMotion={reducedMotion}
            visualStyle={citizenVisualStyle}
            banterText={isSpeaker ? activeBanter.text : null}
            chatPeerId={peerId}
            fallbackPeerPos={peerId ? interactionPosMap.get(peerId) ?? null : null}
            onSelect={onSelectHotspot}
          />
        );
      })}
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
          scale={1.2}
        />
      ))}
    </group>
  );
}

function ForestPerimeterRing({ radius, count }: { radius: number; count: number }) {
  const items: Array<{ pos: [number, number, number]; rotY: number; scale: number }> = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    items.push({
      pos: [Math.cos(a) * radius, 0, Math.sin(a) * radius],
      rotY: a * 1.7,
      scale: 1.25 + (i % 3) * 0.16,
    });
  }
  return (
    <group name="GLB_FOREST_BORDER">
      {items.map((item, i) => (
        <GlbModel
          key={i}
          path="/assets/3d/props/fantasy-tree.glb"
          position={item.pos}
          rotation={[0, item.rotY, 0]}
          scale={item.scale}
        />
      ))}
    </group>
  );
}
