"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollSectionProps {
  children: React.ReactNode;
  /** Callback with scroll progress 0-1 within this section */
  onProgress?: (progress: number) => void;
  /** Pin the section while scrolling through it */
  pin?: boolean;
  /** How much extra scroll distance (multiplier of viewport height) */
  scrub?: number;
}

export function ScrollSection({
  children,
  onProgress,
  pin = true,
  scrub = 1,
}: ScrollSectionProps): React.ReactElement {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: `+=${window.innerHeight * scrub}`,
      pin,
      scrub: 0.5,
      onUpdate: (self) => {
        onProgress?.(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [pin, scrub, onProgress]);

  return (
    <div ref={sectionRef} className="relative min-h-screen w-full">
      {children}
    </div>
  );
}
