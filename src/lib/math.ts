/** Linear interpolation between a and b */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Clamp value between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Remap value from one range to another */
export function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}

/** Smooth step (Hermite interpolation) */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Inverse lerp — find t given a, b, and value */
export function inverseLerp(a: number, b: number, value: number): number {
  if (a === b) return 0;
  return clamp((value - a) / (b - a), 0, 1);
}

/** Distance between two 2D points */
export function distance2D(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Normalize a value from 0 to 1 based on a range */
export function normalize(
  value: number,
  min: number,
  max: number,
): number {
  return clamp((value - min) / (max - min), 0, 1);
}

/** Damped lerp for smooth following (frame-rate independent) */
export function damp(
  current: number,
  target: number,
  lambda: number,
  deltaTime: number,
): number {
  return lerp(current, target, 1 - Math.exp(-lambda * deltaTime));
}
