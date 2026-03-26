import { create } from "zustand";

interface AccessibilityState {
  prefersReducedMotion: boolean;
  prefersHighContrast: boolean;
  soundEnabled: boolean;

  setPrefersReducedMotion: (value: boolean) => void;
  setPrefersHighContrast: (value: boolean) => void;
  setSoundEnabled: (value: boolean) => void;
}

export const useAccessibilityStore = create<AccessibilityState>((set) => ({
  prefersReducedMotion: false,
  prefersHighContrast: false,
  soundEnabled: false,

  setPrefersReducedMotion: (value) => set({ prefersReducedMotion: value }),
  setPrefersHighContrast: (value) => set({ prefersHighContrast: value }),
  setSoundEnabled: (value) => set({ soundEnabled: value }),
}));
