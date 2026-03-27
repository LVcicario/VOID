"use client";

import { playSizeSound } from "@/audio/UISounds";

interface SizeSelectorProps {
  sizes: string[];
  selected: string | null;
  onSelect: (size: string) => void;
  accentColor: string;
}

export function SizeSelector({
  sizes,
  selected,
  onSelect,
  accentColor,
}: SizeSelectorProps): React.ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/30">
        Taille
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {sizes.map((size) => {
          const isActive = size === selected;
          return (
            <button
              key={size}
              onClick={() => { playSizeSound(); onSelect(size); }}
              className="relative flex h-12 w-14 items-center justify-center border font-mono text-sm uppercase tracking-[0.1em] transition-all duration-300"
              style={{
                color: isActive ? accentColor : "rgba(255,255,255,0.35)",
                borderColor: isActive
                  ? accentColor + "60"
                  : "rgba(255,255,255,0.08)",
                backgroundColor: isActive
                  ? accentColor + "10"
                  : "transparent",
              }}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
