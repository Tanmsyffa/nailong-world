#!/usr/bin/env node
/**
 * Imports and validates an external .glb file (e.g. exported from Tripo3D / Meshy / Hunyuan3D)
 * into public/assets/3d/citizens/ or public/assets/3d/props/.
 *
 * Usage:
 *   node scripts/import-glb.mjs <source.glb> <target-id> [citizens|props]
 * Example:
 *   node scripts/import-glb.mjs "C:\Users\USER\Downloads\nailong.glb" nailong-ceria citizens
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , srcArg, targetId, bucket = 'citizens'] = process.argv;
if (!srcArg || !targetId) {
  console.error('Usage: node scripts/import-glb.mjs <source.glb> <target-id> [citizens|props]');
  process.exit(2);
}

const srcPath = resolve(srcArg);
if (!existsSync(srcPath)) {
  console.error(`File not found: ${srcPath}`);
  process.exit(1);
}

// Validate binary glTF 2.0 header ("glTF", version 2)
const header = readFileSync(srcPath).subarray(0, 12);
const magic = header.subarray(0, 4).toString('ascii');
const version = header.readUInt32LE(4);
if (magic !== 'glTF' || version !== 2) {
  console.error(`Invalid GLB file (magic="${magic}", version=${version}). Please export binary .glb (glTF 2.0).`);
  process.exit(1);
}

const sizeMb = statSync(srcPath).size / (1024 * 1024);
const __dirname = dirname(fileURLToPath(import.meta.url));
const cleanId = targetId.replace(/\.glb$/i, '');
if (!/^[a-z0-9-]+$/i.test(cleanId)) {
  console.error(`Invalid target-id "${targetId}". Only ASCII letters, digits, and hyphens are allowed.`);
  process.exit(2);
}
const destDir = resolve(__dirname, '../public/assets/3d', bucket === 'props' ? 'props' : 'citizens');
mkdirSync(destDir, { recursive: true });
const destPath = resolve(destDir, `${cleanId}.glb`);
if (!destPath.startsWith(destDir)) {
  console.error('Refusing to write outside public/assets/3d/.');
  process.exit(2);
}

copyFileSync(srcPath, destPath);
console.log(`Imported ${cleanId}.glb (${sizeMb.toFixed(2)} MB) -> ${destPath}`);
if (sizeMb > 8) {
  console.warn(
    `WARN: ${cleanId}.glb is ${sizeMb.toFixed(2)} MB. For smooth mobile performance, consider exporting under 3-5 MB (decimate/compressed textures in Tripo3D or Blender).`,
  );
}
