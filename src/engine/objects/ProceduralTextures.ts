import * as THREE from "three";

/**
 * Generate a procedural lunar/stone surface texture as DataTexture.
 * Uses raw pixel data — works reliably on both WebGL and WebGPU.
 */
export function createLunarTexture(size: number = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);

  // Fill with dark base
  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    data[idx] = 22;     // R
    data[idx + 1] = 22; // G
    data[idx + 2] = 24; // B
    data[idx + 3] = 255; // A
  }

  // Helper: set pixel
  const setPixel = (x: number, y: number, r: number, g: number, b: number, a: number): void => {
    const px = Math.floor(x) % size;
    const py = Math.floor(y) % size;
    const idx = (py * size + px) * 4;
    const existing = data[idx]!;
    data[idx] = Math.min(255, existing + Math.floor(r * a));
    data[idx + 1] = Math.min(255, (data[idx + 1] ?? 0) + Math.floor(g * a));
    data[idx + 2] = Math.min(255, (data[idx + 2] ?? 0) + Math.floor(b * a));
    data[idx + 3] = 255;
  };

  // Helper: filled circle
  const fillCircle = (cx: number, cy: number, radius: number, r: number, g: number, b: number, alpha: number): void => {
    const r2 = radius * radius;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= r2) {
          setPixel(cx + dx, cy + dy, r, g, b, alpha);
        }
      }
    }
  };

  // Small bright spots (micro craters)
  for (let i = 0; i < 400; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 1 + Math.floor(Math.random() * 4);
    const bright = 0.05 + Math.random() * 0.15;
    fillCircle(cx, cy, r, 255, 255, 255, bright);
  }

  // Larger dark craters
  for (let i = 0; i < 40; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 4 + Math.floor(Math.random() * 12);
    // Dark center
    fillCircle(cx, cy, r, 0, 0, 0, 0.15 + Math.random() * 0.1);
    // Bright rim (slightly larger radius)
    for (let a = 0; a < Math.PI * 2; a += 0.15) {
      const rx = cx + Math.cos(a) * r;
      const ry = cy + Math.sin(a) * r;
      setPixel(rx, ry, 255, 255, 255, 0.06);
    }
  }

  // Fine grain noise
  for (let i = 0; i < 8000; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    setPixel(px, py, 255, 255, 255, Math.random() * 0.06);
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generate a procedural bump map as DataTexture.
 */
export function createLunarBumpMap(size: number = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);

  // Neutral gray base (128 = flat)
  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    data[idx] = 128;
    data[idx + 1] = 128;
    data[idx + 2] = 128;
    data[idx + 3] = 255;
  }

  // Bump features — circles of different height
  for (let i = 0; i < 200; i++) {
    const cx = Math.floor(Math.random() * size);
    const cy = Math.floor(Math.random() * size);
    const r = 2 + Math.floor(Math.random() * 10);
    const val = Math.random() > 0.5 ? 160 : 96; // above or below neutral
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) {
          const px = (cx + dx + size) % size;
          const py = (cy + dy + size) % size;
          const idx = (py * size + px) * 4;
          data[idx] = val;
          data[idx + 1] = val;
          data[idx + 2] = val;
        }
      }
    }
  }

  // Micro noise
  for (let i = 0; i < 4000; i++) {
    const px = Math.floor(Math.random() * size);
    const py = Math.floor(Math.random() * size);
    const idx = (py * size + px) * 4;
    const val = 108 + Math.floor(Math.random() * 40);
    data[idx] = val;
    data[idx + 1] = val;
    data[idx + 2] = val;
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
