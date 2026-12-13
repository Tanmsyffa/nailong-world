import { Component, type ErrorInfo, type ReactNode, Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import type { CitizenVisualStyle } from '../../services/persistence/storage';
import { spikeTelemetry, worldInput } from '../controller/inputStore';
import { CharacterController } from './CharacterStandIn';
import { SunsetSkyDome } from './SunsetSkyDome';
import { ZoneEnvironment } from './ZoneEnvironment';

interface WorldCanvasProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  completedIds: readonly string[];
  nearbyInteractionId: string | null;
  paused: boolean;
  inputEnabled: boolean;
  reducedMotion: boolean;
  citizenVisualStyle: CitizenVisualStyle;
  onNearbyChange: (id: string | null) => void;
  onSelectHotspot: (id: string) => void;
  onPortalEnter: (targetZoneId: ZoneId) => void;
  onStuckChange: (isStuck: boolean) => void;
  onContextLost: () => void;
  onContextRestored: () => void;
  onFatalError: (message: string) => void;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: (msg: string) => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    this.props.onError(error.message || 'Scene 3D mengalami kendala teknis.');
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Collects real frame-time p95, FPS, draw calls, geometry/texture counts, and JS heap
 * to fill the spike measurement sheet (docs/26-ASSET-REQUIREMENTS-LIST.md §5).
 */
function TelemetryProbe() {
  const { gl } = useThree();
  const samplesRef = useRef<number[]>([]);
  const lastUpdateRef = useRef(0);

  useFrame((state, delta) => {
    const ms = delta * 1000;
    const samples = samplesRef.current;
    samples.push(ms);
    if (samples.length > 90) samples.shift();

    if (state.clock.elapsedTime - lastUpdateRef.current >= 0.5 && samples.length > 0) {
      lastUpdateRef.current = state.clock.elapsedTime;
      const sorted = [...samples].sort((a, b) => a - b);
      const avg = sorted.reduce((acc, v) => acc + v, 0) / sorted.length;
      const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
      const perfMem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;

      spikeTelemetry.fps = avg > 0 ? Math.round(1000 / avg) : 0;
      spikeTelemetry.p95FrameMs = Math.round(p95 * 10) / 10;
      spikeTelemetry.drawCalls = gl.info.render.calls;
      spikeTelemetry.triangles = gl.info.render.triangles;
      spikeTelemetry.geometries = gl.info.memory.geometries;
      spikeTelemetry.textures = gl.info.memory.textures;
      spikeTelemetry.jsHeapMb = perfMem
        ? Math.round((perfMem.usedJSHeapSize / (1024 * 1024)) * 10) / 10
        : null;
    }
  });

  return null;
}

/**
 * Attaches WebGL context lost/restored listeners with proper React effect cleanup
 * so React StrictMode dev double-mount teardown never triggers a false context-lost alert.
 */
function WebGLContextGuard({
  onContextLost,
  onContextRestored,
}: {
  onContextLost: () => void;
  onContextRestored: () => void;
}) {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    let active = true;
    const handleLost = (ev: Event) => {
      if (!active) return;
      ev.preventDefault();
      onContextLost();
    };
    const handleRestored = () => {
      if (!active) return;
      onContextRestored();
    };
    canvas.addEventListener('webglcontextlost', handleLost, false);
    canvas.addEventListener('webglcontextrestored', handleRestored, false);
    return () => {
      active = false;
      canvas.removeEventListener('webglcontextlost', handleLost, false);
      canvas.removeEventListener('webglcontextrestored', handleRestored, false);
    };
  }, [gl, onContextLost, onContextRestored]);

  return null;
}

