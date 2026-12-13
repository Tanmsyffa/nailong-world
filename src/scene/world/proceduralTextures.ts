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
 * Painterly golden-hour meadow grass texture with soft warm sunlit blades & tiny blossoms.
 */
export function createMeadowTexture(baseHex = '#A8CE86', accentHex = '#8AB76B', repeat = 7): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  const rand = mulberry32(101);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Soft painterly sunlight blotches
  for (let i = 0; i < 48; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 30 + rand() * 75;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(255, 244, 198, 0.22)' : 'rgba(110, 158, 92, 0.2)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft grass blade brushstrokes
  ctx.lineWidth = 2;
  for (let i = 0; i < 650; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const h = 6 + rand() * 10;
    const lean = (rand() - 0.5) * 6;
    ctx.strokeStyle = i % 3 === 0 ? accentHex : i % 3 === 1 ? '#C7E2A4' : '#94BD75';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y - h);
    ctx.stroke();
  }

  // Tiny warm buttercup & pink wildflower dots
  const dotColors = ['#FFE88A', '#F9B8C9', '#FFFDF4'];
  for (let i = 0; i < 55; i++) {
    ctx.fillStyle = dotColors[i % dotColors.length];
    ctx.beginPath();
    ctx.arc(rand() * 512, rand() * 512, 2.2 + rand() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Warm fairytale cobblestone texture directly inspired by the foreground path
 * in assets/visual-reference/fantasy-world-environment-reference.png.
 */
export function createCobblestoneTexture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  const rand = mulberry32(202);

  // Soft mossy/warm sand grout
  ctx.fillStyle = '#B7A88E';
  ctx.fillRect(0, 0, 512, 512);

  const stonePalette = ['#F3DFC8', '#EBD1B7', '#F6E5D0', '#E4C5AE', '#EFE0CA'];
  const rows = 6;
  const rowH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const cols = 4 + (r % 2);
    const colW = 512 / cols;
    const xShift = (r % 2) * (colW * 0.45);
    for (let c = -1; c <= cols; c++) {
      const cx = c * colW + xShift + colW / 2 + (rand() - 0.5) * 8;
      const cy = r * rowH + rowH / 2 + (rand() - 0.5) * 6;
      const rx = colW * 0.43 + (rand() - 0.5) * 6;
      const ry = rowH * 0.41 + (rand() - 0.5) * 5;

      // Soft drop shadow crevice
      ctx.fillStyle = 'rgba(95, 76, 62, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy + 3, rx, ry, (rand() - 0.5) * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Warm stone face
      ctx.fillStyle = stonePalette[Math.floor(rand() * stonePalette.length)];
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Warm golden sunset highlight rim
      ctx.strokeStyle = 'rgba(255, 250, 236, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 2, rx * 0.78, ry * 0.72, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  }

  // Tiny moss specks between stones
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = 'rgba(136, 178, 114, 0.45)';
    ctx.beginPath();
    ctx.arc(rand() * 512, rand() * 512, 2 + rand() * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
