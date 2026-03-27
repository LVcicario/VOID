/**
 * Quality settings — adapts rendering complexity based on device.
 * Mobile gets fewer objects, simpler effects.
 */

export interface QualitySettings {
  alienFormCount: number;
  dustCount: number;
  bloomEnabled: boolean;
  spikeCountMultiplier: number;
  fragmentCountMultiplier: number;
  particleCount: number;
}

const HIGH: QualitySettings = {
  alienFormCount: 35,
  dustCount: 500,
  bloomEnabled: true,
  spikeCountMultiplier: 1,
  fragmentCountMultiplier: 1,
  particleCount: 200,
};

const MEDIUM: QualitySettings = {
  alienFormCount: 20,
  dustCount: 300,
  bloomEnabled: true,
  spikeCountMultiplier: 0.7,
  fragmentCountMultiplier: 0.5,
  particleCount: 120,
};

const LOW: QualitySettings = {
  alienFormCount: 12,
  dustCount: 150,
  bloomEnabled: false,
  spikeCountMultiplier: 0.5,
  fragmentCountMultiplier: 0.3,
  particleCount: 60,
};

export function getQualitySettings(): QualitySettings {
  if (typeof window === "undefined") return HIGH;

  const isMobile =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);

  if (isMobile) {
    // Small screen mobile = LOW
    if (window.innerWidth < 768) return LOW;
    // Tablet = MEDIUM
    return MEDIUM;
  }

  // Desktop with low pixel ratio = might be weak GPU
  if (window.devicePixelRatio < 1.5 && window.innerWidth < 1400) {
    return MEDIUM;
  }

  return HIGH;
}
