import { Component, type ErrorInfo, type ReactNode, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { InteractionManifestItem, ZoneId, ZoneManifestItem } from '../../content/types';
import { spikeTelemetry, worldInput } from '../controller/inputStore';
import { CharacterController } from './CharacterStandIn';
import { ZoneEnvironment } from './ZoneEnvironment';

interface WorldCanvasProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  completedIds: readonly string[];
  nearbyInteractionId: string | null;
  paused: boolean;
  inputEnabled: boolean;
  reducedMotion: boolean;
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

  const skyColor = zone.id === 'z0-pelataran' ? '#FCEAD8' : '#E7F0E4';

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
          dpr={[1, 1.75]}
          frameloop={paused ? 'never' : 'always'}
          camera={{ fov: 48, near: 0.2, far: 120, position: [0, 6, 13] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <WebGLContextGuard
            onContextLost={onContextLost}
            onContextRestored={onContextRestored}
          />
          <color attach="background" args={[skyColor]} />
          <fog attach="fog" args={[skyColor, 20, 48]} />

          {/* Soft baked-style lighting (zero expensive realtime shadow maps on mobile) */}
          <ambientLight intensity={0.95} color="#FFF8ED" />
          <hemisphereLight args={['#FFE8D6', '#B9C8B7', 0.65]} />
          <directionalLight position={[12, 18, 10]} intensity={0.85} color="#FFF3DC" />

          <ZoneEnvironment
            zone={zone}
            interactions={interactions}
            completedIds={completedIds}
            nearbyInteractionId={nearbyInteractionId}
            reducedMotion={reducedMotion}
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

          <TelemetryProbe />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
