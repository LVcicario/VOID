import * as THREE from "three";
import type { CollectionDefinition } from "@/collections/types";
import type { World } from "./World";
import { ArcaneWorld } from "./collections/ArcaneWorld";

type WorldConstructor = new (definition: CollectionDefinition) => World;

/** Registry of world classes by collection slug */
const WORLD_REGISTRY: Record<string, WorldConstructor> = {
  arcane: ArcaneWorld,
};

/**
 * WorldManager — Manages world lifecycle: load, transition, unload.
 * Only one world is active at a time.
 */
export class WorldManager {
  private parentScene: THREE.Scene;
  private currentWorld: World | null = null;
  private isTransitioning: boolean = false;

  constructor(parentScene: THREE.Scene) {
    this.parentScene = parentScene;
  }

  /**
   * Load and activate a collection world.
   */
  async loadWorld(collection: CollectionDefinition): Promise<World> {
    if (this.isTransitioning) {
      throw new Error("[WorldManager] Already transitioning");
    }

    this.isTransitioning = true;

    // Unload current world if any
    if (this.currentWorld) {
      this.parentScene.remove(this.currentWorld.scene);
      this.currentWorld.dispose();
      this.currentWorld = null;
    }

    // Instantiate new world
    const WorldClass = WORLD_REGISTRY[collection.slug];
    if (!WorldClass) {
      throw new Error(
        `[WorldManager] No world class registered for "${collection.slug}"`,
      );
    }

    const world = new WorldClass(collection);
    await world.load();

    this.parentScene.add(world.scene);
    this.currentWorld = world;
    this.isTransitioning = false;

    console.log(`[VOID] World "${collection.name}" loaded`);
    return world;
  }

  /**
   * Get the current active world.
   */
  getWorld(): World | null {
    return this.currentWorld;
  }

  /**
   * Update the current world.
   */
  update(elapsed: number): void {
    this.currentWorld?.update(elapsed);
  }

  /**
   * Dispose everything.
   */
  dispose(): void {
    if (this.currentWorld) {
      this.parentScene.remove(this.currentWorld.scene);
      this.currentWorld.dispose();
      this.currentWorld = null;
    }
  }
}
