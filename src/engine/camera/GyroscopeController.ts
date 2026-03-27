import * as THREE from "three";
import { damp } from "@/lib/math";

/**
 * GyroscopeController — Tilt the phone to navigate 3D worlds.
 * Mobile-only. Requires HTTPS + user permission on iOS 13+.
 */
export class GyroscopeController {
  public camera: THREE.PerspectiveCamera;
  public enabled: boolean = false;

  private baseZ: number;
  private targetOffset: THREE.Vector2 = new THREE.Vector2(0, 0);
  private currentOffset: THREE.Vector2 = new THREE.Vector2(0, 0);
  private hasPermission: boolean = false;

  private readonly TILT_RANGE = 3;
  private readonly DAMPING = 5;

  constructor(camera: THREE.PerspectiveCamera, baseZ: number = 5) {
    this.camera = camera;
    this.baseZ = baseZ;
  }

  /** Request permission (required on iOS) and start listening */
  async requestPermission(): Promise<boolean> {
    // iOS 13+ requires explicit permission
    const dme = DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    if (typeof dme.requestPermission === "function") {
      try {
        const result = await dme.requestPermission();
        this.hasPermission = result === "granted";
      } catch {
        this.hasPermission = false;
      }
    } else {
      // Android and older iOS — no permission needed
      this.hasPermission = true;
    }

    if (this.hasPermission) {
      window.addEventListener("deviceorientation", this.onOrientation);
      this.enabled = true;
    }

    return this.hasPermission;
  }

  update(delta: number): void {
    if (!this.enabled) return;

    this.currentOffset.x = damp(
      this.currentOffset.x,
      this.targetOffset.x,
      this.DAMPING,
      delta,
    );
    this.currentOffset.y = damp(
      this.currentOffset.y,
      this.targetOffset.y,
      this.DAMPING,
      delta,
    );

    this.camera.position.x = this.currentOffset.x * this.TILT_RANGE;
    this.camera.position.y = this.currentOffset.y * this.TILT_RANGE * 0.6;
    this.camera.position.z = this.baseZ;
    this.camera.lookAt(0, 0, -10);
  }

  detach(): void {
    window.removeEventListener("deviceorientation", this.onOrientation);
    this.enabled = false;
  }

  private onOrientation = (e: DeviceOrientationEvent): void => {
    if (e.gamma === null || e.beta === null) return;

    // Normalize to -1..1
    // gamma: -90..90 (left-right tilt)
    // beta: -180..180 (front-back tilt)
    this.targetOffset.x = (e.gamma / 45);
    this.targetOffset.y = -((e.beta - 45) / 45); // 45° = neutral holding position
  };
}
