import type { ZoneId } from './types';

export type PropKind =
  | 'gazebo-pink'
  | 'wooden-lantern'
  | 'fantasy-tree'
  | 'flower-cluster'
  | 'stone-bridge'
  | 'fantasy-castle'
  | 'floating-island'
  | 'wooden-fence'
  | 'park-bench'
  | 'picnic-spot'
  | 'wooden-signpost'
  | 'flower-arch'
  | 'shrub-bush'
  | 'mossy-boulder'
  | 'lily-pad'
  | 'mushroom-lamp'
  | 'stone-fountain'
  | 'celebration-table';

export interface ZonePropPlacement {
  id: string;
  kind: PropKind;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Optional circle collider radius (auto-derived if omitted for solid props) */
  colliderRadius?: number;
  /** Optional axis-aligned box collider half-extents [hx, hz] */
  colliderBox?: [number, number];
  /** Set false for non-blocking decorative items (flowers, lily pads, distant sky props) */
  solid?: boolean;
}

export interface WalkableBridgeSpec {
  id: string;
  centerX: number;
  centerZ: number;
  /** Length along bridge walk axis */
  length: number;
  /** Walkable deck half-width */
  halfWidth: number;
  /** Rail thickness on each side */
  railThickness: number;
  /** Arch height at bridge center */
  archHeight: number;
  /** Base Y offset */
  baseY: number;
  /** 'x' means bridge runs along X axis; 'z' means bridge runs along Z axis */
  axis: 'x' | 'z';
}

export interface ZonePhysicalLayout {
  playableRadius: number;
  props: ZonePropPlacement[];
  bridges: WalkableBridgeSpec[];
}

export interface CircleCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
}

export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Default solid collision footprint per prop kind (base scale = 1).
 * Because every placed prop derives its collider directly from here,
 * NO visible solid prop can ever be walked through.
 */
const DEFAULT_PROP_RADIUS: Partial<Record<PropKind, number>> = {
  'gazebo-pink': 2.55,
  'wooden-lantern': 0.42,
  'fantasy-tree': 0.72,
  'wooden-fence': 0.65,
  'park-bench': 0.95,
  'wooden-signpost': 0.36,
  'shrub-bush': 0.78,
  'mossy-boulder': 0.72,
  'mushroom-lamp': 0.42,
  'stone-fountain': 1.75,
  'celebration-table': 1.15,
};

