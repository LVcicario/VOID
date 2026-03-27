"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { WorldCanvas } from "@/components/canvas/WorldCanvas";
import { ProductUniverse } from "@/components/canvas/ProductUniverse";
import { Cursor } from "@/components/ui/Cursor";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { useWorldStore } from "@/stores/useWorldStore";
import { getActiveCollection } from "@/collections/registry";
import type { PieceDefinition } from "@/collections/types";

export default function MondePage(): React.ReactElement {
  const isWorldLoaded = useWorldStore((s) => s.isWorldLoaded);
  const hoveredProductSlug = useWorldStore((s) => s.hoveredProductSlug);

  const [activePiece, setActivePiece] = useState<PieceDefinition | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const worldContainerRef = useRef<HTMLDivElement>(null);

  // ── Enter product: cinematic zoom + color flood ──
  const enterProductUniverse = useCallback(
    (piece: PieceDefinition) => {
      if (isTransitioning || activePiece) return;
      setIsTransitioning(true);

      const accentColor = piece.universeColor ?? "#FFFFFF";

      const tl = gsap.timeline({
        onComplete: () => {
          setActivePiece(piece);
          setIsTransitioning(false);
        },
      });

      // 1. World zooms toward the product (approach feeling)
      if (worldContainerRef.current) {
        tl.to(worldContainerRef.current, {
          scale: 1.8,
          filter: "blur(6px) brightness(1.3)",
          duration: 0.6,
          ease: "power3.in",
        });
      }

      // 2. Color flood — accent color fills the screen from center outward
      if (overlayRef.current) {
        overlayRef.current.style.background = `radial-gradient(circle at 50% 50%, ${accentColor}ff 0%, ${accentColor}00 70%)`;
        tl.to(overlayRef.current, {
          opacity: 1,
          duration: 0.4,
          ease: "power2.in",
        }, "-=0.3");

        // 3. Full screen flood
        tl.to(overlayRef.current, {
          background: accentColor,
          duration: 0.2,
        });

        // 4. Fade out to reveal product universe
        tl.to(overlayRef.current, {
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          delay: 0.1,
        });
      }
    },
    [isTransitioning, activePiece],
  );

  // ── Exit product: reverse transition ──
  const exitProductUniverse = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setActivePiece(null);
        setIsTransitioning(false);
        if (worldContainerRef.current) {
          gsap.set(worldContainerRef.current, { scale: 1, filter: "none" });
        }
      },
    });

    // Quick color flash back to ARCANE magenta
    if (overlayRef.current) {
      overlayRef.current.style.background = "#C026D3";
      tl.fromTo(overlayRef.current,
        { opacity: 0.8 },
        { opacity: 0, duration: 0.7, ease: "power2.out" },
      );
    }
  }, [isTransitioning]);

  const handleCanvasClick = useCallback(() => {
    if (!hoveredProductSlug) return;

    const collection = getActiveCollection();
    if (!collection) return;

    for (const zone of collection.zones) {
      const piece = zone.pieces.find((p) => p.slug === hoveredProductSlug);
      if (piece) {
        enterProductUniverse(piece);
        return;
      }
    }
  }, [hoveredProductSlug, enterProductUniverse]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      <Cursor />

      {/* ── Transition overlay ── */}
      <div
        ref={overlayRef}
        className="pointer-events-none absolute inset-0 z-40 opacity-0"
      />

      {/* ── World layer ── */}
      {!activePiece && (
        <div ref={worldContainerRef} className="h-full w-full origin-center" onClick={handleCanvasClick}>
          <WorldCanvas />

          {!isWorldLoaded && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black">
              <p className="animate-pulse font-mono text-sm tracking-widest text-[#f5f0eb]/60">
                Ouverture du monde...
              </p>
            </div>
          )}

          {isWorldLoaded && (
            <div className="pointer-events-none absolute inset-0 z-10">
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#f5f0eb]/30">
                  {hoveredProductSlug
                    ? "Cliquez pour entrer dans la piece"
                    : "Scrollez pour plonger — Deplacez la souris pour observer"}
                </p>
              </div>

              {hoveredProductSlug && (
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[var(--void-color-accent)]/20">
                    <div className="h-2 w-2 rounded-full bg-[var(--void-color-accent)]" />
                  </div>
                </div>
              )}

              <div className="absolute left-8 top-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--void-color-accent)]/40">
                  ARCANE
                </p>
              </div>

              {/* Sound toggle */}
              <div className="pointer-events-auto absolute bottom-8 right-8">
                <SoundToggle />
              </div>

              <div className="pointer-events-auto absolute right-8 top-8">
                <Link
                  href="/"
                  className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f5f0eb]/25 transition-all duration-500 hover:tracking-[0.3em] hover:text-[var(--void-color-accent)]"
                >
                  ← Portail
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Product Universe layer ── */}
      {activePiece && (
        <div className="h-full w-full overflow-y-auto">
          <ProductUniverse piece={activePiece} onBack={exitProductUniverse} />
        </div>
      )}
    </main>
  );
}
