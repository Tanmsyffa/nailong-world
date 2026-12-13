/**
 * Zero-re-render mutable input & telemetry bridge between DOM HUD and R3F useFrame.
 * Keeps React UI completely decoupled from 60fps scene updates (docs/05 §13, docs/25 §4).
 */
export interface WorldInputState {
  /** Normalized virtual joystick vector [-1..1] */
  joyX: number;
  joyY: number;
  /** Keyboard directional booleans */
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  /** Horizontal orbit yaw offset in radians */
  cameraYaw: number;
  /** Vertical orbit pitch in radians (clamped) */
  cameraPitch: number;
  /** Request an immediate safe respawn to zone spawnPoint */
  respawnRequested: boolean;
  /** Request a joyful jump + heart emote from player Nailong */
  cheerRequested: boolean;
  /** Latest character logical XZ for minimap without React state per frame */
  playerX: number;
  playerZ: number;
  playerFacing: number;
}

export interface SpikeTelemetrySnapshot {
  fps: number;
  p95FrameMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  jsHeapMb: number | null;
  lastZoneLoadMs: number;
  zoneTransitionsCount: number;
}

export const worldInput: WorldInputState = {
  joyX: 0,
  joyY: 0,
  up: false,
  down: false,
  left: false,
  right: false,
  cameraYaw: 0,
  cameraPitch: 0.42,
  respawnRequested: false,
  cheerRequested: false,
  playerX: 0,
  playerZ: 5,
  playerFacing: 0,
};

/**
 * Live mutable XZ positions of every Nailong citizen in the active zone.
 * Updated at 60fps by roaming/approaching NPCs without React re-renders,
 * so player collision, hotspot proximity, and minimap stay 100% synced!
 */
export const npcLivePositions = new Map<string, { x: number; z: number }>();

export const spikeTelemetry: SpikeTelemetrySnapshot = {
  fps: 0,
  p95FrameMs: 0,
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
  jsHeapMb: null,
  lastZoneLoadMs: 0,
  zoneTransitionsCount: 0,
};

export function resetMovementInputs(): void {
  worldInput.joyX = 0;
  worldInput.joyY = 0;
  worldInput.up = false;
  worldInput.down = false;
  worldInput.left = false;
  worldInput.right = false;
}

export function getIntentVector(): { x: number; z: number } {
  const kbX = (worldInput.right ? 1 : 0) - (worldInput.left ? 1 : 0);
  const kbZ = (worldInput.down ? 1 : 0) - (worldInput.up ? 1 : 0);

  let x = worldInput.joyX + kbX;
  let z = worldInput.joyY + kbZ;
  const len = Math.hypot(x, z);
  if (len > 1) {
    x /= len;
    z /= len;
  }
  return { x, z };
}
