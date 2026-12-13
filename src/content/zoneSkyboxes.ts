import type { ZoneId } from './types';

/**
 * Dedicated Nano Banana HD panoramic skybox backdrops per zone.
 * Kept in a lightweight content module (zero Three.js imports) so both 3D SunsetSkyDome
 * and 2D Fallback / Finale screens can reference them without pulling WebGL into the entry bundle.
 */
export const ZONE_SKYBOX_PATH: Record<ZoneId, string> = {
  'z0-pelataran': '/assets/2d/skybox/z0-pelataran.jpg',
  'z1-taman-bunga': '/assets/2d/skybox/z1-taman-bunga.jpg',
  'z2-danau-awan': '/assets/2d/skybox/z2-danau-awan.jpg',
  'z3-hutan-lentera': '/assets/2d/skybox/z3-hutan-lentera.jpg',
  'z4-kastel-harapan': '/assets/2d/skybox/z4-kastel-harapan.jpg',
  'z5-puncak-rahasia': '/assets/2d/skybox/z5-puncak-rahasia.jpg',
};
