"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import { VoidEngine } from "@/engine/core/Engine";
import { Cursor } from "@/components/ui/Cursor";

const MANIFESTO_LINES = [
  "Ce qui couvre le corps",
  "devrait raconter le monde.",
];

export default function PortalPage(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<VoidEngine | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [revealedChars, setRevealedChars] = useState(0);
  const fullText = MANIFESTO_LINES.join(" ");

  const revealPortal = useCallback(() => {
    if (!loadingRef.current) return;

    // GSAP transition: fade out loading, reveal 3D
    gsap.to(loadingRef.current, {
      opacity: 0,
      duration: 1.8,
      ease: "power3.inOut",
      onComplete: () => {
        setIsLoading(false);
      },
    });

    // Fade in CTA as soon as loading fades
    setTimeout(() => {
      if (ctaRef.current) {
        gsap.fromTo(
          ctaRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.5, ease: "power2.out" },
        );
      }
    }, 800);
  }, []);

  // Manifesto text reveal during loading
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= fullText.length) {
          return prev;
        }
        return prev + 1;
      });
    }, 55);

    return () => clearInterval(interval);
  }, [isLoading, fullText.length]);

  // Engine initialization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;

    const initEngine = async (): Promise<void> => {
      try {
        const engine = new VoidEngine();
        await engine.init(canvas);
        if (disposed) {
          engine.dispose();
          return;
        }
        engineRef.current = engine;
        engine.start();

        // Wait for manifesto text to finish, then reveal
        const textDuration = fullText.length * 55 + 800;
        setTimeout(() => {
          if (!disposed) revealPortal();
        }, textDuration);
      } catch (error) {
        console.error("[VOID] Engine initialization failed:", error);
        setIsLoading(false);
      }
    };

    void initEngine();

    return () => {
      disposed = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [fullText.length, revealPortal]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      {/* Custom Cursor */}
      <Cursor />

      {/* 3D Canvas */}
      <canvas ref={canvasRef} className="void-canvas" />

      {/* Loading Manifesto */}
      {isLoading && (
        <div
          ref={loadingRef}
          className="absolute inset-0 z-20 flex items-center justify-center bg-black"
        >
          <p className="max-w-md px-8 font-mono text-sm leading-relaxed tracking-widest text-[#f5f0eb]/80">
            {fullText.slice(0, revealedChars)}
            <span className="animate-pulse text-[var(--void-color-accent)]">
              _
            </span>
          </p>
        </div>
      )}

      {/* UI Overlay — CTA centered */}
      <div className="absolute inset-0 z-10 flex items-center justify-center">
        <a
          ref={ctaRef}
          href="/monde"
          className="group pointer-events-auto relative flex flex-col items-center gap-6 px-12 py-8"
          style={{ opacity: 0 }}
        >
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border border-[var(--void-color-accent)]/0 transition-all duration-1000 group-hover:border-[var(--void-color-accent)]/20 group-hover:scale-110" />

          {/* Main text */}
          <span className="font-mono text-sm uppercase tracking-[0.4em] text-[#f5f0eb]/60 transition-all duration-700 group-hover:tracking-[0.6em] group-hover:text-[var(--void-color-accent)]">
            Entrer dans le vide
          </span>

          {/* Decorative line */}
          <div className="h-px w-8 bg-[var(--void-color-accent)]/30 transition-all duration-700 group-hover:w-16 group-hover:bg-[var(--void-color-accent)]/60" />
        </a>
      </div>
    </main>
  );
}
