import * as THREE from "three";
import type { ZoneDefinition, WorldProduct, PieceDefinition } from "@/collections/types";
import { AlienForm } from "../objects/AlienForm";

/**
 * Zone — A sub-universe within a World.
 *
 * Products are represented as AlienForms — unique otherworldly objects.
 * On hover: the form scales up, glows brighter, membrane expands.
 */
export class Zone {
  public readonly definition: ZoneDefinition;
  public readonly group: THREE.Group;
  public readonly products: WorldProduct[] = [];
  public readonly center: THREE.Vector3;

  private lights: THREE.PointLight[] = [];
  private productForms: AlienForm[] = [];

  constructor(definition: ZoneDefinition) {
    this.definition = definition;
    this.group = new THREE.Group();
    this.group.name = `zone-${definition.slug}`;
    this.center = new THREE.Vector3(...definition.position);
    this.group.position.copy(this.center);

    this.createZoneLighting();
  }

  private createZoneLighting(): void {
    const accent = new THREE.Color(this.definition.ambientColor);

    const main = new THREE.PointLight(accent, 3, 20, 1.5);
    main.position.set(0, 3, 2);
    this.group.add(main);
    this.lights.push(main);

    const fill = new THREE.PointLight(accent, 1, 12, 2);
    fill.position.set(0, -2, -1);
    this.group.add(fill);
    this.lights.push(fill);
  }

  createProductObjects(): void {
    for (let i = 0; i < this.definition.pieces.length; i++) {
      const piece = this.definition.pieces[i]!;
      if (piece.isHidden) continue;

      const form = this.createProductForm(piece, i);
      this.group.add(form.group);

      this.products.push({
        definition: piece,
        mesh: form.group,
        zone: this.definition.slug,
        isDiscovered: false,
        isHovered: false,
        distanceToCamera: Infinity,
      });

      this.productForms.push(form);
    }
  }

  private createProductForm(piece: PieceDefinition, index: number): AlienForm {
    const accent = new THREE.Color(this.definition.ambientColor);
    const scale = (piece.worldScale ?? 1) * 1.2;
    const seed = index * 271 + piece.slug.charCodeAt(0) * 37;

    const form = new AlienForm(accent, scale, seed);
    form.group.position.set(...piece.position);
    form.group.name = `piece-${piece.slug}`;
    form.group.userData = { type: "product", slug: piece.slug, zone: this.definition.slug };

    return form;
  }

  update(elapsed: number): void {
    for (let i = 0; i < this.products.length; i++) {
      const product = this.products[i]!;
      const form = this.productForms[i];
      if (!form) continue;

      const baseY = product.definition.position[1];
      const phase = i * 2.3;

      // Float
      form.group.position.y = baseY + Math.sin(elapsed * 0.35 + phase) * 0.2;

      // Slow tumble
      form.group.rotation.y = elapsed * 0.12 + phase;
      form.group.rotation.x = Math.sin(elapsed * 0.08 + phase) * 0.15;

      // Per-form animation (breathing core, spikes, membrane, fragments)
      form.update(elapsed);

      // Hover effect: scale up
      if (product.isHovered) {
        form.group.scale.lerp(new THREE.Vector3(1.35, 1.35, 1.35), 0.08);
      } else {
        form.group.scale.lerp(new THREE.Vector3(1, 1, 1), 0.04);
      }
    }

    // Zone lights breathe
    for (let l = 0; l < this.lights.length; l++) {
      const light = this.lights[l]!;
      light.intensity = 2 + Math.sin(elapsed * 0.3 + l * 1.5) * 0.8;
    }
  }

  dispose(): void {
    for (const form of this.productForms) {
      form.dispose();
    }
    this.group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) child.material.dispose();
      }
    });
    this.group.clear();
  }
}
