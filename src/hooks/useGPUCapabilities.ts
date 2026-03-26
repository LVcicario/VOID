"use client";

import { useEffect, useState } from "react";

interface GPUCapabilities {
  hasWebGPU: boolean;
  hasWebGL2: boolean;
  isMobile: boolean;
  devicePixelRatio: number;
  isReady: boolean;
}

export function useGPUCapabilities(): GPUCapabilities {
  const [capabilities, setCapabilities] = useState<GPUCapabilities>({
    hasWebGPU: false,
    hasWebGL2: false,
    isMobile: false,
    devicePixelRatio: 1,
    isReady: false,
  });

  useEffect(() => {
    const detect = async (): Promise<void> => {
      const hasWebGPU =
        typeof navigator !== "undefined" && "gpu" in navigator;

      let webGPUAvailable = false;
      if (hasWebGPU) {
        try {
          const adapter = await navigator.gpu.requestAdapter();
          webGPUAvailable = adapter !== null;
        } catch {
          webGPUAvailable = false;
        }
      }

      const testCanvas = document.createElement("canvas");
      const hasWebGL2 = !!testCanvas.getContext("webgl2");

      const isMobile =
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);

      setCapabilities({
        hasWebGPU: webGPUAvailable,
        hasWebGL2,
        isMobile,
        devicePixelRatio: Math.min(window.devicePixelRatio, 2),
        isReady: true,
      });
    };

    void detect();
  }, []);

  return capabilities;
}