export const ZONE_LAYOUTS: Record<ZoneId, ZonePhysicalLayout> = {
  'z0-pelataran': {
    playableRadius: 15.2,
    bridges: [],
    props: [
      { id: 'z0-gazebo', kind: 'gazebo-pink', position: [8.8, 0, -3.8], scale: 1.08, colliderRadius: 2.85 },
      // Furniture & landmarks
      { id: 'z0-bench-e', kind: 'park-bench', position: [5.4, 0, 1.5], rotationY: -1.15, colliderRadius: 0.95 },
      { id: 'z0-bench-sw', kind: 'park-bench', position: [-6.4, 0, 6.4], rotationY: 0.62, colliderRadius: 0.95 },
      { id: 'z0-picnic', kind: 'picnic-spot', position: [-7.2, 0, -6.2], rotationY: 0.35, solid: false },
      { id: 'z0-signpost', kind: 'wooden-signpost', position: [-2.8, 0, 4.4], rotationY: 0.48 },
      // Lantern posts
      { id: 'z0-lan-1', kind: 'wooden-lantern', position: [-5.2, 0, 5.2], rotationY: 0.4 },
      { id: 'z0-lan-2', kind: 'wooden-lantern', position: [3.8, 0, 6.2], rotationY: -2.5 },
      { id: 'z0-lan-3', kind: 'wooden-lantern', position: [-4.5, 0, -7.8], rotationY: 0.8 },
      { id: 'z0-lan-4', kind: 'wooden-lantern', position: [5.2, 0, -8.2], rotationY: -2.1 },
      // Canopy trees & anchoring shrubs
      { id: 'z0-tree-1', kind: 'fantasy-tree', position: [-10.2, 0, -7.2], scale: 1.35 },
      { id: 'z0-tree-2', kind: 'fantasy-tree', position: [10.2, 0, -10.8], scale: 1.25 },
      { id: 'z0-tree-3', kind: 'fantasy-tree', position: [-11.5, 0, 8.6], scale: 1.18 },
      { id: 'z0-tree-4', kind: 'fantasy-tree', position: [11.6, 0, 6.8], scale: 1.22 },
      { id: 'z0-shrub-1', kind: 'shrub-bush', position: [-11.8, 0, -3.4], scale: 1.15 },
      { id: 'z0-shrub-2', kind: 'shrub-bush', position: [12.0, 0, -6.6], scale: 1.1 },
      { id: 'z0-shrub-3', kind: 'shrub-bush', position: [-5.6, 0, -11.6], scale: 1.05 },
      { id: 'z0-shrub-4', kind: 'shrub-bush', position: [5.8, 0, -11.6], scale: 1.05 },
      { id: 'z0-shrub-5', kind: 'shrub-bush', position: [-10.2, 0, 10.6], scale: 1.05 },
      { id: 'z0-shrub-6', kind: 'shrub-bush', position: [10.4, 0, 10.2], scale: 1.1 },
      { id: 'z0-boulder-1', kind: 'mossy-boulder', position: [-9.2, 0, -9.8], scale: 0.95 },
      // Flowers
      { id: 'z0-fl-1', kind: 'flower-cluster', position: [-3.5, 0, 7.2], rotationY: 0.3, scale: 1.35, solid: false },
      { id: 'z0-fl-2', kind: 'flower-cluster', position: [3.2, 0, 8.8], rotationY: 1.4, scale: 1.35, solid: false },
      { id: 'z0-fl-3', kind: 'flower-cluster', position: [-7.4, 0, 4.8], rotationY: 2.2, scale: 1.4, solid: false },
      { id: 'z0-fl-4', kind: 'flower-cluster', position: [6.4, 0, 2.2], rotationY: 3.1, scale: 1.35, solid: false },
      { id: 'z0-fl-5', kind: 'flower-cluster', position: [-2.2, 0, -5.6], rotationY: 4.0, scale: 1.3, solid: false },
      { id: 'z0-fl-6', kind: 'flower-cluster', position: [4.8, 0, -9.8], rotationY: 5.1, scale: 1.35, solid: false },
      { id: 'z0-fl-7', kind: 'flower-cluster', position: [-8.5, 0, -2.0], rotationY: 1.9, scale: 1.45, solid: false },
      { id: 'z0-fl-8', kind: 'flower-cluster', position: [8.8, 0, 4.2], rotationY: 0.7, scale: 1.4, solid: false },
    ],
  },

  'z1-taman-bunga': {
    playableRadius: 15.2,
    bridges: [],
    props: [
      { id: 'z1-gazebo', kind: 'gazebo-pink', position: [0, 0, 0], scale: 1.05, colliderRadius: 2.8 },
      // Botanical trellises & garden furniture
      { id: 'z1-arch-e', kind: 'flower-arch', position: [9.4, 0, 2.5], rotationY: Math.PI / 2, scale: 1.05, solid: false },
      { id: 'z1-arch-w', kind: 'flower-arch', position: [-6.6, 0, 5.2], rotationY: -0.45, scale: 1.05, solid: false },
      { id: 'z1-bench-n', kind: 'park-bench', position: [3.4, 0, -8.2], rotationY: -0.35, colliderRadius: 0.95 },
      { id: 'z1-bench-w', kind: 'park-bench', position: [-8.8, 0, -0.6], rotationY: 1.42, colliderRadius: 0.95 },
      { id: 'z1-picnic', kind: 'picnic-spot', position: [6.8, 0, -4.4], rotationY: -0.5, solid: false },
      { id: 'z1-signpost', kind: 'wooden-signpost', position: [8.6, 0, -0.8], rotationY: 1.8 },
      // Lanterns & canopy
      { id: 'z1-lan-1', kind: 'wooden-lantern', position: [5.6, 0, 4.2], rotationY: -2.2 },
      { id: 'z1-lan-2', kind: 'wooden-lantern', position: [-6.4, 0, -3.5], rotationY: 0.6 },
      { id: 'z1-lan-3', kind: 'wooden-lantern', position: [0.5, 0, -8.8], rotationY: 1.5 },
      { id: 'z1-tree-1', kind: 'fantasy-tree', position: [-10.5, 0, -8.5], scale: 1.3 },
      { id: 'z1-tree-2', kind: 'fantasy-tree', position: [10.2, 0, -9.2], scale: 1.25 },
      { id: 'z1-tree-3', kind: 'fantasy-tree', position: [-9.5, 0, 9.2], scale: 1.2 },
      { id: 'z1-tree-4', kind: 'fantasy-tree', position: [10.8, 0, 8.8], scale: 1.15 },
      // Garden edge shrubs
      { id: 'z1-shrub-1', kind: 'shrub-bush', position: [-12.0, 0, -4.5], scale: 1.2 },
      { id: 'z1-shrub-2', kind: 'shrub-bush', position: [-11.8, 0, 4.8], scale: 1.15 },
      { id: 'z1-shrub-3', kind: 'shrub-bush', position: [-4.5, 0, -11.8], scale: 1.1 },
      { id: 'z1-shrub-4', kind: 'shrub-bush', position: [5.4, 0, -11.5], scale: 1.15 },
      { id: 'z1-shrub-5', kind: 'shrub-bush', position: [11.8, 0, -4.0], scale: 1.1 },
      { id: 'z1-shrub-6', kind: 'shrub-bush', position: [3.2, 0, 11.8], scale: 1.2 },
      ...[
        [-4.2, 5.5], [4.8, 6.4], [-7.8, 1.5], [6.8, -2.2],
        [-3.4, -7.8], [3.6, -8.2], [-8.4, -4.8], [8.2, 3.8],
        [-2.8, 8.8], [7.2, -6.5], [-6.5, 6.8], [2.5, 4.2],
        [-1.8, -4.6], [4.4, 1.8], [-5.2, -9.4], [0.8, 9.8],
      ].map(([x, z], i): ZonePropPlacement => ({
        id: `z1-fl-${i}`,
        kind: 'flower-cluster',
        position: [x, 0, z],
        rotationY: i * 0.85,
        scale: 1.55,
        solid: false,
      })),
    ],
  },

  'z2-danau-awan': {
    playableRadius: 14.8,
    bridges: [
      {
        id: 'BRIDGE_Z2',
        centerX: 0,
        centerZ: 1.5,
        length: 11.4,
        halfWidth: 1.85,
        railThickness: 0.42,
        archHeight: 1.18,
        baseY: 0.1,
        axis: 'x',
      },
    ],
    props: [
      { id: 'z2-bridge', kind: 'stone-bridge', position: [0, 0.1, 1.5], scale: 1.35, solid: false },
      { id: 'z2-bench-w', kind: 'park-bench', position: [-9.2, 0, 4.2], rotationY: 1.85, colliderRadius: 0.95 },
      { id: 'z2-bench-e', kind: 'park-bench', position: [7.2, 0, -6.2], rotationY: -0.75, colliderRadius: 0.95 },
      { id: 'z2-signpost', kind: 'wooden-signpost', position: [6.8, 0, 8.2], rotationY: -0.4 },
      { id: 'z2-lan-1', kind: 'wooden-lantern', position: [-6.8, 0, 6.2], rotationY: 0.5 },
      { id: 'z2-lan-2', kind: 'wooden-lantern', position: [6.8, 0, 6.2], rotationY: -2.5 },
      { id: 'z2-lan-3', kind: 'wooden-lantern', position: [-6.8, 0, -3.6], rotationY: 0.9 },
      { id: 'z2-lan-4', kind: 'wooden-lantern', position: [6.8, 0, -3.6], rotationY: -2.1 },
      { id: 'z2-tree-1', kind: 'fantasy-tree', position: [-10.8, 0, 7.8], scale: 1.25 },
      { id: 'z2-tree-2', kind: 'fantasy-tree', position: [11.4, 0, 6.4], scale: 1.22 },
      // Lakeside boulders & shrubs framing the cloud shoreline
      { id: 'z2-boulder-1', kind: 'mossy-boulder', position: [-10.6, 0, -2.6], scale: 1.2 },
      { id: 'z2-boulder-2', kind: 'mossy-boulder', position: [10.6, 0, -2.8], scale: 1.15 },
      { id: 'z2-boulder-3', kind: 'mossy-boulder', position: [0, 0, -11.2], scale: 1.3 },
      { id: 'z2-boulder-4', kind: 'mossy-boulder', position: [-6.4, 0, -9.8], scale: 1.05 },
      { id: 'z2-shrub-1', kind: 'shrub-bush', position: [-11.5, 0, 1.5], scale: 1.1 },
      { id: 'z2-shrub-2', kind: 'shrub-bush', position: [11.6, 0, 1.8], scale: 1.1 },
      { id: 'z2-shrub-3', kind: 'shrub-bush', position: [-3.2, 0, 11.5], scale: 1.15 },
      { id: 'z2-shrub-4', kind: 'shrub-bush', position: [3.2, 0, 11.5], scale: 1.15 },
      // Floating sky islands & lily pads on the water
      { id: 'z2-island-1', kind: 'floating-island', position: [-14, 7.5, -16], scale: 0.85, solid: false },
      { id: 'z2-island-2', kind: 'floating-island', position: [14, 8.6, -15], scale: 0.78, solid: false },
      { id: 'z2-island-3', kind: 'floating-island', position: [0, 10.4, -22], scale: 0.9, solid: false },
      ...[
        [-3.2, -3.6], [3.6, -4.2], [-4.2, 5.8], [4.0, 5.4], [0.2, -6.4], [-5.8, -1.6], [5.8, -1.8],
      ].map(([x, z], i): ZonePropPlacement => ({
        id: `z2-lily-${i}`,
        kind: 'lily-pad',
        position: [x, 0.055, z],
        rotationY: i * 1.1,
        scale: 1.05,
        solid: false,
      })),
      { id: 'z2-fl-1', kind: 'flower-cluster', position: [-5.2, 0, 8.4], scale: 1.4, solid: false },
      { id: 'z2-fl-2', kind: 'flower-cluster', position: [5.2, 0, 8.4], scale: 1.4, solid: false },
      { id: 'z2-fl-3', kind: 'flower-cluster', position: [-8.4, 0, 3.8], scale: 1.3, solid: false },
      { id: 'z2-fl-4', kind: 'flower-cluster', position: [8.4, 0, 3.8], scale: 1.3, solid: false },
    ],
  },

  'z3-hutan-lentera': {
    playableRadius: 14.8,
    bridges: [],
    props: [
      { id: 'z3-tree-0', kind: 'fantasy-tree', position: [0, 0, 0], scale: 1.5, colliderRadius: 1.1 },
      { id: 'z3-tree-1', kind: 'fantasy-tree', position: [-8.5, 0, -6.5], scale: 1.38 },
      { id: 'z3-tree-2', kind: 'fantasy-tree', position: [8.5, 0, -6.8], scale: 1.34 },
      { id: 'z3-tree-3', kind: 'fantasy-tree', position: [-9.5, 0, 5.2], scale: 1.28 },
      { id: 'z3-tree-4', kind: 'fantasy-tree', position: [9.2, 0, 5.8], scale: 1.3 },
      { id: 'z3-tree-5', kind: 'fantasy-tree', position: [0, 0, -10.8], scale: 1.42 },
      { id: 'z3-tree-6', kind: 'fantasy-tree', position: [-11.6, 0, -0.8], scale: 1.25 },
      { id: 'z3-tree-7', kind: 'fantasy-tree', position: [11.6, 0, -0.5], scale: 1.32 },
      { id: 'z3-tree-8', kind: 'fantasy-tree', position: [-5.4, 0, -11.2], scale: 1.22 },
      { id: 'z3-tree-9', kind: 'fantasy-tree', position: [5.6, 0, -11.0], scale: 1.26 },
      // Glowing woodland mushroom lamps & lanterns
      { id: 'z3-mush-1', kind: 'mushroom-lamp', position: [-2.4, 0, 3.4], scale: 0.95 },
      { id: 'z3-mush-2', kind: 'mushroom-lamp', position: [2.6, 0, 3.8], scale: 0.9 },
      { id: 'z3-mush-3', kind: 'mushroom-lamp', position: [6.4, 0, -0.6], scale: 1.05 },
      { id: 'z3-mush-4', kind: 'mushroom-lamp', position: [-6.8, 0, -1.6], scale: 1.0 },
      { id: 'z3-mush-5', kind: 'mushroom-lamp', position: [-2.8, 0, -4.6], scale: 0.95 },
      { id: 'z3-mush-6', kind: 'mushroom-lamp', position: [3.2, 0, -5.4], scale: 1.05 },
      { id: 'z3-lan-1', kind: 'wooden-lantern', position: [-3.8, 0, 4.8], rotationY: 0.3 },
      { id: 'z3-lan-2', kind: 'wooden-lantern', position: [3.8, 0, 4.8], rotationY: -2.7 },
      { id: 'z3-lan-3', kind: 'wooden-lantern', position: [-5.6, 0, -2.4], rotationY: 0.8 },
      { id: 'z3-lan-4', kind: 'wooden-lantern', position: [5.6, 0, -2.4], rotationY: -2.2 },
      { id: 'z3-lan-5', kind: 'wooden-lantern', position: [0, 0, -6.5], rotationY: 1.5 },
      // Woodland rest bench, mossy boulders & shrubs
      { id: 'z3-bench-w', kind: 'park-bench', position: [-6.5, 0, 3.4], rotationY: 0.95, colliderRadius: 0.95 },
      { id: 'z3-signpost', kind: 'wooden-signpost', position: [-9.2, 0, 3.4], rotationY: 0.3 },
      { id: 'z3-boulder-1', kind: 'mossy-boulder', position: [5.4, 0, 4.8], scale: 1.1 },
      { id: 'z3-boulder-2', kind: 'mossy-boulder', position: [-4.2, 0, -8.2], scale: 1.15 },
      { id: 'z3-boulder-3', kind: 'mossy-boulder', position: [4.8, 0, -8.4], scale: 1.0 },
      { id: 'z3-shrub-1', kind: 'shrub-bush', position: [-7.6, 0, -4.4], scale: 1.15 },
      { id: 'z3-shrub-2', kind: 'shrub-bush', position: [7.6, 0, -4.2], scale: 1.1 },
      { id: 'z3-shrub-3', kind: 'shrub-bush', position: [6.4, 0, 7.6], scale: 1.2 },
      { id: 'z3-shrub-4', kind: 'shrub-bush', position: [-6.4, 0, 8.6], scale: 1.15 },
      { id: 'z3-fl-1', kind: 'flower-cluster', position: [-2.8, 0, 7.2], scale: 1.3, solid: false },
      { id: 'z3-fl-2', kind: 'flower-cluster', position: [2.8, 0, 7.2], scale: 1.3, solid: false },
      { id: 'z3-fl-3', kind: 'flower-cluster', position: [-6.5, 0, -4.8], scale: 1.4, solid: false },
      { id: 'z3-fl-4', kind: 'flower-cluster', position: [6.5, 0, -4.8], scale: 1.4, solid: false },
    ],
  },

  'z4-kastel-harapan': {
    playableRadius: 14.8,
    bridges: [
      {
        id: 'BRIDGE_Z4',
        centerX: 0,
        centerZ: 4.2,
        length: 9.2,
        halfWidth: 1.55,
        railThickness: 0.36,
        archHeight: 0.96,
        baseY: 0.08,
        axis: 'z',
      },
    ],
    props: [
      { id: 'z4-castle', kind: 'fantasy-castle', position: [0, 0, -9.8], scale: 1.12, colliderBox: [6.0, 4.4] },
      { id: 'z4-bridge', kind: 'stone-bridge', position: [0, 0.08, 4.2], rotationY: Math.PI / 2, scale: 1.1, solid: false },
      // Royal forecourt fountain & seating
      { id: 'z4-fountain-w', kind: 'stone-fountain', position: [-6.4, 0, -1.2], scale: 0.95, colliderRadius: 1.7 },
      { id: 'z4-bench-e', kind: 'park-bench', position: [6.2, 0, -1.2], rotationY: -1.57, colliderRadius: 0.95 },
      { id: 'z4-bench-se', kind: 'park-bench', position: [5.4, 0, 9.8], rotationY: -2.2, colliderRadius: 0.95 },
      { id: 'z4-signpost', kind: 'wooden-signpost', position: [-3.4, 0, 10.6], rotationY: 0.4 },
      { id: 'z4-arch', kind: 'flower-arch', position: [0, 0, 10.6], scale: 1.08, solid: false },
      { id: 'z4-lan-1', kind: 'wooden-lantern', position: [-4.5, 0, 0.5], rotationY: 0.2 },
      { id: 'z4-lan-2', kind: 'wooden-lantern', position: [4.5, 0, 0.5], rotationY: -2.9 },
      { id: 'z4-lan-3', kind: 'wooden-lantern', position: [-4.5, 0, 8.8], rotationY: 0.2 },
      { id: 'z4-lan-4', kind: 'wooden-lantern', position: [4.5, 0, 8.8], rotationY: -2.9 },
      { id: 'z4-tree-1', kind: 'fantasy-tree', position: [-10.5, 0, -3.5], scale: 1.25 },
      { id: 'z4-tree-2', kind: 'fantasy-tree', position: [10.5, 0, -3.5], scale: 1.25 },
      { id: 'z4-tree-3', kind: 'fantasy-tree', position: [-10.5, 0, 6.8], scale: 1.2 },
      { id: 'z4-tree-4', kind: 'fantasy-tree', position: [10.5, 0, 6.8], scale: 1.2 },
      // Symmetrical trimmed courtyard shrubs
      { id: 'z4-shrub-1', kind: 'shrub-bush', position: [-8.6, 0, 1.4], scale: 1.05 },
      { id: 'z4-shrub-2', kind: 'shrub-bush', position: [8.6, 0, 1.4], scale: 1.05 },
      { id: 'z4-shrub-3', kind: 'shrub-bush', position: [-7.2, 0, -5.2], scale: 1.1 },
      { id: 'z4-shrub-4', kind: 'shrub-bush', position: [7.2, 0, -5.2], scale: 1.1 },
      { id: 'z4-fl-1', kind: 'flower-cluster', position: [-5.2, 0, 5.2], scale: 1.45, solid: false },
      { id: 'z4-fl-2', kind: 'flower-cluster', position: [5.2, 0, 5.2], scale: 1.45, solid: false },
      { id: 'z4-fl-3', kind: 'flower-cluster', position: [-8.2, 0, -2.8], scale: 1.4, solid: false },
      { id: 'z4-fl-4', kind: 'flower-cluster', position: [8.2, 0, -2.8], scale: 1.4, solid: false },
    ],
  },

  'z5-puncak-rahasia': {
    playableRadius: 12.6,
    bridges: [],
    props: [
      { id: 'z5-gazebo', kind: 'gazebo-pink', position: [0, 0, -5.4], scale: 1.22, colliderRadius: 3.15 },
      // Birthday summit table, picnic nook & cliff-side overlook benches
      { id: 'z5-cake-table', kind: 'celebration-table', position: [3.4, 0, -1.4], scale: 1.0, colliderRadius: 1.15 },
      { id: 'z5-picnic', kind: 'picnic-spot', position: [-3.8, 0, -1.2], rotationY: 0.35, solid: false },
      { id: 'z5-bench-w', kind: 'park-bench', position: [-6.8, 0, 3.0], rotationY: 1.1, colliderRadius: 0.95 },
      { id: 'z5-bench-e', kind: 'park-bench', position: [6.8, 0, 3.0], rotationY: -1.1, colliderRadius: 0.95 },
      { id: 'z5-arch', kind: 'flower-arch', position: [0, 0, 7.6], scale: 1.05, solid: false },
      { id: 'z5-lan-1', kind: 'wooden-lantern', position: [-4.8, 0, 1.8], rotationY: 0.4 },
      { id: 'z5-lan-2', kind: 'wooden-lantern', position: [4.8, 0, 1.8], rotationY: -2.6 },
      { id: 'z5-lan-3', kind: 'wooden-lantern', position: [-5.5, 0, -4.8], rotationY: 0.8 },
      { id: 'z5-lan-4', kind: 'wooden-lantern', position: [5.5, 0, -4.8], rotationY: -2.2 },
      // Summit boulders, shrubs & sky islands
      { id: 'z5-boulder-1', kind: 'mossy-boulder', position: [-8.8, 0, -3.5], scale: 1.15 },
      { id: 'z5-boulder-2', kind: 'mossy-boulder', position: [8.8, 0, -3.5], scale: 1.15 },
      { id: 'z5-shrub-1', kind: 'shrub-bush', position: [-7.6, 0, -6.6], scale: 1.1 },
      { id: 'z5-shrub-2', kind: 'shrub-bush', position: [7.6, 0, -6.6], scale: 1.1 },
      { id: 'z5-shrub-3', kind: 'shrub-bush', position: [-5.8, 0, 6.8], scale: 1.1 },
      { id: 'z5-shrub-4', kind: 'shrub-bush', position: [5.8, 0, 6.8], scale: 1.1 },
      { id: 'z5-island-1', kind: 'floating-island', position: [-14, 4.2, -16], scale: 0.85, solid: false },
      { id: 'z5-island-2', kind: 'floating-island', position: [14, 5.0, -16], scale: 0.8, solid: false },
      { id: 'z5-fl-1', kind: 'flower-cluster', position: [-3.4, 0, -1.2], scale: 1.6, solid: false },
      { id: 'z5-fl-2', kind: 'flower-cluster', position: [3.4, 0, -1.2], scale: 1.6, solid: false },
      { id: 'z5-fl-3', kind: 'flower-cluster', position: [0, 0, 3.8], scale: 1.5, solid: false },
      { id: 'z5-fl-4', kind: 'flower-cluster', position: [-6.4, 0, 0.2], scale: 1.4, solid: false },
      { id: 'z5-fl-5', kind: 'flower-cluster', position: [6.4, 0, 0.2], scale: 1.4, solid: false },
    ],
  },
};

