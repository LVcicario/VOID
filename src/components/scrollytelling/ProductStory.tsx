"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { StoryStep } from "@/collections/types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ProductStoryProps {
  steps: StoryStep[];
  accentColor: string;
  /** Callback when user scrolls through the story — progress 0-1 */
  onProgress?: (progress: number) => void;
}

/**
 * ProductStory — Immersive scrollytelling for product narrative.
 * Each text step gets its own pinned section that fades in/out as user scrolls.
 * Designed to be embedded in a scrollable container.
 */
export function ProductStory({
  steps,
  accentColor,
  onProgress,
}: ProductStoryProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const textSteps = container.querySelectorAll<HTMLElement>(".story-phrase");
    const separators = container.querySelectorAll<HTMLElement>(".story-sep");
    const triggers: ScrollTrigger[] = [];

    textSteps.forEach((el, i) => {
      // Each phrase fades in, holds, then fades out
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          end: "bottom 20%",
          scrub: 0.3,
          onUpdate: (self) => {
            if (i === textSteps.length - 1 && onProgress) {
              onProgress(self.progress);
            }
          },
        },
      });

      tl.fromTo(el,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.5 },
      );
      tl.to(el, { opacity: 0.3, y: -20, duration: 0.5 }, "+=0.3");

      if (tl.scrollTrigger) {
        triggers.push(tl.scrollTrigger);
      }
    });

    // Separators animate width
    separators.forEach((sep) => {
      const st = ScrollTrigger.create({
        trigger: sep,
        start: "top 70%",
        end: "bottom 30%",
        scrub: 0.3,
        onUpdate: (self) => {
          const width = self.progress * 100;
          sep.style.width = `${Math.min(width, 60)}%`;
        },
      });
      triggers.push(st);
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [steps, onProgress]);

  const textSteps = steps.filter((s) => s.type === "text");

  return (
    <div ref={containerRef} className="flex flex-col">
      {textSteps.map((step, i) => (
        <div key={i} className="flex flex-col items-start gap-6 py-10">
          {/* Phrase */}
          <p
            className="story-phrase max-w-md font-mono text-lg leading-relaxed opacity-0 lg:text-xl"
            style={{ color: accentColor }}
          >
            {step.content}
          </p>

          {/* Separator between phrases */}
          {i < textSteps.length - 1 && (
            <div className="flex w-full items-center gap-3 py-4">
              <div
                className="story-sep h-px"
                style={{
                  width: "0%",
                  backgroundColor: accentColor + "20",
                }}
              />
              <div
                className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                style={{ backgroundColor: accentColor + "30" }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
