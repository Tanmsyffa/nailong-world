import * as THREE from 'three';

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/**
 * Deterministic pseudo-random helper so procedural textures look consistent across reloads.
 */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Dreamy pastel cloud-lake water texture with soft sunset peach & sky-blue ripples.
 */
export function createWaterTexture(repeat = 5): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  const rand = mulberry32(303);

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#A9D6EE');
  grad.addColorStop(0.5, '#C4DCF4');
  grad.addColorStop(1, '#F2D5DF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 95; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 24 + rand() * 68;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 252, 245, 0.55)' : 'rgba(255, 224, 198, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w * 0.5, y - 6, x + w, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft glowing radial orb sprite texture so floating fireflies render as warm round motes
 * instead of default hard square pixels.
 */
export function createSoftGlowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 252, 224, 1)');
  grad.addColorStop(0.35, 'rgba(255, 234, 165, 0.72)');
  grad.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
