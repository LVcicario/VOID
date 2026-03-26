import * as THREE from "three";

const PARTICLE_COUNT = 3000;
const FIELD_SIZE = 12;
const MOUSE_INFLUENCE_RADIUS = 3;
const MOUSE_INFLUENCE_STRENGTH = 0.8;

/**
 * GPU-efficient particle field using InstancedMesh.
 * Particles float, drift, and react to mouse position.
 * Designed for the portal ambient environment.
 */
export class ParticleField {
  public group: THREE.Group;

  private instancedMesh: THREE.InstancedMesh;
  private basePositions: Float32Array;
  private velocities: Float32Array;
  private scales: Float32Array;
  private dummy: THREE.Object3D = new THREE.Object3D();
  private mouseWorld: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  private accentColor: THREE.Color;

  constructor(accent: string = "#C026D3") {
    this.group = new THREE.Group();
    this.accentColor = new THREE.Color(accent);

    // Particle geometry — tiny icosahedron for organic feel
    const geo = new THREE.IcosahedronGeometry(0.015, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: this.accentColor,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.instancedMesh = new THREE.InstancedMesh(geo, mat, PARTICLE_COUNT);
    this.instancedMesh.frustumCulled = false;
    this.group.add(this.instancedMesh);

    // Initialize particle data
    this.basePositions = new Float32Array(PARTICLE_COUNT * 3);
    this.velocities = new Float32Array(PARTICLE_COUNT * 3);
    this.scales = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      // Spread in a sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 0.5) * FIELD_SIZE * 0.5;

      this.basePositions[i3] = r * Math.sin(phi) * Math.cos(theta);
      this.basePositions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      this.basePositions[i3 + 2] = r * Math.cos(phi);

      // Random slow drift velocity
      this.velocities[i3] = (Math.random() - 0.5) * 0.002;
      this.velocities[i3 + 1] = (Math.random() - 0.5) * 0.002;
      this.velocities[i3 + 2] = (Math.random() - 0.5) * 0.002;

      // Random scale for depth variation
      this.scales[i] = 0.3 + Math.random() * 1.5;
    }

    this.updateInstances(0);
  }

  /**
   * Update mouse position in world space for interaction.
   * Call from the engine with raycasted or projected mouse position.
   */
  setMouseWorld(x: number, y: number, z: number): void {
    this.mouseWorld.set(x, y, z);
  }

  /**
   * Update particle positions and transforms each frame.
   */
  update(elapsed: number): void {
    this.updateInstances(elapsed);
  }

  private updateInstances(elapsed: number): void {
    const temp = new THREE.Vector3();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      // Base position with slow organic drift
      const bx = this.basePositions[i3]! + this.velocities[i3]! * elapsed * 60;
      const by =
        this.basePositions[i3 + 1]! +
        this.velocities[i3 + 1]! * elapsed * 60;
      const bz =
        this.basePositions[i3 + 2]! +
        this.velocities[i3 + 2]! * elapsed * 60;

      // Breathing motion
      const breathe = Math.sin(elapsed * 0.3 + i * 0.01) * 0.15;

      temp.set(bx, by + breathe, bz);

      // Mouse repulsion/attraction
      const dx = temp.x - this.mouseWorld.x;
      const dy = temp.y - this.mouseWorld.y;
      const dz = temp.z - this.mouseWorld.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < MOUSE_INFLUENCE_RADIUS && dist > 0.01) {
        const force =
          (1 - dist / MOUSE_INFLUENCE_RADIUS) * MOUSE_INFLUENCE_STRENGTH;
        // Magnetic fluid effect: push away but also orbit slightly
        const angle = elapsed * 2 + i;
        temp.x += (dx / dist) * force + Math.cos(angle) * force * 0.3;
        temp.y += (dy / dist) * force + Math.sin(angle) * force * 0.3;
        temp.z += (dz / dist) * force;
      }

      // Scale pulsing
      const scale =
        this.scales[i]! * (0.8 + Math.sin(elapsed * 0.5 + i * 0.1) * 0.2);

      this.dummy.position.copy(temp);
      this.dummy.scale.setScalar(scale);
      this.dummy.updateMatrix();
      this.instancedMesh.setMatrixAt(i, this.dummy.matrix);
    }

    this.instancedMesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.instancedMesh.geometry.dispose();
    if (this.instancedMesh.material instanceof THREE.Material) {
      this.instancedMesh.material.dispose();
    }
    this.group.clear();
  }
}
