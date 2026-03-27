import { create } from "zustand";

interface SignalState {
  /** Time spent exploring in seconds */
  explorationTime: number;
  /** Number of distinct products hovered */
  productsHovered: Set<string>;
  /** Whether sound has been activated */
  soundActivated: boolean;
  /** Whether the easter egg has been revealed */
  easterEggRevealed: boolean;
  /** Zones visited */
  zonesVisited: Set<string>;

  incrementTime: (delta: number) => void;
  addProductHover: (slug: string) => void;
  setSoundActivated: () => void;
  setEasterEggRevealed: () => void;
  addZoneVisited: (slug: string) => void;

  /** Check if easter egg conditions are met */
  canRevealEasterEgg: () => boolean;
}

export const useSignalStore = create<SignalState>((set, get) => ({
  explorationTime: 0,
  productsHovered: new Set(),
  soundActivated: false,
  easterEggRevealed: false,
  zonesVisited: new Set(),

  incrementTime: (delta) =>
    set((s) => ({ explorationTime: s.explorationTime + delta })),

  addProductHover: (slug) =>
    set((s) => {
      const next = new Set(s.productsHovered);
      next.add(slug);
      return { productsHovered: next };
    }),

  setSoundActivated: () => set({ soundActivated: true }),

  setEasterEggRevealed: () => set({ easterEggRevealed: true }),

  addZoneVisited: (slug) =>
    set((s) => {
      const next = new Set(s.zonesVisited);
      next.add(slug);
      return { zonesVisited: next };
    }),

  canRevealEasterEgg: () => {
    const s = get();
    return (
      !s.easterEggRevealed &&
      s.explorationTime >= 300 && // 5 minutes
      s.soundActivated &&
      s.productsHovered.size >= 3
    );
  },
}));
