import * as THREE from 'three';

const spriteCache = new Map<string, Promise<THREE.CanvasTexture>>();

/**
 * Converts a pure-white studio 3D render (.jpg) into a razor-clean transparent CanvasTexture
 * via corner BFS flood-fill (preserving enclosed white sclera & cream tummy!) + 2px smooth alpha feathering.
 */
export function loadKeyedSpriteTexture(url: string): Promise<THREE.CanvasTexture> {
  const existing = spriteCache.get(url);
  if (existing) return existing;

  const promise = new Promise<THREE.CanvasTexture>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 512; // crisp on mobile & desktop while ultra-fast to flood-fill (<8ms)
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        reject(new Error('Canvas 2D unavailable'));
        return;
      }

      ctx.drawImage(img, 0, 0, size, size);
      const imgData = ctx.getImageData(0, 0, size, size);
      const data = imgData.data;
      const visited = new Uint8Array(size * size);
      const bgMask = new Uint8Array(size * size);

      const isNearWhiteBg = (idx: number, yPos: number) => {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        // Studio white backdrop + slightly softer grey floor contact shadow near bottom edge
        if (minC > 214 && maxC - minC < 26) return true;
        if (yPos > size * 0.78 && minC > 186 && maxC - minC < 20) return true;
        return false;
      };

      const queue = new Int32Array(size * size);
      let head = 0;
      let tail = 0;

      const enqueue = (x: number, y: number) => {
        const p = y * size + x;
        if (visited[p]) return;
        visited[p] = 1;
        if (isNearWhiteBg(p * 4, y)) {
          bgMask[p] = 1;
          queue[tail++] = p;
        }
      };

      // Seed all 4 border edges
      for (let x = 0; x < size; x++) {
        enqueue(x, 0);
        enqueue(x, size - 1);
      }
      for (let y = 0; y < size; y++) {
        enqueue(0, y);
        enqueue(size - 1, y);
      }

      while (head < tail) {
        const p = queue[head++];
        const x = p % size;
        const y = (p - x) / size;
        if (x > 0) enqueue(x - 1, y);
        if (x < size - 1) enqueue(x + 1, y);
        if (y > 0) enqueue(x, y - 1);
        if (y < size - 1) enqueue(x, y + 1);
      }

      // Apply full transparency to flood-filled exterior background
      for (let p = 0; p < size * size; p++) {
        if (bgMask[p]) {
          data[p * 4 + 3] = 0;
        }
      }

      // 1-pixel soft anti-alias feathering on foreground pixels touching background
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const p = y * size + x;
          if (bgMask[p]) continue;
          const neighborsBg =
            bgMask[p - 1] + bgMask[p + 1] + bgMask[p - size] + bgMask[p + size];
          if (neighborsBg > 0) {
            const i = p * 4;
            const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
            if (lum > 205) {
              // Soften bright fringe pixels cleanly
              data[i + 3] = Math.round(data[i + 3] * (1 - neighborsBg * 0.2));
            }
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => reject(new Error(`Failed loading sprite ${url}`));
    img.src = url;
  });

  spriteCache.set(url, promise);
  return promise;
}
