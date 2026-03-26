import { create } from "zustand";

interface WorldState {
  activeCollectionSlug: string | null;
  activeZoneSlug: string | null;
  activeProductSlug: string | null;
  isWorldLoaded: boolean;
  isTransitioning: boolean;
  hoveredProductSlug: string | null;

  setActiveCollection: (slug: string) => void;
  setActiveZone: (slug: string | null) => void;
  setActiveProduct: (slug: string | null) => void;
  setWorldLoaded: (loaded: boolean) => void;
  setTransitioning: (transitioning: boolean) => void;
  setHoveredProduct: (slug: string | null) => void;
}

export const useWorldStore = create<WorldState>((set) => ({
  activeCollectionSlug: null,
  activeZoneSlug: null,
  activeProductSlug: null,
  isWorldLoaded: false,
  isTransitioning: false,
  hoveredProductSlug: null,

  setActiveCollection: (slug) => set({ activeCollectionSlug: slug }),
  setActiveZone: (slug) => set({ activeZoneSlug: slug }),
  setActiveProduct: (slug) => set({ activeProductSlug: slug }),
  setWorldLoaded: (loaded) => set({ isWorldLoaded: loaded }),
  setTransitioning: (transitioning) => set({ isTransitioning: transitioning }),
  setHoveredProduct: (slug) => set({ hoveredProductSlug: slug }),
}));
