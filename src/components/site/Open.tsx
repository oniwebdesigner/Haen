"use client";

import { useStore } from "./Store";

type P = "cart" | "wish" | "menu" | "search" | "quiz" | "visit" | "club" | "filters";

/** Buton që hap një panel: shportën, kërkimin, kuizin etj. */
export function Open({ panel, className, children, label }: { panel: P; className?: string; children: React.ReactNode; label?: string }) {
  const { open } = useStore();
  return (
    <button type="button" onClick={() => open(panel)} className={className} aria-label={label}>
      {children}
    </button>
  );
}
