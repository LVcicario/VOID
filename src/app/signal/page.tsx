"use client";

import Link from "next/link";
import { Cursor } from "@/components/ui/Cursor";
import { useSignalStore } from "@/stores/useSignalStore";

export default function SignalPage(): React.ReactElement {
  const explorationTime = useSignalStore((s) => s.explorationTime);
  const productsHovered = useSignalStore((s) => s.productsHovered);
  const zonesVisited = useSignalStore((s) => s.zonesVisited);
  const soundActivated = useSignalStore((s) => s.soundActivated);
  const easterEggRevealed = useSignalStore((s) => s.easterEggRevealed);

  const minutes = Math.floor(explorationTime / 60);
  const seconds = Math.floor(explorationTime % 60);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-black">
      <Cursor />

      <div className="flex max-w-lg flex-col items-center gap-8 px-6 text-center">
        {/* Title */}
        <h1
          className="font-mono text-3xl font-light uppercase tracking-[0.3em] lg:text-5xl"
          style={{ color: "var(--void-color-accent)" }}
        >
          Signal
        </h1>

        <p className="font-mono text-[11px] text-white/30">
          Votre empreinte dans le vide.
        </p>

        <div
          className="h-px w-16"
          style={{ backgroundColor: "var(--void-color-accent)", opacity: 0.2 }}
        />

        {/* Stats */}
        <div className="grid w-full grid-cols-2 gap-6">
          {/* Exploration time */}
          <div className="flex flex-col items-center gap-2">
            <p
              className="font-mono text-2xl"
              style={{ color: "var(--void-color-accent)" }}
            >
              {minutes}:{seconds.toString().padStart(2, "0")}
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/20">
              Temps d&apos;exploration
            </p>
          </div>

          {/* Products discovered */}
          <div className="flex flex-col items-center gap-2">
            <p
              className="font-mono text-2xl"
              style={{ color: "var(--void-color-accent)" }}
            >
              {productsHovered.size}
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/20">
              Pieces effleurees
            </p>
          </div>

          {/* Zones */}
          <div className="flex flex-col items-center gap-2">
            <p
              className="font-mono text-2xl"
              style={{ color: "var(--void-color-accent)" }}
            >
              {zonesVisited.size}
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/20">
              Zones visitees
            </p>
          </div>

          {/* Sound */}
          <div className="flex flex-col items-center gap-2">
            <p
              className="font-mono text-2xl"
              style={{ color: "var(--void-color-accent)" }}
            >
              {soundActivated ? "Oui" : "Non"}
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/20">
              Frequence activee
            </p>
          </div>
        </div>

        {/* Easter egg badge */}
        {easterEggRevealed && (
          <div className="mt-4 flex flex-col items-center gap-2 border-t border-white/5 pt-6">
            <p
              className="font-mono text-xs uppercase tracking-[0.2em]"
              style={{ color: "#22D3EE" }}
            >
              Gant Spectre decouvert
            </p>
            <p className="font-mono text-[9px] italic text-white/20">
              Ce que la main sait, l&apos;oeil ne voit pas.
            </p>
          </div>
        )}

        {/* Sensory profile hint */}
        <div className="mt-4 flex flex-col items-center gap-2">
          <p className="font-mono text-[10px] text-white/15">
            {productsHovered.size >= 3
              ? "Vous explorez avec intention."
              : productsHovered.size >= 1
                ? "Votre signal emerge."
                : "Explorez le monde pour reveler votre signal."}
          </p>
        </div>

        {/* Navigation */}
        <div className="mt-6 flex gap-6">
          <Link
            href="/monde"
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--void-color-accent)]/40 transition-all duration-500 hover:text-[var(--void-color-accent)]"
          >
            Monde
          </Link>
          <Link
            href="/"
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/20 transition-all duration-500 hover:text-white/50"
          >
            Portail
          </Link>
        </div>
      </div>
    </main>
  );
}
