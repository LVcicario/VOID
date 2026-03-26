import { WebGPURenderer } from "three/webgpu";
import * as THREE from "three";

export interface RendererOptions {
  canvas: HTMLCanvasElement;
}

export class VoidRenderer {
  public renderer!: WebGPURenderer;
  public isWebGPU: boolean = false;

  private canvas: HTMLCanvasElement;

  constructor(options: RendererOptions) {
    this.canvas = options.canvas;
  }

  async init(): Promise<void> {
    // WebGPURenderer auto-falls back to WebGL backend if WebGPU is unavailable
    const renderer = new WebGPURenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
    });
    await renderer.init();
    this.renderer = renderer;

    // Check which backend was selected
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.isWebGPU = (this.renderer.backend as any).isWebGPUBackend === true;
    console.log(
      `[VOID] Renderer initialized (${this.isWebGPU ? "WebGPU" : "WebGL fallback"})`,
    );

    this.handleResize();
  }

  handleResize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio, 2);

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pixelRatio);
  }

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    this.renderer.render(scene, camera);
  }

  dispose(): void {
    this.renderer.dispose();
  }
}