export function WorldCanvas({
  zone,
  interactions,
  completedIds,
  nearbyInteractionId,
  paused,
  inputEnabled,
  reducedMotion,
  citizenVisualStyle,
  onNearbyChange,
  onSelectHotspot,
  onPortalEnter,
  onStuckChange,
  onContextLost,
  onContextRestored,
  onFatalError,
}: WorldCanvasProps) {
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Pointer drag-to-orbit on canvas background (limited pitch/yaw, non-essential)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!inputEnabled) return;
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !inputEnabled) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    worldInput.cameraYaw -= dx * 0.0055;
    worldInput.cameraPitch = Math.max(0.24, Math.min(0.92, worldInput.cameraPitch + dy * 0.0035));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  useEffect(() => {
    return () => {
      dragRef.current.active = false;
    };
  }, []);

  const zoneLighting: Record<
    ZoneId,
    { fog: string; ambient: string; ambientInt: number; hemiSky: string; hemiGround: string; sun: string }
  > = {
    'z0-pelataran': {
      fog: '#FADAC8',
      ambient: '#FFF4E6',
      ambientInt: 0.92,
      hemiSky: '#FFD8C2',
      hemiGround: '#A8C49E',
      sun: '#FFE4A8',
    },
    'z1-taman-bunga': {
      fog: '#FBE5DC',
      ambient: '#FFFDF5',
      ambientInt: 0.98,
      hemiSky: '#D6ECFA',
      hemiGround: '#A9CE8B',
      sun: '#FFECB8',
    },
    'z2-danau-awan': {
      fog: '#E8E6F7',
      ambient: '#F7F5FF',
      ambientInt: 0.96,
      hemiSky: '#D2E8FF',
      hemiGround: '#B6D5DC',
      sun: '#FFF0D4',
    },
    'z3-hutan-lentera': {
      fog: '#5D526E',
      ambient: '#D2C2DC',
      ambientInt: 0.64,
      hemiSky: '#8F7AA8',
      hemiGround: '#4A684E',
      sun: '#FFB966',
    },
    'z4-kastel-harapan': {
      fog: '#EED0D6',
      ambient: '#FFEFE6',
      ambientInt: 0.88,
      hemiSky: '#E6BEE2',
      hemiGround: '#9AB88A',
      sun: '#FFD59E',
    },
    'z5-puncak-rahasia': {
      fog: '#DFC2CC',
      ambient: '#FCEAE8',
      ambientInt: 0.82,
      hemiSky: '#9884B8',
      hemiGround: '#AC968B',
      sun: '#FFCA7A',
    },
  };
  const lit = zoneLighting[zone.id];

  return (
    <div
      className="world-canvas-wrap"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label={`Tampilan dunia 3D zona ${zone.navigationLabel}`}
    >
      <SceneErrorBoundary onError={onFatalError}>
        <Canvas
          shadows
          dpr={[1, 1.75]}
          frameloop={paused ? 'never' : 'always'}
          camera={{ fov: 48, near: 0.2, far: 170, position: [0, 4.2, 16.5] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: 4, // ACESFilmicToneMapping for warm golden-hour storybook color
            toneMappingExposure: 1.06,
          }}
        >
          <WebGLContextGuard
            onContextLost={onContextLost}
            onContextRestored={onContextRestored}
          />
          <fog attach="fog" args={[lit.fog, 30, 82]} />

          {/* Per-zone storybook lighting with soft real-time directional shadows */}
          <ambientLight intensity={lit.ambientInt} color={lit.ambient} />
          <hemisphereLight args={[lit.hemiSky, lit.hemiGround, 0.72]} />
          <directionalLight
            position={[12, 18, -12]}
            intensity={1.08}
            color={lit.sun}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-20}
            shadow-camera-right={20}
            shadow-camera-top={20}
            shadow-camera-bottom={-20}
            shadow-camera-near={2}
            shadow-camera-far={54}
            shadow-bias={-0.0005}
          />
          <directionalLight position={[-10, 8, 12]} intensity={0.42} color="#F7C8D8" />

          <Suspense fallback={null}>
            <SunsetSkyDome zoneId={zone.id} reducedMotion={reducedMotion} />

            <ZoneEnvironment
              zone={zone}
              interactions={interactions}
              completedIds={completedIds}
              nearbyInteractionId={nearbyInteractionId}
              reducedMotion={reducedMotion}
              citizenVisualStyle={citizenVisualStyle}
              onSelectHotspot={onSelectHotspot}
            />

            <CharacterController
              zone={zone}
              interactions={interactions}
              inputEnabled={inputEnabled}
              reducedMotion={reducedMotion}
              onNearbyChange={onNearbyChange}
              onPortalEnter={onPortalEnter}
              onStuckChange={onStuckChange}
            />
          </Suspense>

          <TelemetryProbe />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
