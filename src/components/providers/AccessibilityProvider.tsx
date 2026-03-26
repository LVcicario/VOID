"use client";

import { useEffect } from "react";
import { useAccessibilityStore } from "@/stores/useAccessibilityStore";

interface AccessibilityProviderProps {
  children: React.ReactNode;
}

export function AccessibilityProvider({
  children,
}: AccessibilityProviderProps): React.ReactElement {
  const setPrefersReducedMotion = useAccessibilityStore(
    (s) => s.setPrefersReducedMotion,
  );
  const setPrefersHighContrast = useAccessibilityStore(
    (s) => s.setPrefersHighContrast,
  );

  useEffect(() => {
    // Detect reduced motion preference
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent): void => {
      setPrefersReducedMotion(e.matches);
    };
    motionQuery.addEventListener("change", handleMotionChange);

    // Detect high contrast preference
    const contrastQuery = window.matchMedia("(prefers-contrast: more)");
    setPrefersHighContrast(contrastQuery.matches);

    const handleContrastChange = (e: MediaQueryListEvent): void => {
      setPrefersHighContrast(e.matches);
    };
    contrastQuery.addEventListener("change", handleContrastChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      contrastQuery.removeEventListener("change", handleContrastChange);
    };
  }, [setPrefersReducedMotion, setPrefersHighContrast]);

  return <>{children}</>;
}
