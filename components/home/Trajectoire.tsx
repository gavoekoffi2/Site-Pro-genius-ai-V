"use client";

import { useRef } from "react";
import { getDictionary } from "@/lib/i18n";
import { lerp, prefersReduced, range, smooth, useScrollFrame } from "@/lib/scroll";

const { impact } = getDictionary();

/* Un fond par chapitre, et l’écart entre les deux cercles : l’humain et la
   machine se rapprochent, se recouvrent, puis ne font plus qu’un. */
const PANELS = [
  { bg: "#c2500e", gap: [1.6, 1.14] },
  { bg: "#0f62b0", gap: [1.14, 0.8] },
  { bg: "#0b3357", gap: [0.8, 0.38] },
  { bg: "#02040d", gap: [0.6, 0] },
];

function Panel({ i }: { i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const a = useRef<HTMLElement>(null);
  const b = useRef<HTMLElement>(null);
  const step = impact.steps[i];
  const { bg, gap } = PANELS[i];

  useScrollFrame(ref, ({ top, vh }) => {
    if (prefersReduced()) return;
    const enter = smooth(range(vh - top, vh * 0.25, vh * 1.25));
    if (title.current) title.current.style.fontVariationSettings = `"wdth" ${lerp(62, 116, enter)}`;
    const g = lerp(gap[0], gap[1], enter) * 50;
    if (a.current) a.current.style.transform = `translateX(${-g}%)`;
    if (b.current) b.current.style.transform = `translateX(${g}%)`;
    // Le panneau recule quand le suivant le recouvre.
    const leave = i < PANELS.length - 1 ? range(-top, vh * 0.3, vh * 1.3) : 0;
    if (body.current) {
      body.current.style.transform = `scale(${1 - leave * 0.09})`;
      body.current.style.opacity = String(1 - leave * 0.7);
    }
  });

  return (
    <div ref={ref} className="panel" data-tone="night" style={{ zIndex: i }}>
      <article className="night sticky top-0 h-svh overflow-hidden" style={{ background: bg }}>
        <div ref={body} className="shell relative flex h-full flex-col justify-end gap-6 pb-[9vh] pt-24">
          <div className="duo" aria-hidden data-last={i === PANELS.length - 1 || undefined}>
            <i ref={a} style={{ transform: `translateX(${gap[1] * -50}%)` }} />
            <i ref={b} style={{ transform: `translateX(${gap[1] * 50}%)` }} />
          </div>
          <p className="relative text-lg font-semibold text-white">{step.year}</p>
          <h3 ref={title} className="display t-hero relative max-w-[14ch] text-white">
            {step.title}
          </h3>
          <p className="relative max-w-[44ch] text-lg leading-relaxed text-white/90 md:text-xl">{step.text}</p>
        </div>
      </article>
    </div>
  );
}

export default function Trajectoire() {
  return (
    <section aria-labelledby="trajectoire">
      <div data-tone="day" className="day bg-bg pb-[14vh] pt-[18vh]">
        <h2 id="trajectoire" className="shell display t-hero">
          <span className="block max-w-[15ch]">{impact.title}</span>
        </h2>
      </div>
      {impact.steps.map((s, i) => (
        <Panel key={s.title} i={i} />
      ))}
    </section>
  );
}
