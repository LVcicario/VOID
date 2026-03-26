import * as THREE from "three";

/**
 * AlienForm — Otherworldly objects. Performant version.
 *
 * Static deformed geometry (no per-frame vertex updates).
 * Life comes from: rotation, scale breathing, fragment orbiting.
 * Each form is unique via seed-based procedural generation.
 */
export class AlienForm {
  public group: THREE.Group;

  private core: THREE.Mesh;
  private coreMat: THREE.MeshStandardMaterial;
  private membrane: THREE.Mesh;
  private membraneMat: THREE.MeshStandardMaterial;
  private fragments: THREE.Mesh[] = [];
  private seed: number;

  constructor(color: THREE.Color, scale: number = 1, seed: number = Math.random() * 1000) {
    this.group = new THREE.Group();
    this.seed = seed;

    // ── Core: deformed icosahedron with flat shading ──
    const detail = 1 + Math.floor(this.hash(0) * 2);
    const coreGeo = new THREE.IcosahedronGeometry(0.35 * scale, detail);
    this.deformOrganic(coreGeo, 0.15 * scale);

    this.coreMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.4,
      metalness: 0.3,
      roughness: 0.7,
      flatShading: true,
    });
    this.core = new THREE.Mesh(coreGeo, this.coreMat);
    this.group.add(this.core);

    // ── Spikes: static protrusions ──
    const spikeCount = 4 + Math.floor(this.hash(1) * 6);
    for (let i = 0; i < spikeCount; i++) {
      const spike = this.createSpike(color, scale, i);
      this.core.add(spike);
    }

    // ── Membrane: wireframe shell ──
    const memGeo = new THREE.IcosahedronGeometry(0.5 * scale, 1);
    this.deformOrganic(memGeo, 0.06 * scale);

    this.membraneMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.08,
      transparent: true,
      opacity: 0.12,
      wireframe: true,
      side: THREE.DoubleSide,
    });
    this.membrane = new THREE.Mesh(memGeo, this.membraneMat);
    this.group.add(this.membrane);

    // ── Orbiting fragments ──
    const fragCount = 2 + Math.floor(this.hash(2) * 4);
    for (let i = 0; i < fragCount; i++) {
      const fGeo = new THREE.TetrahedronGeometry(0.025 * scale, 0);
      const fMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const frag = new THREE.Mesh(fGeo, fMat);
      this.group.add(frag);
      this.fragments.push(frag);
    }

    // ── Inner glow ──
    const light = new THREE.PointLight(color, 0.5, 2.5, 2);
    this.group.add(light);
  }

  private createSpike(color: THREE.Color, scale: number, index: number): THREE.Mesh {
    const t = this.hash(10 + index);
    let geo: THREE.BufferGeometry;

    if (t < 0.5) {
      geo = new THREE.ConeGeometry(0.025 * scale, (0.12 + this.hash(20 + index) * 0.2) * scale, 4);
    } else {
      geo = new THREE.SphereGeometry((0.03 + this.hash(40 + index) * 0.04) * scale, 5, 3);
    }

    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.3,
      flatShading: true,
    });

    const spike = new THREE.Mesh(geo, mat);

    const phi = this.hash(50 + index) * Math.PI * 2;
    const theta = this.hash(60 + index) * Math.PI;
    const r = 0.35 * scale;
    spike.position.set(
      r * Math.sin(theta) * Math.cos(phi),
      r * Math.sin(theta) * Math.sin(phi),
      r * Math.cos(theta),
    );
    spike.lookAt(spike.position.clone().multiplyScalar(2));

    return spike;
  }

  private deformOrganic(geo: THREE.BufferGeometry, amount: number): void {
    const pos = geo.attributes.position;
    if (!pos) return;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      const noise = Math.sin(x * 5 + this.seed) *
                    Math.cos(y * 7 + this.seed * 1.3) *
                    Math.sin(z * 6 + this.seed * 0.7);

      const dir = new THREE.Vector3(x, y, z).normalize();
      pos.setX(i, x + dir.x * noise * amount);
      pos.setY(i, y + dir.y * noise * amount);
      pos.setZ(i, z + dir.z * noise * amount);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  private hash(index: number): number {
    const x = Math.sin(this.seed * 9301 + index * 49297) * 49297;
    return x - Math.floor(x);
  }

  /** Animate — only rotation, scale, orbits. No vertex updates. */
  update(elapsed: number): void {
    // Core scale breathing (cheap)
    const breath = 1 + Math.sin(elapsed * 1.2 + this.seed) * 0.04;
    this.core.scale.setScalar(breath);

    // Membrane counter-rotate + breathe
    this.membrane.rotation.y = elapsed * 0.06 + this.seed;
    this.membrane.rotation.x = Math.sin(elapsed * 0.09 + this.seed) * 0.1;
    const memScale = 1 + Math.sin(elapsed * 0.5 + this.seed) * 0.06;
    this.membrane.scale.setScalar(memScale);

    // Fragments orbit
    for (let i = 0; i < this.fragments.length; i++) {
      const frag = this.fragments[i]!;
      const orbit = elapsed * (0.4 + i * 0.12) + i * ((Math.PI * 2) / this.fragments.length);
      const radius = 0.45 + this.hash(70 + i) * 0.25;
      frag.position.set(
        Math.cos(orbit) * radius,
        Math.sin(elapsed * 0.3 + i) * 0.15,
        Math.sin(orbit) * radius,
      );
      frag.rotation.x = elapsed * 2 + i;
    }

    // Emissive pulse
    this.coreMat.emissiveIntensity = 0.3 + Math.sin(elapsed * 1.5 + this.seed) * 0.12;
  }

  setColor(color: THREE.Color): void {
    this.coreMat.color.copy(color);
    this.coreMat.emissive.copy(color);
    this.membraneMat.color.copy(color);
    this.membraneMat.emissive.copy(color);

    this.core.children.forEach((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.color.copy(color);
        child.material.emissive.copy(color);
      }
    });
    for (const frag of this.fragments) {
      if (frag.material instanceof THREE.MeshBasicMaterial) {
        frag.material.color.copy(color);
      }
    }
  }

  dispose(): void {
    this.core.geometry.dispose();
    this.coreMat.dispose();
    this.membrane.geometry.dispose();
    this.membraneMat.dispose();
    this.core.children.forEach((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) child.material.dispose();
      }
    });
    for (const frag of this.fragments) {
      frag.geometry.dispose();
      if (frag.material instanceof THREE.Material) frag.material.dispose();
    }
  }
}
