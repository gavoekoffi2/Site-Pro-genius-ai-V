"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import ShapeStage from "@/components/ShapeStage";
import { services } from "@/lib/data";

/** Liste des services ; la forme à droite suit la ligne lue ou survolée. */
export default function ServicesIndex() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    list.current?.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <div className="shell grid lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="sticky top-0 z-10 -mx-5 h-[38svh] bg-bg lg:order-2 lg:mx-0 lg:h-svh lg:bg-transparent">
        <div className="relative h-full">
          <ShapeStage shape={active + 1} />
        </div>
      </div>
      <ul ref={list} className="py-[6vh] lg:py-[14vh]">
        {services.map((s, i) => (
          <li key={s.slug} data-i={i} className="border-t border-line">
            <Link
              href={`/services/${s.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group block py-9 md:py-11"
            >
              <span className="flex items-start justify-between gap-6">
                <span className="row-name display whitespace-nowrap text-[clamp(1.6rem,4vw,4.25rem)]" data-on={i === active || undefined}>
                  {s.name}
                </span>
                <ArrowUpRight className="mt-2 shrink-0 text-cool transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" size={28} aria-hidden />
              </span>
              <span className="lead mt-3 block max-w-[46ch]">{s.short}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
