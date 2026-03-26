"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import type { PieceDefinition, Colorway } from "@/collections/types";

interface CheckoutOverlayProps {
  piece: PieceDefinition;
  selectedColorway: string;
  selectedSize: string;
  accentColor: string;
  isProcessing: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function CheckoutOverlay({
  piece,
  selectedColorway,
  selectedSize,
  accentColor,
  isProcessing,
  onConfirm,
  onClose,
}: CheckoutOverlayProps): React.ReactElement {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");

  const colorway = piece.colorways.find(
    (c: Colorway) => c.hex === selectedColorway,
  ) ?? piece.colorways[0];

  // Entrance animation
  useEffect(() => {
    if (overlayRef.current) {
      gsap.fromTo(overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: "power2.out" },
      );
    }
    if (cardRef.current) {
      gsap.fromTo(cardRef.current,
        { scale: 0.92, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "power3.out", delay: 0.1 },
      );
    }
  }, []);

  // Escape to close
  useEffect(() => {
    const handleKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape" && !isProcessing) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, isProcessing]);

  const handleSubmit = useCallback(() => {
    if (isProcessing || !email) return;
    onConfirm();
  }, [isProcessing, email, onConfirm]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xl"
    >
      <div
        ref={cardRef}
        className="relative mx-4 w-full max-w-md border border-white/5 p-8"
        style={{ backgroundColor: piece.universeBg ?? "#0A0A0A" }}
      >
        {/* Close button */}
        {!isProcessing && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 font-mono text-lg text-white/20 transition-colors hover:text-white/60"
          >
            ×
          </button>
        )}

        {/* ── Product summary ── */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
              {piece.category}
            </p>
            <h2
              className="mt-1 font-mono text-lg uppercase tracking-[0.1em]"
              style={{ color: accentColor }}
            >
              {piece.name}
            </h2>
            <div className="mt-2 flex items-center gap-3">
              {/* Colorway swatch */}
              <div className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: selectedColorway }}
                />
                <span className="font-mono text-[10px] text-white/30">
                  {colorway?.name}
                </span>
              </div>
              {/* Size */}
              <span className="font-mono text-[10px] text-white/30">
                Taille {selectedSize}
              </span>
            </div>
          </div>
          <p
            className="font-mono text-xl"
            style={{ color: accentColor }}
          >
            {piece.price.amount} €
          </p>
        </div>

        {/* ── Separator ── */}
        <div
          className="mb-6 h-px w-full"
          style={{ backgroundColor: accentColor + "15" }}
        />

        {/* ── Email ── */}
        <div className="mb-4">
          <label className="mb-2 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            disabled={isProcessing}
            className="w-full border-b border-white/10 bg-transparent py-2 font-mono text-sm text-white/80 outline-none transition-colors placeholder:text-white/15 focus:border-white/30"
            style={{ caretColor: accentColor }}
          />
        </div>

        {/* ── Card (simulated) ── */}
        <div className="mb-4 flex gap-4">
          <div className="flex-1">
            <label className="mb-2 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
              Carte
            </label>
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16))}
              placeholder="4242 4242 4242 4242"
              disabled={isProcessing}
              className="w-full border-b border-white/10 bg-transparent py-2 font-mono text-sm text-white/80 outline-none transition-colors placeholder:text-white/15 focus:border-white/30"
              style={{ caretColor: accentColor }}
            />
          </div>
          <div className="w-24">
            <label className="mb-2 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
              Exp
            </label>
            <input
              type="text"
              value={cardExp}
              onChange={(e) => setCardExp(e.target.value.slice(0, 5))}
              placeholder="12/28"
              disabled={isProcessing}
              className="w-full border-b border-white/10 bg-transparent py-2 font-mono text-sm text-white/80 outline-none transition-colors placeholder:text-white/15 focus:border-white/30"
              style={{ caretColor: accentColor }}
            />
          </div>
        </div>

        {/* ── CTA ── */}
        <button
          onClick={handleSubmit}
          disabled={isProcessing || !email}
          className="group mt-6 w-full py-4 text-center font-mono text-sm uppercase tracking-[0.4em] transition-all duration-500 disabled:opacity-30"
          style={{
            color: isProcessing ? accentColor : email ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.15)",
          }}
          onMouseEnter={(e) => {
            if (!isProcessing && email) {
              (e.target as HTMLElement).style.color = accentColor;
            }
          }}
          onMouseLeave={(e) => {
            if (!isProcessing && email) {
              (e.target as HTMLElement).style.color = "rgba(255,255,255,0.5)";
            }
          }}
        >
          {isProcessing ? "TRAITEMENT..." : "EMPORTER"}
        </button>

        {/* Bottom line */}
        <div
          className="mx-auto mt-2 h-px transition-all duration-700"
          style={{
            width: isProcessing ? "100%" : "30%",
            backgroundColor: isProcessing ? accentColor : accentColor + "30",
          }}
        />
      </div>
    </div>
  );
}
