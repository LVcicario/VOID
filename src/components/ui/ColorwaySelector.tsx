"use client";

import type { Colorway } from "@/collections/types";
import { playColorwaySound } from "@/audio/UISounds";

interface ColorwaySelectorProps {
  colorways: Colorway[];
  selected: string;
  onSelect: (hex: string) => void;
  accentColor: string;
}

export function ColorwaySelector({
  colorways,
  selected,
  onSelect,
  accentColor,
}: ColorwaySelectorProps): React.ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/30">
        Coloris
      </p>
      <div className="flex items-center gap-6">
        {colorways.map((cw) => {
          const isActive = cw.hex === selected;
          return (
            <button
              key={cw.hex}
              onClick={() => { playColorwaySound(cw.hex); onSelect(cw.hex); }}
              className="group flex flex-col items-center gap-3"
            >
              {/* Swatch — bigger */}
              <div
                className="relative h-12 w-12 rounded-full transition-all duration-500"
                style={{
                  backgroundColor: cw.hex,
                  transform: isActive ? "scale(1.15)" : "scale(1)",
                  boxShadow: isActive
                    ? `0 0 25px ${cw.hex}50, 0 0 60px ${cw.hex}20`
                    : `0 0 10px ${cw.hex}15`,
                }}
              >
                {/* Active ring */}
                {isActive && (
                  <div
                    className="absolute -inset-1.5 rounded-full border-2"
                    style={{ borderColor: accentColor + "50" }}
                  />
                )}
              </div>
              {/* Name — bigger */}
              <span
                className="font-mono text-[11px] uppercase tracking-[0.15em] transition-colors duration-300"
                style={{
                  color: isActive ? accentColor : "rgba(255,255,255,0.3)",
                }}
              >
                {cw.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
