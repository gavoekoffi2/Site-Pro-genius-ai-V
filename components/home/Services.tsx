"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/data";
import { getDictionary } from "@/lib/i18n";
import { clamp, useScrollFrame } from "@/lib/scroll";

const ParticleStage = dynamic(() => import("./ParticleStage"), { ssr: false });
const dict = getDictionary().services;

/** Un cerveau, huit métamorphoses : une par service. */
export default function Services() {
  const section = useRef<HTMLElement>(null);
  const step = useRef(0);
  const [active, setActive] = useState(-1);
  const [near, setNear] = useState(false);
  const steps = services.length;

  useScrollFrame(section, ({ p, top, vh }) => {
    if (top < vh * 1.2) setNear(true);
    // Première part : le cerveau seul ; ensuite une part par service.
    const s = clamp(p * (steps + 0.9), 0, steps);
    step.current = s;
    setActive(Math.min(steps, Math.floor(s + 0.3)) - 1);
  });

  const go = (i: number) => {
    const el = section.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const y = el.getBoundingClientRect().top + window.scrollY + (span * (i + 1.08)) / (steps + 0.9);
    if (window.__lenis) window.__lenis.scrollTo(y);
    else window.scrollTo({ top: y });
  };

  const current = services[active];

  return (
    <section
      ref={section}
      id="services"
      data-tone="day"
      className="day relative bg-bg"
      style={{ height: `${(steps + 1.9) * 62}svh` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-x-0 top-[14svh] h-[48svh] lg:inset-0 lg:h-full">
          {near && <ParticleStage step={step} />}
        </div>

        <div className="shell relative flex h-full flex-col justify-between pb-8 pt-24 lg:justify-center lg:gap-[3.6vh] lg:pb-0 lg:pt-16">
          <h2 className="display t-lg max-w-[15ch]">{dict.title}</h2>

          <ol className="hidden flex-col lg:flex">
            {services.map((s, i) => (
              <li key={s.slug}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === active}
                  className="service-name display"
                  data-on={i === active || undefined}
                >
                  {s.name}
                </button>
              </li>
            ))}
          </ol>

          <div className="min-h-[10.5rem] lg:min-h-[7rem] lg:max-w-md">
            {current ? (
              <div key={current.slug} className="service-say">
                <p className="display t-lg mb-3 lg:hidden">{current.name}</p>
                <p className="lead">{current.short}</p>
                <Link href={`/services/${current.slug}`} className="mt-4 inline-flex items-center gap-1.5 font-semibold text-cool">
                  <span className="ulink">Voir ce service</span>
                  <ArrowUpRight size={17} aria-hidden />
                </Link>
              </div>
            ) : (
              <p className="lead service-say">{dict.sub}</p>
            )}
          </div>
        </div>

        {/* Lecture sans animation ni défilement piloté */}
        <ul className="sr-only">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`}>
                {s.name} : {s.short}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
