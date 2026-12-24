"use client";

import { useRef } from "react";
import Title from "@/components/ui/Title";
import { getDictionary } from "@/lib/i18n";
import { clamp, prefersReduced, range, useScrollFrame } from "@/lib/scroll";

const { about } = getDictionary();
const words = about.body.split(" ");

/** Le texte s’encre mot à mot, au rythme de la lecture. */
export default function Manifeste() {
  const text = useRef<HTMLParagraphElement>(null);

  useScrollFrame(text, ({ top, height, vh }) => {
    const el = text.current;
    if (!el || prefersReduced()) return;
    const p = range(vh * 0.82 - top, 0, height + vh * 0.32);
    const head = p * (words.length + 8);
    for (let i = 0; i < el.children.length; i++)
      (el.children[i] as HTMLElement).style.opacity = String(0.14 + 0.86 * clamp((head - i) / 8));
  });

  return (
    <section data-tone="day" className="day bg-bg pb-[16vh] pt-[18vh]">
      <div className="shell">
        <Title className="t-hero max-w-[16ch]">{about.titleLines.join(" ")}</Title>
        <p ref={text} className="display t-lg ml-auto mt-[14vh] max-w-[34ch] !leading-[1.22] lg:mr-[4vw]">
          {words.map((w, i) => (
            <span key={i}>{w} </span>
          ))}
        </p>
        <dl className="mt-[18vh]">
          {about.pillars.map((p) => (
            <div key={p.title} className="rv grid gap-3 border-t border-line py-9 md:grid-cols-[1.2fr_1fr] md:items-baseline md:gap-12 md:py-12">
              <dt className="display t-xl">{p.title}</dt>
              <dd className="lead max-w-[44ch]">{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
