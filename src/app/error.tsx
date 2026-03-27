"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}): React.ReactElement {
  return (
    <main className="flex h-screen w-screen flex-col items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-6 text-center">
        <div
          className="h-px w-12"
          style={{ backgroundColor: "var(--void-color-accent)" }}
        />

        <p className="font-mono text-[11px] italic text-white/30">
          Quelque chose s&apos;est brise dans le vide.
        </p>

        <p className="max-w-xs font-mono text-[9px] text-white/15">
          {error.message}
        </p>

        <div className="flex gap-6">
          <button
            onClick={reset}
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/30 transition-colors hover:text-[var(--void-color-accent)]"
          >
            Reessayer
          </button>
          <Link
            href="/"
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/30 transition-colors hover:text-[var(--void-color-accent)]"
          >
            Portail
          </Link>
        </div>
      </div>
    </main>
  );
}
