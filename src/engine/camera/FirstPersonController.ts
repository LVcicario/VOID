import * as THREE from "three";
import { damp } from "@/lib/math";

const MOVE_SPEED = 4;
const LOOK_SPEED = 0.002;
const DAMPING = 8;

/**
 * FirstPersonController — WASD + mouse-look navigation.
 * Used for exploring worlds in first person.
 * Smooth damped movement for cinematic feel.
 */
export class FirstPersonController {
  public camera: THREE.PerspectiveCamera;
  public enabled: boolean = true;

  private velocity: THREE.Vector3 = new THREE.Vector3();
  private targetVelocity: THREE.Vector3 = new THREE.Vector3();
  private euler: THREE.Euler = new THREE.Euler(0, 0, 0, "YXZ");
  private isPointerLocked: boolean = false;

  private keys: Set<string> = new Set();
  private canvas: HTMLCanvasElement | null = null;

  // Movement direction vectors
  private forward: THREE.Vector3 = new THREE.Vector3();
  private right: THREE.Vector3 = new THREE.Vector3();

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.euler.setFromQuaternion(camera.quaternion);
  }

  /**
   * Attach event listeners to the canvas.
   */
  attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;

    canvas.addEventListener("click", this.requestPointerLock);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
    document.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("keyup", this.onKeyUp);
  }

  /**
   * Detach event listeners.
   */
  detach(): void {
    if (this.canvas) {
      this.canvas.removeEventListener("click", this.requestPointerLock);
    }
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
    document.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener("keydown", this.onKeyDown);
    document.removeEventListener("keyup", this.onKeyUp);

    if (this.isPointerLocked) {
      document.exitPointerLock();
    }
  }

  /**
   * Update each frame. Returns the camera's new position.
   */
  update(delta: number): void {
    if (!this.enabled) return;

    // Calculate movement direction from keys
    this.targetVelocity.set(0, 0, 0);

    this.camera.getWorldDirection(this.forward);
    this.forward.y = 0;
    this.forward.normalize();
    this.right.crossVectors(this.forward, new THREE.Vector3(0, 1, 0)).normalize();

    if (this.keys.has("w") || this.keys.has("arrowup")) {
      this.targetVelocity.add(this.forward.clone().multiplyScalar(MOVE_SPEED));
    }
    if (this.keys.has("s") || this.keys.has("arrowdown")) {
      this.targetVelocity.add(this.forward.clone().multiplyScalar(-MOVE_SPEED));
    }
    if (this.keys.has("a") || this.keys.has("arrowleft")) {
      this.targetVelocity.add(this.right.clone().multiplyScalar(-MOVE_SPEED));
    }
    if (this.keys.has("d") || this.keys.has("arrowright")) {
      this.targetVelocity.add(this.right.clone().multiplyScalar(MOVE_SPEED));
    }

    // Vertical movement (space/shift)
    if (this.keys.has(" ")) {
      this.targetVelocity.y += MOVE_SPEED * 0.7;
    }
    if (this.keys.has("shift")) {
      this.targetVelocity.y -= MOVE_SPEED * 0.7;
    }

    // Damp velocity for smooth feel
    this.velocity.x = damp(this.velocity.x, this.targetVelocity.x, DAMPING, delta);
    this.velocity.y = damp(this.velocity.y, this.targetVelocity.y, DAMPING, delta);
    this.velocity.z = damp(this.velocity.z, this.targetVelocity.z, DAMPING, delta);

    // Apply movement
    this.camera.position.add(this.velocity.clone().multiplyScalar(delta));

    // Apply rotation
    this.camera.quaternion.setFromEuler(this.euler);
  }

  /**
   * Teleport camera to a position looking at a target.
   */
  teleportTo(position: THREE.Vector3, lookAt: THREE.Vector3): void {
    this.camera.position.copy(position);
    this.camera.lookAt(lookAt);
    this.euler.setFromQuaternion(this.camera.quaternion);
    this.velocity.set(0, 0, 0);
    this.targetVelocity.set(0, 0, 0);
  }

  private requestPointerLock = (): void => {
    if (this.enabled) {
      this.canvas?.requestPointerLock();
    }
  };

  private onPointerLockChange = (): void => {
    this.isPointerLocked = document.pointerLockElement === this.canvas;
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (!this.isPointerLocked || !this.enabled) return;

    this.euler.y -= e.movementX * LOOK_SPEED;
    this.euler.x -= e.movementY * LOOK_SPEED;

    // Clamp vertical look
    this.euler.x = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, this.euler.x));
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.key.toLowerCase());
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.key.toLowerCase());
  };
}