/**
 * Computes walkable ground elevation Y at (x, z), including smooth arched stone bridges
 * so neither player nor NPCs ever clip inside bridge decks!
 */
export function getWalkableElevation(x: number, z: number, zoneId: ZoneId): number {
  const layout = ZONE_LAYOUTS[zoneId];
  let groundY = 0;

  for (const b of layout.bridges) {
    const along = b.axis === 'x' ? x - b.centerX : z - b.centerZ;
    const across = b.axis === 'x' ? z - b.centerZ : x - b.centerX;
    const halfLen = b.length / 2;

    if (Math.abs(along) <= halfLen && Math.abs(across) <= b.halfWidth + 0.15) {
      const t = Math.max(-1, Math.min(1, along / halfLen));
      // Smooth cosine arch matching buildStoneBridge() deck top surface
      const arch = Math.cos(t * Math.PI * 0.42) * b.archHeight;
      const deckY = b.baseY + arch + 0.19;
      if (deckY > groundY) groundY = deckY;
    }
  }

  return groundY;
}

/**
 * Derives ALL solid circle & box colliders automatically from placed props + bridge side rails
 * so no visible obstacle or bridge balustrade can ever be penetrated.
 */
export function getDerivedZoneColliders(zoneId: ZoneId): {
  playableRadius: number;
  circles: CircleCollider[];
  boxes: BoxCollider[];
} {
  const layout = ZONE_LAYOUTS[zoneId];
  const circles: CircleCollider[] = [];
  const boxes: BoxCollider[] = [];

  for (const p of layout.props) {
    if (p.solid === false) continue;
    const scale = p.scale ?? 1;
    if (p.colliderBox) {
      const [hx, hz] = p.colliderBox;
      boxes.push({
        id: `COL_${p.id}`,
        minX: p.position[0] - hx,
        maxX: p.position[0] + hx,
        minZ: p.position[2] - hz,
        maxZ: p.position[2] + hz,
      });
    } else {
      const baseR = p.colliderRadius ?? (DEFAULT_PROP_RADIUS[p.kind] ? DEFAULT_PROP_RADIUS[p.kind]! * scale : 0);
      if (baseR > 0) {
        circles.push({
          id: `COL_${p.id}`,
          x: p.position[0],
          z: p.position[2],
          radius: baseR,
        });
      }
    }
  }

  // Add solid side balustrades for every bridge so player walks ON the bridge and can't clip through side walls
  for (const b of layout.bridges) {
    const halfLen = b.length / 2 - 0.3;
    const railOffset = b.halfWidth + b.railThickness / 2;
    if (b.axis === 'x') {
      for (const s of [-1, 1]) {
        boxes.push({
          id: `${b.id}_RAIL_${s > 0 ? 'S' : 'N'}`,
          minX: b.centerX - halfLen,
          maxX: b.centerX + halfLen,
          minZ: b.centerZ + s * railOffset - b.railThickness / 2,
          maxZ: b.centerZ + s * railOffset + b.railThickness / 2,
        });
      }
    } else {
      for (const s of [-1, 1]) {
        boxes.push({
          id: `${b.id}_RAIL_${s > 0 ? 'E' : 'W'}`,
          minX: b.centerX + s * railOffset - b.railThickness / 2,
          maxX: b.centerX + s * railOffset + b.railThickness / 2,
          minZ: b.centerZ - halfLen,
          maxZ: b.centerZ + halfLen,
        });
      }
    }
  }

  return {
    playableRadius: layout.playableRadius,
    circles,
    boxes,
  };
}
