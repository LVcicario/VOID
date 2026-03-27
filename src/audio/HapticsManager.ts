/**
 * HapticsManager — Vibration feedback per product category.
 * Uses Vibration API (Android) and limited iOS patterns.
 */

type HapticPattern = number[];

const PATTERNS: Record<string, HapticPattern> = {
  /** Outerwear — long, deep */
  outerwear: [0, 80, 40, 60],
  /** Tops — short, soft */
  tops: [0, 30, 20, 20],
  /** Bottoms — medium, structured */
  bottoms: [0, 50, 30, 40],
  /** Accessories — quick tap */
  accessories: [0, 15],
  /** Footwear — firm double tap */
  footwear: [0, 40, 20, 40],
  /** UI click */
  click: [0, 10],
  /** Confirm/acquire */
  confirm: [0, 30, 50, 60, 50, 80],
};

export function vibrate(patternName: string): void {
  if (typeof navigator === "undefined" || !navigator.vibrate) return;

  const pattern = PATTERNS[patternName];
  if (pattern) {
    navigator.vibrate(pattern);
  }
}

export function vibrateForCategory(
  category: "outerwear" | "tops" | "bottoms" | "accessories" | "footwear",
): void {
  vibrate(category);
}
