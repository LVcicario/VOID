import * as THREE from "three";
import { damp } from "@/lib/math";

/**
 * SpatialController — Smooth, intuitive camera for exploring 3D worlds.
 *
 * No pointer lock. No WASD. Just:
 * - Mouse position → camera orientation (gentle parallax)
 * - Scroll → move forward/backward through the world
 * - Click on product → smooth approach transition
 *
 * Feels like drifting, not walking.
 */
export class SpatialController {
  public camera: THREE.PerspectiveCamera;
  public enabled: boolean = true;

  /** Current scroll depth (Z position in world) */
  private scrollZ: number = 5;
  private targetScrollZ: number = 5;

  /** Mouse-driven look offset */
  private lookOffset: THREE.Vector2 = new THREE.Vector2(0, 0);
  private targetLookOffset: THREE.Vector2 = new THREE.Vector2(0, 0);

  /** Base position (can be changed when navigating to zones) */
  private basePosition: THREE.Vector3 = new THREE.Vector3(0, 0, 5);
  private baseLookAt: THREE.Vector3 = new THREE.Vector3(0, 0, -10);

  /** Scroll boundaries */
  private minZ: number = -25;
  private maxZ: number = 8;

  /** Mouse influence strength */
  private readonly LOOK_RANGE_X = 3;
  private readonly LOOK_RANGE_Y = 2;
  private readonly SCROLL_SPEED = 0.008;
  private readonly DAMPING = 4;

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
  }

  attach(canvas: HTMLCanvasElement): void {
    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("mousemove", this.onMouseMove);

    // Touch support
    canvas.addEventListener("touchmove", this.onTouchMove, { passive: false });
    let lastTouchY = 0;
    canvas.addEventListener("touchstart", (e) => {
      if (e.touches[0]) lastTouchY = e.touches[0].clientY;
    });
    canvas.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (e.touches[0]) {
        const deltaY = lastTouchY - e.touches[0].clientY;
        lastTouchY = e.touches[0].clientY;
        this.targetScrollZ -= deltaY * this.SCROLL_SPEED * 3;
        this.targetScrollZ = Math.max(
          this.minZ,
          Math.min(this.maxZ, this.targetScrollZ),
        );
      }
    });
  }

  detach(): void {
    window.removeEventListener("mousemove", this.onMouseMove);
  }

  /**
   * Set the camera's home position and look target.
   */
  setHome(position: THREE.Vector3, lookAt: THREE.Vector3): void {
    this.basePosition.copy(position);
    this.baseLookAt.copy(lookAt);
    this.scrollZ = position.z;
    this.targetScrollZ = position.z;
  }

  /**
   * Set scroll boundaries.
   */
  setBounds(minZ: number, maxZ: number): void {
    this.minZ = minZ;
    this.maxZ = maxZ;
  }

  /**
   * Update each frame.
   */
  update(delta: number): void {
    if (!this.enabled) return;

    // Smooth scroll
    this.scrollZ = damp(this.scrollZ, this.targetScrollZ, this.DAMPING, delta);

    // Smooth look offset
    this.lookOffset.x = damp(
      this.lookOffset.x,
      this.targetLookOffset.x,
      this.DAMPING,
      delta,
    );
    this.lookOffset.y = damp(
      this.lookOffset.y,
      this.targetLookOffset.y,
      this.DAMPING,
      delta,
    );

    // Apply position: base X/Y + mouse offset, scroll Z
    this.camera.position.set(
      this.basePosition.x + this.lookOffset.x * this.LOOK_RANGE_X,
      this.basePosition.y + this.lookOffset.y * this.LOOK_RANGE_Y,
      this.scrollZ,
    );

    // Look at: base look target offset by mouse
    this.camera.lookAt(
      this.baseLookAt.x + this.lookOffset.x * 1.5,
      this.baseLookAt.y + this.lookOffset.y * 1.0,
      this.baseLookAt.z,
    );
  }

  /**
   * Get current depth percentage (0 = start, 1 = deepest).
   */
  getDepthProgress(): number {
    return (this.maxZ - this.scrollZ) / (this.maxZ - this.minZ);
  }

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    if (!this.enabled) return;

    this.targetScrollZ -= e.deltaY * this.SCROLL_SPEED;
    this.targetScrollZ = Math.max(
      this.minZ,
      Math.min(this.maxZ, this.targetScrollZ),
    );
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (!this.enabled) return;

    // Normalize to -1..1
    this.targetLookOffset.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetLookOffset.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };

  private onTouchMove = (e: TouchEvent): void => {
    e.preventDefault();
  };
}
