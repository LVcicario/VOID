import * as THREE from "three";
import { World } from "../World";
import { AlienForm } from "../../objects/AlienForm";

/** Rich color palette — cosmic, varied, bold */
const COLOR_PALETTE = [
  "#C026D3", "#7C3AED", "#0EA5E9", "#EF4444", "#F59E0B",
  "#22D3EE", "#A855F7", "#EC4899", "#10B981", "#F97316",
  "#6366F1", "#14B8A6", "#E11D48", "#8B5CF6", "#06B6D4",
  "#D946EF", "#3B82F6", "#F43F5E", "#84CC16", "#FBBF24",
];

/**
 * ArcaneWorld — "Le verre se souvient de tout."
 *
 * Alien specimens floating in the void. Each form is a unique
 * otherworldly object — faceted cores with spikes, breathing membranes,
 * orbiting fragments. Colors randomize as you scroll deeper.
 */
export class ArcaneWorld extends World {
  private alienForms: { form: AlienForm; basePos: THREE.Vector3; speed: number }[] = [];
  private dust: THREE.InstancedMesh | null = null;
  private dustMat: THREE.MeshBasicMaterial | null = null;
  private dummy: THREE.Object3D = new THREE.Object3D();
  private lastShuffleZ: number = Infinity;

  private readonly FORM_COUNT = 35;
  private readonly DUST_COUNT = 500;
  private readonly SHUFFLE_DISTANCE = 3;

  protected async setupEnvironment(): Promise<void> {
    this.createAlienForms();
    this.createDust();
    this.createLighting();
  }

  /** Trigger color shuffle when the user scrolls enough */
  public onCameraMove(cameraZ: number): void {
    const delta = Math.abs(cameraZ - this.lastShuffleZ);
    if (delta >= this.SHUFFLE_DISTANCE) {
      this.lastShuffleZ = cameraZ;
      this.shuffleColors();
    }
  }

  private shuffleColors(): void {
    const sorted = [...this.alienForms].sort(
      (a, b) => b.basePos.z - a.basePos.z,
    );

    for (let i = 0; i < sorted.length; i++) {
      const entry = sorted[i]!;
      const newColor = new THREE.Color(
        COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]!,
      );

      // Staggered wave
      setTimeout(() => {
        entry.form.setColor(new THREE.Color(0xffffff));
        setTimeout(() => {
          entry.form.setColor(newColor);
        }, 100);
      }, i * 25);
    }

    if (this.dustMat) {
      const dustColor = new THREE.Color(
        COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]!,
      );
      this.dustMat.color.copy(dustColor);
    }
  }

  private createAlienForms(): void {
    const spread = 14;
    const depth = 30;

    for (let i = 0; i < this.FORM_COUNT; i++) {
      const color = new THREE.Color(
        COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]!,
      );
      const scale = 0.5 + Math.random() * 1.5;
      const seed = i * 137.5 + 42;

      const form = new AlienForm(color, scale, seed);

      const basePos = new THREE.Vector3(
        (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * 8,
        -Math.random() * depth,
      );
      form.group.position.copy(basePos);

      // Random initial rotation
      form.group.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI,
      );

      this.scene.add(form.group);
      this.alienForms.push({
        form,
        basePos: basePos.clone(),
        speed: 0.08 + Math.random() * 0.2,
      });
    }
  }

  private createDust(): void {
    const color = new THREE.Color(
      COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]!,
    );

    const geo = new THREE.SphereGeometry(0.01, 4, 4);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustMat = mat;

    this.dust = new THREE.InstancedMesh(geo, mat, this.DUST_COUNT);
    this.dust.frustumCulled = false;

    for (let i = 0; i < this.DUST_COUNT; i++) {
      this.dummy.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 12,
        -Math.random() * 35,
      );
      this.dummy.scale.setScalar(0.5 + Math.random() * 2);
      this.dummy.updateMatrix();
      this.dust.setMatrixAt(i, this.dummy.matrix);
    }

    this.dust.instanceMatrix.needsUpdate = true;
    this.scene.add(this.dust);
  }

  private createLighting(): void {
    const accent = new THREE.Color(this.definition.theme.accentColor);
    const secondary = new THREE.Color(
      this.definition.theme.accentColorSecondary ?? "#7C3AED",
    );

    const dir = new THREE.DirectionalLight(0xffffff, 0.4);
    dir.position.set(5, 8, 5);
    this.scene.add(dir);

    const fill = new THREE.DirectionalLight(secondary, 0.3);
    fill.position.set(-3, -5, 2);
    this.scene.add(fill);

    const depthLights = [
      { z: -5, color: accent, intensity: 1.0 },
      { z: -12, color: secondary, intensity: 0.8 },
      { z: -20, color: accent, intensity: 0.6 },
      { z: -28, color: secondary, intensity: 0.5 },
    ];

    for (const dl of depthLights) {
      const pl = new THREE.PointLight(dl.color, dl.intensity, 15, 2);
      pl.position.set(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 3,
        dl.z,
      );
      this.scene.add(pl);
    }
  }

  protected updateEnvironment(elapsed: number): void {
    // Update each alien form — breathing, pulsing, orbiting
    for (let i = 0; i < this.alienForms.length; i++) {
      const entry = this.alienForms[i]!;

      // Gentle floating drift
      entry.form.group.position.x =
        entry.basePos.x + Math.sin(elapsed * entry.speed + i * 0.7) * 0.5;
      entry.form.group.position.y =
        entry.basePos.y + Math.cos(elapsed * entry.speed * 0.8 + i * 0.5) * 0.3;

      // Slow tumble
      entry.form.group.rotation.y += entry.speed * 0.003;
      entry.form.group.rotation.x += entry.speed * 0.001;

      // Per-form animation (breathing, spikes, membrane, fragments)
      entry.form.update(elapsed);
    }

    // Dust twinkle
    this.updateDust(elapsed);
  }

  private updateDust(elapsed: number): void {
    if (!this.dust) return;

    for (let i = 0; i < this.DUST_COUNT; i++) {
      this.dust.getMatrixAt(i, this.dummy.matrix);
      this.dummy.matrix.decompose(
        this.dummy.position,
        this.dummy.quaternion,
        this.dummy.scale,
      );

      const twinkle = 0.3 + Math.sin(elapsed * 1.5 + i * 0.37) * 0.7;
      this.dummy.scale.setScalar(Math.max(0.1, twinkle));
      this.dummy.position.y += Math.sin(elapsed * 0.05 + i * 0.1) * 0.001;

      this.dummy.updateMatrix();
      this.dust.setMatrixAt(i, this.dummy.matrix);
    }

    this.dust.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const entry of this.alienForms) {
      entry.form.dispose();
    }
    if (this.dust) {
      this.dust.geometry.dispose();
      if (this.dust.material instanceof THREE.Material) {
        this.dust.material.dispose();
      }
    }
    this.alienForms = [];
    super.dispose();
  }
}
