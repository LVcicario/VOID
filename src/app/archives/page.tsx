"use client";

import Link from "next/link";
import { Cursor } from "@/components/ui/Cursor";

export default function ArchivesPage(): React.ReactElement {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-black">
      <Cursor />

      <div className="flex max-w-lg flex-col items-center gap-8 px-6 text-center">
        {/* Title */}
        <h1
          className="font-mono text-3xl font-light uppercase tracking-[0.3em] lg:text-5xl"
          style={{ color: "var(--void-color-accent)" }}
        >
          Archives
        </h1>

        {/* Decorative line */}
        <div
          className="h-px w-16"
          style={{ backgroundColor: "var(--void-color-accent)", opacity: 0.3 }}
        />

        {/* Manifesto */}
        <div className="flex flex-col gap-4">
          <p className="font-mono text-sm leading-relaxed text-white/35">
            Les mondes passes vivent ici.
          </p>
          <p className="font-mono text-sm leading-relaxed text-white/25">
            Chaque collection est un chapitre ferme — mais jamais oublie.
            Les pieces continuent d&apos;exister dans la memoire du vide.
          </p>
        </div>

        {/* Current collection reference */}
        <div className="mt-8 flex flex-col items-center gap-4 border-t border-white/5 pt-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/20">
            Collection active
          </p>
          <Link
            href="/monde"
            className="font-mono text-lg uppercase tracking-[0.2em] text-[var(--void-color-accent)]/60 transition-all duration-700 hover:tracking-[0.3em] hover:text-[var(--void-color-accent)]"
          >
            ARCANE
          </Link>
          <p className="max-w-xs font-mono text-[11px] italic text-white/20">
            &ldquo;Le verre se souvient de tout.&rdquo;
          </p>
        </div>

        {/* Back to portal */}
        <Link
          href="/"
          className="mt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-white/20 transition-all duration-500 hover:text-white/50"
        >
          ← Portail
        </Link>
      </div>
    </main>
  );
}
