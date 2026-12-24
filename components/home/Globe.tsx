"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { getDictionary } from "@/lib/i18n";
import { lerp, prefersReduced, range, smooth, useScrollFrame } from "@/lib/scroll";

const GlobeStage = dynamic(() => import("./GlobeStage"), { ssr: false });
const { globe } = getDictionary();

/** La nuit se lève comme un horizon courbe, puis l’Afrique s’allume. */
export default function Globe() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLSpanElement>(null);
  const accent = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const dawn = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [near, setNear] = useState(false);

  useScrollFrame(section, ({ p, top, vh }) => {
    if (top < vh * 1.25) setNear(true);
    if (prefersReduced()) return;
    progress.current = p;
    if (stage.current) {
      const r = smooth(range(vh - top, 0, vh));
      stage.current.style.clipPath = r >= 1 ? "none" : `ellipse(${lerp(62, 230, r)}% ${lerp(100, 106, r)}% at 50% 100%)`;
    }
    const w = range(p, 0.04, 0.36);
    if (first.current) first.current.style.fontVariationSettings = `"wdth" ${lerp(66, 112, w)}`;
    if (accent.current) {
      const t = smooth(range(p, 0.36, 0.52));
      accent.current.style.opacity = String(t);
      accent.current.style.fontVariationSettings = `"wdth" ${lerp(66, 112, t)}`;
    }
    if (body.current) {
      const t = smooth(range(p, 0.54, 0.64));
      body.current.style.opacity = String(t);
      body.current.style.transform = `translateY(${(1 - t) * 1.5}rem)`;
    }
    if (dawn.current) {
      const d = range(p, 0.93, 1);
      dawn.current.style.opacity = String(d);
      dawn.current.style.visibility = d > 0 ? "visible" : "hidden";
      dawn.current.dataset.tone = d > 0.5 ? "day" : "night";
    }
  });

  return (
    <section ref={section} className="globe relative" data-tone="night">
      <div ref={stage} className="night globe-stage sticky top-0 h-svh overflow-hidden bg-night">
        {near && <GlobeStage progress={progress} />}
        <p className="sr-only">{globe.a11y}</p>
        <div className="shell pointer-events-none relative flex h-full flex-col justify-between pb-8 pt-[13vh] lg:justify-center lg:gap-[5vh] lg:pb-0 lg:pt-0">
          <h2 className="display t-hero lg:max-w-[52vw]">
            <span ref={first} className="block">
              {globe.title.split(" ").map((w) => (
                <span key={w} className="block">
                  {w}{" "}
                </span>
              ))}
            </span>
            <span ref={accent} className="globe-accent block text-warm">
              {globe.titleAccent}
            </span>
          </h2>
          <div ref={body} className="globe-body max-w-[42ch]">
            <p className="lead !text-fg/90">{globe.sub}</p>
            <p className="mt-5 text-sm text-muted">{globe.disclaimer}</p>
          </div>
        </div>
        <div ref={dawn} className="globe-dawn absolute inset-0 bg-day" />
      </div>
    </section>
  );
}
