import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

// Register GSAP plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
}

/**
 * VOID custom easing definitions.
 * All animations use these — never standard ease-in-out.
 */

/** Float: gentle deceleration, like gravity is optional */
export const EASE_FLOAT = "void-float";

/** Reveal: dramatic entrance/exit, slow start + slow end */
export const EASE_REVEAL = "void-reveal";

/** Bounce: overshoot with impossible elastic return */
export const EASE_BOUNCE = "void-bounce";

/** Drift: fast start, very gradual settle */
export const EASE_DRIFT = "void-drift";

/** Breathe: organic pulsing for ambient elements */
export const EASE_BREATHE = "void-breathe";

/**
 * Register all VOID custom easings with GSAP.
 * Call once at app startup (client-side only).
 */
export function registerVoidEasings(): void {
  if (typeof window === "undefined") return;

  try {
    CustomEase.create(EASE_FLOAT, "0.25, 0.46, 0.45, 0.94");
    CustomEase.create(EASE_REVEAL, "0.77, 0, 0.175, 1");
    CustomEase.create(EASE_BOUNCE, "0.68, -0.55, 0.265, 1.55");
    CustomEase.create(EASE_DRIFT, "0.165, 0.84, 0.44, 1");
    CustomEase.create(EASE_BREATHE, "0.37, 0, 0.63, 1");
  } catch {
    // CustomEase may not be available (requires GSAP Club membership)
    // Fall back to built-in easings silently
  }
}

/** GSAP-compatible fallback easings (no CustomEase dependency) */
export const GSAP_EASINGS = {
  float: "power2.out",
  reveal: "power4.inOut",
  bounce: "back.out(1.7)",
  drift: "power3.out",
  breathe: "sine.inOut",
} as const;
