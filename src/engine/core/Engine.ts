import * as THREE from "three";
import { pass } from "three/tsl";
import { PostProcessing } from "three/webgpu";
import { bloom } from "three/examples/jsm/tsl/display/BloomNode.js";
import { VoidRenderer } from "./Renderer";
import { ParticleField } from "../objects/ParticleField";

/**
 * VoidEngine — Main engine singleton.
 * Manages the render loop, scene, camera, and all subsystems.
 * Framework-agnostic: no React imports.
 */
export class VoidEngine {
  private renderer: VoidRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private postProcessing: PostProcessing | null = null;
  private animationFrameId: number | null = null;
  private timer: THREE.Timer = new THREE.Timer();
  private isRunning: boolean = false;

  // Portal objects
  private particles: ParticleField | null = null;
  private mouse: THREE.Vector2 = new THREE.Vector2(0, 0);
  private raycaster: THREE.Raycaster = new THREE.Raycaster();
  private mousePlane: THREE.Plane = new THREE.Plane(
    new THREE.Vector3(0, 0, 1),
    0,
  );
  private mouseWorld3D: THREE.Vector3 = new THREE.Vector3();

  async init(canvas: HTMLCanvasElement): Promise<void> {
    // Renderer
    this.renderer = new VoidRenderer({ canvas });
    await this.renderer.init();

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    // Fog for depth
    this.scene.fog = new THREE.FogExp2(0x000000, 0.08);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    this.camera.position.z = 6;

    // Portal particle field
    this.setupPortal();

    // Post-processing (bloom)
    this.setupPostProcessing();

    // Event listeners
    window.addEventListener("resize", this.handleResize);
    window.addEventListener("mousemove", this.handleMouseMove);
  }

  private setupPortal(): void {
    if (!this.scene) return;

    this.particles = new ParticleField("#C026D3");
    this.scene.add(this.particles.group);

    // Slight tilt for cinematic perspective
    this.scene.rotation.x = 0.1;
  }

  private setupPostProcessing(): void {
    if (!this.renderer || !this.scene || !this.camera) return;

    try {
      this.postProcessing = new PostProcessing(this.renderer.renderer);

      const scenePass = pass(this.scene, this.camera);
      const scenePassColor = scenePass.getTextureNode("output");

      // Bloom: subtle atmospheric glow
      const bloomPass = bloom(scenePassColor, 0.8, 0.4, 0.1);

      this.postProcessing.outputNode = scenePassColor.add(bloomPass);
    } catch (error) {
      console.warn("[VOID] Post-processing setup failed, rendering without bloom:", error);
      this.postProcessing = null;
    }
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.tick();
  }

  private tick = (): void => {
    if (!this.isRunning) return;

    this.timer.update();
    const elapsed = this.timer.getElapsed();

    // Slow camera breathing
    if (this.camera) {
      this.camera.position.x = Math.sin(elapsed * 0.15) * 0.5;
      this.camera.position.y = Math.cos(elapsed * 0.1) * 0.3;
      this.camera.lookAt(0, 0, 0);
    }

    // Update mouse projection to 3D
    this.updateMouseWorld();

    // Update particles
    if (this.particles) {
      this.particles.update(elapsed);
    }

    // Render (with or without post-processing)
    if (this.postProcessing) {
      this.postProcessing.render();
    } else if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }

    this.animationFrameId = requestAnimationFrame(this.tick);
  };

  private updateMouseWorld(): void {
    if (!this.camera) return;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    this.raycaster.ray.intersectPlane(this.mousePlane, this.mouseWorld3D);

    if (this.particles) {
      this.particles.setMouseWorld(
        this.mouseWorld3D.x,
        this.mouseWorld3D.y,
        this.mouseWorld3D.z,
      );
    }
  }

  private handleMouseMove = (e: MouseEvent): void => {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  stop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private handleResize = (): void => {
    if (!this.camera || !this.renderer) return;

    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.handleResize();
  };

  dispose(): void {
    this.stop();
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("mousemove", this.handleMouseMove);

    this.particles?.dispose();
    this.postProcessing?.dispose();
    this.renderer?.dispose();

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.particles = null;
    this.postProcessing = null;
  }

  get isWebGPU(): boolean {
    return this.renderer?.isWebGPU ?? false;
  }
}
