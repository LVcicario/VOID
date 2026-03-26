import type * as THREE from "three";

/** Price in a specific currency */
export interface Price {
  amount: number;
  currency: "EUR" | "USD" | "GBP";
}

/** A single colorway variant of a piece */
export interface Colorway {
  name: string;
  hex: string;
  materialParams?: Record<string, number>;
}

/** Scrollytelling story step for a piece */
export interface StoryStep {
  type: "image" | "video" | "animation" | "text";
  content: string; // URL for media, text for text
  caption?: string;
  duration?: number; // seconds, for video/animation
}

/** A single product piece within a zone */
export interface PieceDefinition {
  slug: string;
  name: string;
  category: "outerwear" | "tops" | "bottoms" | "accessories" | "footwear";
  description: string;
  model: string; // path to .glb file
  textures?: {
    normal?: string;
    roughness?: string;
    ao?: string;
  };
  colorways: Colorway[];
  sizes: string[];
  price: Price;
  story: StoryStep[];
  /** Position in the zone's 3D space */
  position: [number, number, number];
  /** Scale of the product shard/object in the world */
  worldScale?: number;
  /** Whether this is the hidden easter egg piece */
  isHidden?: boolean;
  /** Product photography — the real garment images */
  images?: string[];
  /** Product's own universe color — breaks collection palette on entry */
  universeColor?: string;
  /** Background color for product universe */
  universeBg?: string;
}

/** A zone (sub-universe) within a collection world */
export interface ZoneDefinition {
  slug: string;
  name: string;
  description: string;
  /** Center position of this zone in world space */
  position: [number, number, number];
  /** Camera entry point when navigating to this zone */
  cameraEntry: {
    position: [number, number, number];
    lookAt: [number, number, number];
  };
  /** Ambient color tint for this zone */
  ambientColor: string;
  /** Sound profile key for the audio engine */
  soundProfile?: string;
  /** Product pieces within this zone */
  pieces: PieceDefinition[];
}

/** Theme configuration for a collection */
export interface CollectionTheme {
  accentColor: string;
  accentColorSecondary?: string;
  fogDensity: number;
  fogColor: string;
  ambientLightIntensity: number;
  particleCount: number;
}

/** Full collection definition — data-driven */
export interface CollectionDefinition {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  theme: CollectionTheme;
  zones: ZoneDefinition[];
  /** World class name to instantiate (e.g., "ArcaneWorld") */
  worldClass: string;
  /** Manifesto fragments shown during loading */
  manifesto: string[];
  /** Whether this collection is currently active */
  isActive: boolean;
}

/** Runtime state of a product in the world */
export interface WorldProduct {
  definition: PieceDefinition;
  mesh: THREE.Object3D;
  zone: string;
  isDiscovered: boolean;
  isHovered: boolean;
  distanceToCamera: number;
}
