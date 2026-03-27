"use client";

import { useRef, useState, useEffect } from "react";
import { playAcquireSound } from "@/audio/UISounds";

interface AcquireButtonProps {
  accentColor: string;
  onAcquire: () => void;
}

const WORD = "ACQUERIR";
const HOVER_WORD = "EMPORTER";

export function AcquireButton({
  accentColor,
  onAcquire,
}: AcquireButtonProps): React.ReactElement {
  const [isHovered, setIsHovered] = useState(false);
  const [displayChars, setDisplayChars] = useState(WORD);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    const target = isHovered ? HOVER_WORD : WORD;
    let charIndex = 0;

    intervalRef.current = setInterval(() => {
      charIndex++;
      if (charIndex > target.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        return;
      }
      // Replace characters one by one from left to right
      setDisplayChars(
        target.slice(0, charIndex) + WORD.slice(charIndex).split("").map(() => " ").join(""),
      );
    }, 40);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isHovered]);

  return (
    <button
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => { playAcquireSound(); onAcquire(); }}
      className="group relative mt-2 overflow-hidden py-4"
    >
      {/* Main text */}
      <span
        className="font-mono text-sm uppercase tracking-[0.4em] transition-colors duration-300"
        style={{ color: isHovered ? accentColor : "rgba(255,255,255,0.5)" }}
      >
        {displayChars}
      </span>

      {/* Bottom line that expands on hover */}
      <div
        className="absolute bottom-2 left-0 h-px transition-all duration-700"
        style={{
          width: isHovered ? "100%" : "30%",
          backgroundColor: isHovered ? accentColor : "rgba(255,255,255,0.15)",
        }}
      />
    </button>
  );
}
