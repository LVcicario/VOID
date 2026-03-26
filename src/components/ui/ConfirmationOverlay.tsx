"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { PieceDefinition, Colorway } from "@/collections/types";

interface ConfirmationOverlayProps {
  piece: PieceDefinition;
  selectedColorway: string;
  selectedSize: string;
  accentColor: string;
  onContinue: () => void;
}

export function ConfirmationOverlay({
  piece,
  selectedColorway,
  selectedSize,
  accentColor,
  onContinue,
}: ConfirmationOverlayProps): React.ReactElement {
  const overlayRef = useRef<HTMLDivElement>(null);
  const phraseRef = useRef<HTMLParagraphElement>(null);
  const [revealedChars, setRevealedChars] = useState(0);

  const colorway = piece.colorways.find(
    (c: Colorway) => c.hex === selectedColorway,
  ) ?? piece.colorways[0];

  // Poetic phrase — first story step or fallback
  const phrase =
    piece.story[0]?.content ?? "Ce qui couvre le corps devrait raconter le monde.";

  // Letter-by-letter reveal
  useEffect(() => {
    let charIndex = 0;
    const interval = setInterval(() => {
      charIndex++;
      setRevealedChars(charIndex);
      if (charIndex >= phrase.length) {
        clearInterval(interval);
      }
    }, 45);

    return () => clearInterval(interval);
  }, [phrase.length]);

  // Entrance animation
  useEffect(() => {
    if (overlayRef.current) {
      gsap.fromTo(overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: "power2.out", delay: 0.3 },
      );
    }
  }, []);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl"
    >
      <div className="mx-4 flex max-w-lg flex-col items-center text-center">
        {/* ── Poetic phrase ── */}
        <p
          ref={phraseRef}
          className="mb-8 font-mono text-xl leading-relaxed tracking-wide lg:text-2xl"
          style={{ color: accentColor }}
        >
          {phrase.slice(0, revealedChars)}
          {revealedChars < phrase.length && (
            <span className="animate-pulse">_</span>
          )}
        </p>

        {/* ── Confirmation text ── */}
        <p className="mb-8 font-mono text-[11px] tracking-[0.2em] text-white/30">
          Votre piece vous attend.
        </p>

        {/* ── Separator ── */}
        <div
          className="mb-8 h-px w-16"
          style={{ backgroundColor: accentColor + "30" }}
        />

        {/* ── Order summary ── */}
        <div className="mb-10 flex flex-col items-center gap-2">
          <p className="font-mono text-sm uppercase tracking-[0.15em] text-white/50">
            {piece.name}
          </p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: selectedColorway }}
              />
              <span className="font-mono text-[10px] text-white/25">
                {colorway?.name}
              </span>
            </div>
            <span className="font-mono text-[10px] text-white/25">
              {selectedSize}
            </span>
            <span
              className="font-mono text-[10px]"
              style={{ color: accentColor + "80" }}
            >
              {piece.price.amount} €
            </span>
          </div>
        </div>

        {/* ── CTA ── */}
        <button
          onClick={onContinue}
          className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/30 transition-all duration-700 hover:tracking-[0.5em] hover:text-white/60"
        >
          Continuer l&apos;exploration
        </button>
      </div>
    </div>
  );
}
