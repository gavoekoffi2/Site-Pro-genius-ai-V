"use client";

import { useEffect, useRef } from "react";
import Title from "@/components/ui/Title";
import { technologies } from "@/lib/data";
import { getDictionary } from "@/lib/i18n";
import { lerp, loopWhileVisible, prefersReduced, range, useScrollFrame } from "@/lib/scroll";

const { team, tech } = getDictionary();

/** Bandeau dont la vitesse et l’inclinaison suivent l’élan du défilement. */
function Marquee({ items, dir }: { items: string[]; dir: 1 | -1 }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    if (!el || prefersReduced()) return;
    let x = 0;
    let v = 0;
    let lastY = window.scrollY;
    return loopWhileVisible(el, (_, dt) => {
      const y = window.scrollY;
      v = lerp(v, (y - lastY) / Math.max(dt, 0.008), 0.08);
      lastY = y;
      const half = el.scrollWidth / 2;
      x = (x + (70 + Math.min(1400, Math.abs(v)) * 0.55) * dt) % half;
      const skew = Math.max(-14, Math.min(14, v * -0.006));
      el.style.transform = `translate3d(${dir > 0 ? -x : x - half}px, 0, 0) skewX(${skew}deg)`;
    });
  }, [dir]);

  return (
    <div className="overflow-hidden">
      <div ref={row} className="flex w-max will-change-transform">
        {[0, 1].map((k) => (
          <ul key={k} aria-hidden={k === 1} className="flex shrink-0">
            {items.map((t) => (
              <li key={t} className="display t-xl whitespace-nowrap pr-[0.7em] leading-[1.25]">
                {t}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function Equipe() {
  const name = useRef<HTMLParagraphElement>(null);
  useScrollFrame(name, ({ top, vh }) => {
    if (!name.current || prefersReduced()) return;
    name.current.style.fontVariationSettings = `"wdth" ${lerp(62, 122, range(vh - top, 0, vh * 0.7))}`;
  });
  const half = technologies.length / 2;

  return (
    <section data-tone="day" className="day overflow-hidden bg-bg py-[18vh]">
      <div className="shell">
        <Title className="t-xl max-w-[16ch]">{team.title}</Title>
        <p className="lead rv mt-6 max-w-[52ch]">{team.sub}</p>

        <div className="mt-[14vh] border-t border-line pt-10">
          <p ref={name} className="display whitespace-nowrap text-[clamp(2.4rem,10.4vw,11rem)] leading-none">
            {team.founder.name}
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-[1fr_1.2fr] md:gap-12">
            <p className="t-md font-semibold text-warm">{team.founder.role}</p>
            <p className="lead max-w-[48ch]">{team.founder.focus}</p>
          </div>
        </div>

        <dl className="mt-[12vh]">
          {team.expertise.map((e) => (
            <div key={e.title} className="rv grid gap-2 border-t border-line py-7 md:grid-cols-[1fr_1.2fr] md:gap-12">
              <dt className="display t-lg">{e.title}</dt>
              <dd className="lead max-w-[48ch]">{e.text}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-[16vh]">
        <h2 className="shell display t-lg mb-[6vh]">
          <span className="block max-w-[24ch]">{tech.title}</span>
        </h2>
        <div className="text-cool">
          <Marquee items={technologies.slice(0, half)} dir={1} />
        </div>
        <div className="mt-2 text-warm">
          <Marquee items={technologies.slice(half)} dir={-1} />
        </div>
      </div>
    </section>
  );
}
