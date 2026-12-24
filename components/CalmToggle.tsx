"use client";

import { useEffect, useState } from "react";
import { prefersReduced } from "@/lib/scroll";

/** Coupe ou rétablit les animations, puis recharge : chaque scène lit ce choix au montage. */
export default function CalmToggle({ className = "" }: { className?: string }) {
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(prefersReduced()), []);

  const toggle = () => {
    try {
      if (calm) localStorage.removeItem("calm");
      else localStorage.setItem("calm", "1");
    } catch {
      return;
    }
    window.location.reload();
  };

  return (
    <button type="button" onClick={toggle} className={`calm-toggle ulink text-muted ${className}`}>
      {calm ? "Activer les animations" : "Réduire les animations"}
    </button>
  );
}
