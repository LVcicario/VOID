import { create } from "zustand";

interface EngineState {
  isInitialized: boolean;
  isLoading: boolean;
  isWebGPU: boolean;
  fps: number;
  loadingProgress: number;

  setInitialized: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  setWebGPU: (value: boolean) => void;
  setFps: (value: number) => void;
  setLoadingProgress: (value: number) => void;
}

export const useEngineStore = create<EngineState>((set) => ({
  isInitialized: false,
  isLoading: true,
  isWebGPU: false,
  fps: 0,
  loadingProgress: 0,

  setInitialized: (value) => set({ isInitialized: value }),
  setLoading: (value) => set({ isLoading: value }),
  setWebGPU: (value) => set({ isWebGPU: value }),
  setFps: (value) => set({ fps: value }),
  setLoadingProgress: (value) => set({ loadingProgress: value }),
}));
