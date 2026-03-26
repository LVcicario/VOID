"use client";

import { useEffect, useRef, useCallback } from "react";
import {
  CURSOR_SIZE_DEFAULT,
  CURSOR_SIZE_3D,
  CURSOR_TRAIL_DURATION_MS,
} from "@/lib/constants";
import { damp } from "@/lib/math";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  size: number;
}

export function Cursor(): React.ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const targetRef = useRef({ x: -100, y: -100 });
  const trailRef = useRef<TrailPoint[]>([]);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef(0);
  const isOverCanvasRef = useRef(false);
  const isTouchRef = useRef(false);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    targetRef.current.x = e.clientX;
    targetRef.current.y = e.clientY;
  }, []);

  const handleMouseEnterCanvas = useCallback(() => {
    isOverCanvasRef.current = true;
  }, []);

  const handleMouseLeaveCanvas = useCallback(() => {
    isOverCanvasRef.current = false;
  }, []);

  useEffect(() => {
    // Detect touch device — don't show custom cursor
    const checkTouch = (): void => {
      isTouchRef.current = true;
    };
    window.addEventListener("touchstart", checkTouch, { once: true });

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove);

    // Listen for canvas hover (3D canvas elements)
    const canvasElements = document.querySelectorAll(".void-canvas");
    canvasElements.forEach((el) => {
      el.addEventListener("mouseenter", handleMouseEnterCanvas);
      el.addEventListener("mouseleave", handleMouseLeaveCanvas);
    });

    // Activate cursor-hiding class
    document.body.classList.add("cursor-active");

    const tick = (time: number): void => {
      if (isTouchRef.current) return;

      const delta = lastTimeRef.current ? (time - lastTimeRef.current) / 1000 : 0.016;
      lastTimeRef.current = time;

      // Smooth follow
      posRef.current.x = damp(posRef.current.x, targetRef.current.x, 15, delta);
      posRef.current.y = damp(posRef.current.y, targetRef.current.y, 15, delta);

      // Add trail point
      const currentSize = isOverCanvasRef.current
        ? CURSOR_SIZE_3D
        : CURSOR_SIZE_DEFAULT;

      trailRef.current.push({
        x: posRef.current.x,
        y: posRef.current.y,
        age: 0,
        size: currentSize,
      });

      // Update trail ages and cull old points
      trailRef.current = trailRef.current
        .map((p) => ({ ...p, age: p.age + delta * 1000 }))
        .filter((p) => p.age < CURSOR_TRAIL_DURATION_MS);

      // Draw
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Get accent color from CSS
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--void-color-accent")
          .trim() || "#C026D3";

      // Draw trail
      for (const point of trailRef.current) {
        const alpha = 1 - point.age / CURSOR_TRAIL_DURATION_MS;
        const trailSize = point.size * 0.6 * alpha;

        ctx.beginPath();
        ctx.arc(point.x, point.y, trailSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = `${accent}${Math.round(alpha * 0.15 * 255)
          .toString(16)
          .padStart(2, "0")}`;
        ctx.fill();
      }

      // Draw main orb
      const orbSize = currentSize;

      // Outer glow
      const gradient = ctx.createRadialGradient(
        posRef.current.x,
        posRef.current.y,
        0,
        posRef.current.x,
        posRef.current.y,
        orbSize,
      );
      gradient.addColorStop(0, `${accent}40`);
      gradient.addColorStop(0.5, `${accent}15`);
      gradient.addColorStop(1, `${accent}00`);

      ctx.beginPath();
      ctx.arc(posRef.current.x, posRef.current.y, orbSize, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Inner core
      ctx.beginPath();
      ctx.arc(
        posRef.current.x,
        posRef.current.y,
        orbSize * 0.15,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = `${accent}cc`;
      ctx.fill();

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchstart", checkTouch);
      document.body.classList.remove("cursor-active");
      canvasElements.forEach((el) => {
        el.removeEventListener("mouseenter", handleMouseEnterCanvas);
        el.removeEventListener("mouseleave", handleMouseLeaveCanvas);
      });
    };
  }, [handleMouseMove, handleMouseEnterCanvas, handleMouseLeaveCanvas]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    />
  );
}
