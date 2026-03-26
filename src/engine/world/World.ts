import * as THREE from "three";
import type { CollectionDefinition, WorldProduct } from "@/collections/types";
import { Zone } from "./Zone";

/**
 * World — Abstract base class for collection environments.
 * Each collection (ARCANE, FERRO, OSSATURE) extends this class
 * with its own visual treatment and behavior.
 */
export abstract class World {
  public readonly definition: CollectionDefinition;
  public readonly scene: THREE.Group;
  public readonly zones: Zone[] = [];
  public activeZone: Zone | null = null;

  protected ambientLight: THREE.AmbientLight;
  protected isLoaded: boolean = false;

  constructor(definition: CollectionDefinition) {
    this.definition = definition;
    this.scene = new THREE.Group();
    this.scene.name = `world-${definition.slug}`;

    // Base ambient light
    this.ambientLight = new THREE.AmbientLight(
      0xffffff,
      definition.theme.ambientLightIntensity,
    );
    this.scene.add(this.ambientLight);
  }

  /**
   * Initialize the world: create zones, environment, products.
   * Called once when the world is first loaded.
   */
  async load(): Promise<void> {
    // Create zones from collection data
    for (const zoneDef of this.definition.zones) {
      const zone = new Zone(zoneDef);
      zone.createProductObjects();
      this.zones.push(zone);
      this.scene.add(zone.group);
    }

    // Set first zone as active
    if (this.zones.length > 0) {
      this.activeZone = this.zones[0]!;
    }

    // Subclass-specific environment setup
    await this.setupEnvironment();

    this.isLoaded = true;
  }

  /**
   * Override in subclass to create collection-specific environment.
   * (e.g., glass shards for ARCANE, liquid metal for FERRO)
   */
  protected abstract setupEnvironment(): Promise<void>;

  /**
   * Override in subclass for collection-specific per-frame updates.
   */
  protected abstract updateEnvironment(elapsed: number): void;

  /**
   * Update the world each frame.
   */
  update(elapsed: number): void {
    if (!this.isLoaded) return;

    // Update all zones
    for (const zone of this.zones) {
      zone.update(elapsed);
    }

    // Subclass-specific updates
    this.updateEnvironment(elapsed);
  }

  /**
   * Get all products across all zones.
   */
  getAllProducts(): WorldProduct[] {
    return this.zones.flatMap((z) => z.products);
  }

  /**
   * Find a product by slug.
   */
  findProduct(slug: string): WorldProduct | undefined {
    return this.getAllProducts().find((p) => p.definition.slug === slug);
  }

  /**
   * Get zone by slug.
   */
  getZone(slug: string): Zone | undefined {
    return this.zones.find((z) => z.definition.slug === slug);
  }

  /**
   * Navigate to a zone.
   */
  setActiveZone(slug: string): Zone | undefined {
    const zone = this.getZone(slug);
    if (zone) {
      this.activeZone = zone;
    }
    return zone;
  }

  /**
   * Dispose all GPU resources.
   */
  dispose(): void {
    for (const zone of this.zones) {
      zone.dispose();
    }
    this.scene.clear();
    this.isLoaded = false;
  }
}
