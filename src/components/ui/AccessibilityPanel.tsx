"use client";

import { useAccessibilityStore } from "@/stores/useAccessibilityStore";

/**
 * AccessibilityPanel — Toggles for reduced motion and high contrast.
 * Accessible via keyboard (Tab to focus, Enter to toggle).
 */
export function AccessibilityPanel(): React.ReactElement {
  const prefersReducedMotion = useAccessibilityStore((s) => s.prefersReducedMotion);
  const setPrefersReducedMotion = useAccessibilityStore(
    (s) => s.setPrefersReducedMotion,
  );
  const prefersHighContrast = useAccessibilityStore((s) => s.prefersHighContrast);
  const setPrefersHighContrast = useAccessibilityStore(
    (s) => s.setPrefersHighContrast,
  );

  return (
    <div
      className="flex flex-col gap-3"
      role="group"
      aria-label="Accessibilite"
    >
      <button
        onClick={() => setPrefersReducedMotion(!prefersReducedMotion)}
        className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/25 transition-colors hover:text-white/50"
        aria-pressed={prefersReducedMotion}
      >
        {prefersReducedMotion ? "✓ " : ""}Mouvement reduit
      </button>
      <button
        onClick={() => setPrefersHighContrast(!prefersHighContrast)}
        className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/25 transition-colors hover:text-white/50"
        aria-pressed={prefersHighContrast}
      >
        {prefersHighContrast ? "✓ " : ""}Contraste eleve
      </button>
    </div>
  );
}
