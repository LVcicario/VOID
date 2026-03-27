"use client";

import { useState, useCallback } from "react";
import { getAudioEngine } from "@/audio/AudioEngine";
import { useAccessibilityStore } from "@/stores/useAccessibilityStore";

export function SoundToggle(): React.ReactElement {
  const [isHovered, setIsHovered] = useState(false);
  const soundEnabled = useAccessibilityStore((s) => s.soundEnabled);
  const setSoundEnabled = useAccessibilityStore((s) => s.setSoundEnabled);

  const handleActivate = useCallback(async () => {
    const engine = getAudioEngine();

    if (soundEnabled) {
      engine.mute();
      setSoundEnabled(false);
    } else {
      await engine.start();
      engine.unmute();
      setSoundEnabled(true);
    }
  }, [soundEnabled, setSoundEnabled]);

  return (
    <button
      onClick={handleActivate}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-all duration-500"
      style={{
        color: isHovered
          ? "var(--void-color-accent)"
          : soundEnabled
            ? "rgba(255,255,255,0.4)"
            : "rgba(255,255,255,0.2)",
      }}
    >
      {/* Sound wave icon */}
      <span className="flex gap-[2px]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="inline-block w-[2px] rounded-full transition-all duration-300"
            style={{
              height: soundEnabled
                ? `${8 + i * 4}px`
                : "4px",
              backgroundColor: isHovered
                ? "var(--void-color-accent)"
                : soundEnabled
                  ? "rgba(255,255,255,0.4)"
                  : "rgba(255,255,255,0.2)",
            }}
          />
        ))}
      </span>

      {/* Label */}
      <span>
        {soundEnabled
          ? "Frequence active"
          : isHovered
            ? "Entrer dans la frequence"
            : "Son"}
      </span>
    </button>
  );
}
