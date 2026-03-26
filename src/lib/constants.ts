// ─── Performance Budgets ───
export const TARGET_FPS = 60;
export const MAX_DRAW_CALLS = 100;
export const MAX_GPU_MEMORY_MB = 512;
export const MAX_ASSETS_PER_WORLD_MB = 15;

// ─── Animation Durations (seconds) ───
export const DURATION_MICRO = 0.3;
export const DURATION_STANDARD = 0.6;
export const DURATION_DRAMATIC = 1.2;
export const DURATION_CINEMATIC = 2.4;

// ─── Custom Easings ───
export const EASE_FLOAT = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
export const EASE_REVEAL = "cubic-bezier(0.77, 0, 0.175, 1)";
export const EASE_BOUNCE = "cubic-bezier(0.68, -0.55, 0.265, 1.55)";
export const EASE_DRIFT = "cubic-bezier(0.165, 0.84, 0.44, 1)";

// ─── GSAP Custom Ease Values ───
export const GSAP_EASE_FLOAT = "power2.out";
export const GSAP_EASE_REVEAL = "power4.inOut";
export const GSAP_EASE_BOUNCE = "back.out(1.7)";
export const GSAP_EASE_DRIFT = "power3.out";

// ─── Collection Accents ───
export const COLLECTION_COLORS = {
  arcane: "#C026D3",
  ferro: "#B45309",
  ossature: "#F5F0EB",
} as const;

// ─── Visual Identity ───
export const VOID_BLACK = "#000000";
export const VOID_WHITE = "#F5F0EB";

// ─── Cursor ───
export const CURSOR_TRAIL_DURATION_MS = 200;
export const CURSOR_SIZE_DEFAULT = 12;
export const CURSOR_SIZE_3D = 40;
export const CURSOR_SIZE_TEXT = 8;

// ─── Audio ───
export const AUDIO_MAX_LATENCY_MS = 50;

// ─── Particles ───
export const MAX_PARTICLE_COUNT = 100_000;
