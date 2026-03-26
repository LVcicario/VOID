import { create } from "zustand";

interface NavigationState {
  /** Current camera position in world space */
  cameraPosition: [number, number, number];
  /** Current camera look direction */
  cameraLookAt: [number, number, number];
  /** Navigation mode */
  mode: "portal" | "world" | "product" | "signal";
  /** Whether pointer lock is active */
  isPointerLocked: boolean;

  setCameraPosition: (pos: [number, number, number]) => void;
  setCameraLookAt: (lookAt: [number, number, number]) => void;
  setMode: (mode: NavigationState["mode"]) => void;
  setPointerLocked: (locked: boolean) => void;
}

export const useNavigationStore = create<NavigationState>((set) => ({
  cameraPosition: [0, 0, 6],
  cameraLookAt: [0, 0, 0],
  mode: "portal",
  isPointerLocked: false,

  setCameraPosition: (pos) => set({ cameraPosition: pos }),
  setCameraLookAt: (lookAt) => set({ cameraLookAt: lookAt }),
  setMode: (mode) => set({ mode }),
  setPointerLocked: (locked) => set({ isPointerLocked: locked }),
}));
