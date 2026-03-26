import * as THREE from "three";
import { gsap } from "gsap";

/**
 * CinematicController — Smooth camera path transitions.
 * Used for zone transitions, product reveals, and cinematic moments.
 */
export class CinematicController {
  public camera: THREE.PerspectiveCamera;
  public isAnimating: boolean = false;

  private currentTween: gsap.core.Tween | null = null;

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
  }

  /**
   * Smoothly move camera to a new position and look target.
   */
  async transitionTo(
    position: THREE.Vector3Like,
    lookAt: THREE.Vector3Like,
    duration: number = 2.4,
    ease: string = "power3.inOut",
  ): Promise<void> {
    if (this.currentTween) {
      this.currentTween.kill();
    }

    this.isAnimating = true;

    const lookTarget = { x: 0, y: 0, z: 0 };
    const currentLook = new THREE.Vector3();
    this.camera.getWorldDirection(currentLook);
    currentLook.add(this.camera.position);

    lookTarget.x = currentLook.x;
    lookTarget.y = currentLook.y;
    lookTarget.z = currentLook.z;

    return new Promise<void>((resolve) => {
      // Animate position
      gsap.to(this.camera.position, {
        x: position.x,
        y: position.y,
        z: position.z,
        duration,
        ease,
      });

      // Animate look target
      this.currentTween = gsap.to(lookTarget, {
        x: lookAt.x,
        y: lookAt.y,
        z: lookAt.z,
        duration,
        ease,
        onUpdate: () => {
          this.camera.lookAt(lookTarget.x, lookTarget.y, lookTarget.z);
        },
        onComplete: () => {
          this.isAnimating = false;
          this.currentTween = null;
          resolve();
        },
      });
    });
  }

  /**
   * Cancel any ongoing transition.
   */
  cancel(): void {
    if (this.currentTween) {
      this.currentTween.kill();
      this.currentTween = null;
      this.isAnimating = false;
    }
  }

  dispose(): void {
    this.cancel();
  }
}
