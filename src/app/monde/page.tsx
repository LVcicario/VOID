"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { WorldCanvas } from "@/components/canvas/WorldCanvas";
import { ProductUniverse } from "@/components/canvas/ProductUniverse";
import { Cursor } from "@/components/ui/Cursor";
import { useWorldStore } from "@/stores/useWorldStore";
import { getActiveCollection } from "@/collections/registry";
import type { PieceDefinition } from "@/collections/types";

export default function MondePage(): React.ReactElement {
  const isWorldLoaded = useWorldStore((s) => s.isWorldLoaded);
  const hoveredProductSlug = useWorldStore((s) => s.hoveredProductSlug);

  const [activePiece, setActivePiece] = useState<PieceDefinition | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const flashRef = useRef<HTMLDivElement>(null);
  const worldContainerRef = useRef<HTMLDivElement>(null);
  const productContainerRef = useRef<HTMLDivElement>(null);

  const enterProductUniverse = useCallback(
    (piece: PieceDefinition) => {
      if (isTransitioning || activePiece) return;
      setIsTransitioning(true);

      const tl = gsap.timeline({
        onComplete: () => {
          setActivePiece(piece);
          setIsTransitioning(false);
        },
      });

      // 1. Flash screen with the product's universe color
      if (flashRef.current) {
        flashRef.current.style.backgroundColor =
          piece.universeColor ?? "#FFFFFF";

        tl.to(flashRef.current, {
          opacity: 1,
          duration: 0.4,
          ease: "power4.in",
        });

        // 2. Zoom world container (warp effect)
        if (worldContainerRef.current) {
          tl.to(
            worldContainerRef.current,
            {
              scale: 3,
              filter: "blur(20px)",
              duration: 0.4,
              ease: "power4.in",
            },
            "<",
          );
        }

        // 3. Hold flash briefly
        tl.to(flashRef.current, {
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          delay: 0.15,
        });
      }
    },
    [isTransitioning, activePiece],
  );

  const exitProductUniverse = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setActivePiece(null);
        setIsTransitioning(false);
        // Reset world container
        if (worldContainerRef.current) {
          gsap.set(worldContainerRef.current, {
            scale: 1,
            filter: "none",
          });
        }
      },
    });

    // Flash back
    if (flashRef.current) {
      flashRef.current.style.backgroundColor = "#C026D3";
      tl.to(flashRef.current, {
        opacity: 1,
        duration: 0.3,
        ease: "power4.in",
      });
      tl.to(flashRef.current, {
        opacity: 0,
        duration: 0.5,
        ease: "power2.out",
        delay: 0.1,
      });
    }
  }, [isTransitioning]);

  // Handle click on the canvas to detect product clicks
  const handleCanvasClick = useCallback(() => {
    if (!hoveredProductSlug) return;

    const collection = getActiveCollection();
    if (!collection) return;

    // Find the piece definition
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

      {/* ── Transition flash overlay ── */}
      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 z-40 opacity-0"
      />

      {/* ── World layer ── */}
      {!activePiece && (
        <div ref={worldContainerRef} className="h-full w-full" onClick={handleCanvasClick}>
          <WorldCanvas />

          {/* Loading state */}
          {!isWorldLoaded && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black">
              <p className="animate-pulse font-mono text-sm tracking-widest text-[#f5f0eb]/60">
                Ouverture du monde...
              </p>
            </div>
          )}

          {/* HUD */}
          {isWorldLoaded && (
            <div className="pointer-events-none absolute inset-0 z-10">
              {/* Navigation hint */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#f5f0eb]/30">
                  {hoveredProductSlug
                    ? "Cliquez pour entrer dans la piece"
                    : "Scrollez pour plonger — Deplacez la souris pour observer"}
                </p>
              </div>

              {/* Product hover indicator */}
              {hoveredProductSlug && (
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[var(--void-color-accent)]/20">
                    <div className="h-2 w-2 rounded-full bg-[var(--void-color-accent)]" />
                  </div>
                </div>
              )}

              {/* Collection name */}
              <div className="absolute left-8 top-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--void-color-accent)]/40">
                  ARCANE
                </p>
              </div>

              {/* Back to portal */}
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
        <div ref={productContainerRef} className="h-full w-full">
          <ProductUniverse piece={activePiece} onBack={exitProductUniverse} />
        </div>
      )}
    </main>
  );
}
