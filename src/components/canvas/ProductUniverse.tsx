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
  const uiRef = useRef<HTMLDivElement>(null);

  const [flowState, setFlowState] = useState<FlowState>("browsing");
  const [selectedColorway, setSelectedColorway] = useState(
    piece.colorways[0]?.hex ?? piece.universeColor ?? "#FFFFFF",
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const accentColor = piece.universeColor ?? "#FFFFFF";
  const hasImages = piece.images && piece.images.length > 0;

  // ── Product image parallax ──
  useEffect(() => {
    if (!imageRef.current) return;
    const handleMouse = (e: MouseEvent): void => {
      if (!imageRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 12;
      const y = (e.clientY / window.innerHeight - 0.5) * 8;
      gsap.to(imageRef.current, { x, y, duration: 0.8, ease: "power2.out" });
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  // ── Image entrance + continuous levitation ──
  useEffect(() => {
    if (!imageRef.current) return;

    // Entrance
    gsap.fromTo(imageRef.current,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 1.5, ease: "power3.out", delay: 0.3 },
    );

    // Continuous levitation — slow up/down float
    const img = imageRef.current;
    gsap.to(img, {
      y: -10,
      duration: 2.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
    // Subtle rotation tilt
    gsap.to(img, {
      rotateZ: 0.8,
      rotateY: 1.5,
      duration: 3.5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }, []);

  // ── Image hover effect ──
  const handleImageEnter = useCallback(() => {
    if (!imageRef.current) return;
    gsap.to(imageRef.current, {
      scale: 1.06,
      duration: 0.6,
      ease: "power2.out",
    });
    // Intensify glow
    const glow = imageRef.current.querySelector(".image-glow");
    if (glow) {
      gsap.to(glow, { opacity: 0.35, duration: 0.6 });
    }
  }, []);

  const handleImageLeave = useCallback(() => {
    if (!imageRef.current) return;
    gsap.to(imageRef.current, {
      scale: 1,
      duration: 0.8,
      ease: "power2.out",
    });
    const glow = imageRef.current.querySelector(".image-glow");
    if (glow) {
      gsap.to(glow, { opacity: 0.15, duration: 0.8 });
    }
  }, []);

  // ── Colorway → sweep wave ──
  const handleColorwayChange = useCallback((hex: string) => {
    setSelectedColorway(hex);
    sceneRef.current?.sweepColor(hex);
  }, []);

  // ── Acquire → checkout ──
  const handleAcquire = useCallback(() => {
    if (!selectedSize) return;
    if (uiRef.current) {
      gsap.to(uiRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" });
    }
    if (imageRef.current) {
      gsap.to(imageRef.current, {
        filter: "blur(8px) brightness(0.5)", scale: 0.95,
        duration: 0.5, ease: "power2.out",
      });
    }
    setTimeout(() => setFlowState("checkout"), 300);
  }, [selectedSize]);

  // ── Close checkout ──
  const handleCloseCheckout = useCallback(() => {
    setFlowState("browsing");
    if (uiRef.current) {
      gsap.to(uiRef.current, { opacity: 1, duration: 0.4, ease: "power2.out" });
    }
    if (imageRef.current) {
      gsap.to(imageRef.current, {
        filter: "blur(0px) brightness(1)", scale: 1,
        duration: 0.4, ease: "power2.out",
      });
    }
  }, []);

  // ── Confirm purchase ──
  const handleConfirmPurchase = useCallback(() => {
    setFlowState("processing");
    setTimeout(() => {
      sceneRef.current?.flyToCamera();
      if (imageRef.current) {
        gsap.to(imageRef.current, {
          scale: 1.8, opacity: 0, duration: 0.9, ease: "power4.in",
        });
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

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* ── Flash overlay ── */}
      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 z-[60] opacity-0"
      />

      {/* ── 3D Scene — fullscreen background ── */}
      <div className="absolute inset-0">
        <ProductScene ref={sceneRef} piece={piece} />
      </div>

      {/* ── Product photo — floating, centered in left half ── */}
      {hasImages && flowState !== "confirmed" && (
        <div className="absolute inset-y-0 left-0 z-[2] flex w-full items-center justify-center lg:w-[55%]">
          <div
            ref={imageRef}
            className="relative cursor-pointer"
            style={{ maxHeight: "80%", maxWidth: "50%", perspective: "800px" }}
            onMouseEnter={handleImageEnter}
            onMouseLeave={handleImageLeave}
          >
            {/* Glow behind image */}
            <div
              className="image-glow absolute inset-0 -m-10 rounded-3xl opacity-15 blur-3xl transition-opacity"
              style={{ backgroundColor: accentColor }}
            />
            {/* The photo */}
            <Image
              src={piece.images![0]!}
              alt={piece.name}
              width={600}
              height={800}
              className="relative h-auto max-h-[72vh] w-auto object-contain"
              style={{ filter: `drop-shadow(0 0 80px ${accentColor}25)` }}
              priority
            />
          </div>
        </div>
      )}

      {/* ── UI Overlay — product info on the right ── */}
      {flowState === "browsing" && (
        <div
          ref={uiRef}
          className="absolute inset-0 z-[3] flex flex-col justify-between p-6 lg:flex-row lg:items-stretch lg:p-0"
        >
          {/* Top bar: back + collection */}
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

          {/* Spacer left */}
          <div className="hidden lg:block lg:w-[55%]" />

          {/* Right panel — floating text, no background */}
          <div className="mt-auto flex flex-col gap-6 lg:mt-0 lg:w-[45%] lg:justify-center lg:overflow-y-auto lg:py-16 lg:pl-8 lg:pr-12">
            {/* Category */}
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">
              {piece.category}
            </p>

            {/* Name */}
            <h1
              className="font-mono text-3xl font-light uppercase tracking-[0.15em] lg:text-4xl"
              style={{
                color: accentColor,
                textShadow: `0 0 40px ${accentColor}30`,
              }}
            >
              {piece.name}
            </h1>

            {/* Description */}
            <p className="max-w-sm font-mono text-[12px] leading-relaxed text-white/45">
              {piece.description}
            </p>

            {/* Price + CTA */}
            <div className="flex flex-col gap-3">
              <div className="flex items-baseline gap-4">
                <p className="font-mono text-xl" style={{ color: accentColor }}>
                  {piece.price.amount} €
                </p>
                {selectedSize && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/25">
                    Taille {selectedSize}
                  </span>
                )}
              </div>
              <AcquireButton accentColor={accentColor} onAcquire={handleAcquire} />
              {!selectedSize && (
                <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/15">
                  Selectionnez une taille pour acquerir
                </p>
              )}
            </div>

            {/* Separator */}
            <div className="h-px w-12" style={{ backgroundColor: accentColor + "15" }} />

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

            {/* Story */}
            {piece.story.length > 0 && (
              <ProductStory steps={piece.story} accentColor={accentColor} />
            )}
          </div>
        </div>
      )}

      {/* ── Checkout Overlay ── */}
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

      {/* ── Confirmation Overlay ── */}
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
