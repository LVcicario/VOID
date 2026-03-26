"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { StoryStep } from "@/collections/types";

interface ProductStoryProps {
  steps: StoryStep[];
  accentColor: string;
}

export function ProductStory({
  steps,
  accentColor,
}: ProductStoryProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const items = container.querySelectorAll(".story-step");

    // Stagger animate each step into view
    gsap.fromTo(
      items,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 1.0,
        stagger: 0.6,
        ease: "power2.out",
        delay: 1.5, // Wait for entrance animation
      },
    );

    return () => {
      gsap.killTweensOf(items);
    };
  }, [steps]);

  return (
    <div ref={containerRef} className="flex flex-col gap-8 py-4">
      {steps
        .filter((s) => s.type === "text")
        .map((step, i) => (
          <div key={i} className="story-step opacity-0">
            <p
              className="font-mono text-base leading-relaxed"
              style={{ color: accentColor + "90" }}
            >
              {step.content}
            </p>
            {step.caption && (
              <p className="mt-1 font-mono text-[10px] text-white/20">
                {step.caption}
              </p>
            )}
          </div>
        ))}

      {/* Decorative separator after story */}
      <div className="flex items-center gap-3 py-2">
        <div
          className="h-px flex-1"
          style={{ backgroundColor: accentColor + "15" }}
        />
        <div
          className="h-1 w-1 rounded-full"
          style={{ backgroundColor: accentColor + "40" }}
        />
        <div
          className="h-px flex-1"
          style={{ backgroundColor: accentColor + "15" }}
        />
      </div>
    </div>
  );
}
