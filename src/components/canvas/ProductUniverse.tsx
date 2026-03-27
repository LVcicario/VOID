"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ProductScene, type ProductSceneAPI } from "./ProductScene";
import { ColorwaySelector } from "@/components/ui/ColorwaySelector";
import { SizeSelector } from "@/components/ui/SizeSelector";
import { AcquireButton } from "@/components/ui/AcquireButton";
import { ProductStory } from "@/components/scrollytelling/ProductStory";
import { CheckoutOverlay } from "@/components/ui/CheckoutOverlay";
import { ConfirmationOverlay } from "@/components/ui/ConfirmationOverlay";
import type { PieceDefinition } from "@/collections/types";

type FlowState = "browsing" | "checkout" | "processing" | "confirmed";

interface ProductUniverseProps {
  piece: PieceDefinition;
  onBack: () => void;
}

export function ProductUniverse({
  piece,
  onBack,
}: ProductUniverseProps): React.ReactElement {
  const sceneRef = useRef<ProductSceneAPI>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const [flowState, setFlowState] = useState<FlowState>("browsing");
  const [selectedColorway, setSelectedColorway] = useState(
    piece.colorways[0]?.hex ?? piece.universeColor ?? "#FFFFFF",
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const accentColor = piece.universeColor ?? "#FFFFFF";
  const hasImages = piece.images && piece.images.length > 0;

  // ── Image parallax ──
  useEffect(() => {
    if (!imageRef.current) return;
    const handleMouse = (e: MouseEvent): void => {
      if (!imageRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * 6;
      gsap.to(imageRef.current, { x, y, duration: 0.8, ease: "power2.out" });
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  // ── Image entrance + levitation ──
  useEffect(() => {
    if (!imageRef.current) return;
    gsap.fromTo(imageRef.current,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 1.5, ease: "power3.out", delay: 0.3 },
    );
    gsap.to(imageRef.current, {
      y: -10, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1,
    });
    gsap.to(imageRef.current, {
      rotateZ: 0.8, rotateY: 1.5, duration: 3.5, ease: "sine.inOut", yoyo: true, repeat: -1,
    });
  }, []);

  const handleImageEnter = useCallback(() => {
    if (!imageRef.current) return;
    gsap.to(imageRef.current, { scale: 1.05, duration: 0.6, ease: "power2.out" });
  }, []);

  const handleImageLeave = useCallback(() => {
    if (!imageRef.current) return;
    gsap.to(imageRef.current, { scale: 1, duration: 0.8, ease: "power2.out" });
  }, []);

  const handleColorwayChange = useCallback((hex: string) => {
    setSelectedColorway(hex);
    sceneRef.current?.sweepColor(hex);
  }, []);

  const handleAcquire = useCallback(() => {
    if (!selectedSize) return;
    setTimeout(() => setFlowState("checkout"), 100);
  }, [selectedSize]);

  const handleCloseCheckout = useCallback(() => {
    setFlowState("browsing");
  }, []);

  const handleConfirmPurchase = useCallback(() => {
    setFlowState("processing");
    setTimeout(() => {
      sceneRef.current?.flyToCamera();
      if (imageRef.current) {
        gsap.to(imageRef.current, { scale: 1.8, opacity: 0, duration: 0.9, ease: "power4.in" });
      }
      setTimeout(() => {
        if (flashRef.current) {
          flashRef.current.style.backgroundColor = "#FFFFFF";
          gsap.fromTo(flashRef.current,
            { opacity: 0.9 },
            { opacity: 0, duration: 1.0, ease: "power2.out",
              onComplete: () => setFlowState("confirmed") },
          );
        }
      }, 700);
    }, 1500);
  }, []);

  const handleContinue = useCallback(() => { onBack(); }, [onBack]);

  // Story scroll → 3D form reacts
  const handleStoryProgress = useCallback((progress: number) => {
    // Tilt the 3D form as user reads the story
    if (!sceneRef.current) return;
    // We could expose a tilt method, for now it's a visual cue via CSS
    void progress;
  }, []);

  return (
    <div className="relative h-full w-full">
      {/* ── Flash overlay ── */}
      <div
        ref={flashRef}
        className="pointer-events-none fixed inset-0 z-[60] opacity-0"
      />

      {/* ── Fixed layer: 3D + Photo + Nav ── */}
      <div className="fixed inset-0 z-0">
        {/* 3D Scene */}
        <ProductScene ref={sceneRef} piece={piece} />

        {/* Product photo */}
        {hasImages && flowState !== "confirmed" && (
          <div className="absolute inset-y-0 left-0 z-[2] flex w-full items-center justify-center lg:w-[50%]">
            <div
              ref={imageRef}
              className="relative cursor-pointer"
              style={{ maxHeight: "75%", maxWidth: "45%", perspective: "800px" }}
              onMouseEnter={handleImageEnter}
              onMouseLeave={handleImageLeave}
            >
              <div
                className="absolute inset-0 -m-10 rounded-3xl opacity-15 blur-3xl"
                style={{ backgroundColor: accentColor }}
              />
              <Image
                src={piece.images![0]!}
                alt={piece.name}
                width={600}
                height={800}
                className="relative h-auto max-h-[70vh] w-auto object-contain"
                style={{ filter: `drop-shadow(0 0 80px ${accentColor}25)` }}
                priority
              />
            </div>
          </div>
        )}

        {/* Top nav — always visible */}
        <div className="absolute left-6 top-6 z-10 lg:left-8 lg:top-8">
          <button
            onClick={onBack}
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/30 transition-all duration-500 hover:tracking-[0.3em] hover:text-white"
          >
            ← Retour
          </button>
        </div>
        <div className="absolute right-6 top-6 z-10 lg:right-8 lg:top-8">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/15">
            ARCANE
          </span>
        </div>
      </div>

      {/* ── Scrollable content layer ── */}
      {flowState === "browsing" && (
        <div className="relative z-[3]">
          {/* First screen: header + CTA (visible immediately) */}
          <div className="flex min-h-screen flex-col justify-center lg:ml-[50%] lg:max-w-lg lg:pl-8 lg:pr-12">
            <div className="flex flex-col gap-5 p-6 lg:p-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">
                {piece.category}
              </p>

              <h1
                className="font-mono text-3xl font-light uppercase tracking-[0.15em] lg:text-5xl"
                style={{ color: accentColor, textShadow: `0 0 40px ${accentColor}30` }}
              >
                {piece.name}
              </h1>

              <p className="max-w-sm font-mono text-[12px] leading-relaxed text-white/45">
                {piece.description}
              </p>

              <div className="flex items-baseline gap-4">
                <p className="font-mono text-2xl" style={{ color: accentColor }}>
                  {piece.price.amount} €
                </p>
                {selectedSize && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/25">
                    {selectedSize}
                  </span>
                )}
              </div>

              {/* Scroll hint */}
              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.3em] text-white/15">
                ↓ Scrollez pour decouvrir l&apos;histoire
              </p>
            </div>
          </div>

          {/* Story section — scroll-driven */}
          {piece.story.length > 0 && (
            <div className="lg:ml-[50%] lg:max-w-lg lg:pl-8 lg:pr-12">
              <div className="p-6 lg:p-0">
                <ProductStory
                  steps={piece.story}
                  accentColor={accentColor}
                  onProgress={handleStoryProgress}
                />
              </div>
            </div>
          )}

          {/* Details section: colorways + sizes + acquire */}
          <div className="flex min-h-screen flex-col justify-center lg:ml-[50%] lg:max-w-lg lg:pl-8 lg:pr-12">
            <div className="flex flex-col gap-8 p-6 lg:p-0">
              {/* Colorways */}
              {piece.colorways.length > 1 && (
                <ColorwaySelector
                  colorways={piece.colorways}
                  selected={selectedColorway}
                  onSelect={handleColorwayChange}
                  accentColor={accentColor}
                />
              )}

              {/* Sizes */}
              <SizeSelector
                sizes={piece.sizes}
                selected={selectedSize}
                onSelect={setSelectedSize}
                accentColor={accentColor}
              />

              {/* CTA */}
              <div className="flex flex-col gap-3 pt-4">
                <AcquireButton accentColor={accentColor} onAcquire={handleAcquire} />
                {!selectedSize && (
                  <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/15">
                    Selectionnez une taille
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Checkout ── */}
      {(flowState === "checkout" || flowState === "processing") && selectedSize && (
        <CheckoutOverlay
          piece={piece}
          selectedColorway={selectedColorway}
          selectedSize={selectedSize}
          accentColor={accentColor}
          isProcessing={flowState === "processing"}
          onConfirm={handleConfirmPurchase}
          onClose={handleCloseCheckout}
        />
      )}

      {/* ── Confirmation ── */}
      {flowState === "confirmed" && selectedSize && (
        <ConfirmationOverlay
          piece={piece}
          selectedColorway={selectedColorway}
          selectedSize={selectedSize}
          accentColor={accentColor}
          onContinue={handleContinue}
        />
      )}
    </div>
  );
}
