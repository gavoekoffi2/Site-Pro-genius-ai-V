"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

const ParticleStage = dynamic(() => import("@/components/home/ParticleStage"), { ssr: false });

/** Nuage de particules sur une seule forme : 0 = cerveau, 1 à 8 = services. */
export default function ShapeStage({ shape }: { shape: number }) {
  const step = useRef(shape);
  useEffect(() => {
    step.current = shape;
  }, [shape]);
  return <ParticleStage step={step} centered />;
}
