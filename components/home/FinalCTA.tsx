"use client";

import { useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import { Film } from "@/lib/film";
import { FILM, filmStep } from "@/lib/film-cuts";
import { getDictionary } from "@/lib/i18n";
import { lerp, loopWhileVisible, prefersReduced, range, smooth, useScrollFrame } from "@/lib/scroll";

const { cta } = getDictionary();

/**
 * Retour à la nuit : les deux mains se rejoignent une dernière fois, et le
 * courant passe pendant que l’invitation s’écrit.
 */
export default function FinalCTA() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    const el = canvas.current;
    const host = section.current;
    if (!el || !host || prefersReduced()) return;
    let film: Film | null = null;
    let stop = () => {};

    // Chargé seulement à l’approche de la section.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const cut = window.matchMedia("(max-aspect-ratio: 4/5)").matches ? FILM.portrait : FILM.landscape;
        const spark = Math.round(cut.count * 0.7);
        film = new Film(cut, el);
        film.load({ to: spark, step: filmStep() * 2 });
        let frame = 0;
        stop = loopWhileVisible(el, (t) => {
          const p = progress.current;
          const target =
            p < 0.5
              ? smooth(range(p, 0, 0.5)) * cut.contact
              : lerp(cut.contact, spark - 3, range(p, 0.5, 1)) + Math.sin(t * 2.2) * 2.5 * range(p, 0.8, 1);
          frame = lerp(frame, target, 0.2);
          film?.seek(frame);
        });
      },
      { rootMargin: "120% 0px" }
    );
    io.observe(host);
    return () => {
      io.disconnect();
      stop();
      film?.destroy();
    };
  }, []);

  useScrollFrame(section, ({ top, height, vh }) => {
    // Commence dès que la section occupe la moitié de l’écran.
    progress.current = range(vh * 0.5 - top, 0, height - vh * 0.5);
    if (title.current && !prefersReduced())
      title.current.style.fontVariationSettings = `"wdth" ${lerp(64, 114, smooth(range(progress.current, 0.15, 0.75)))}`;
  });

  return (
    <section ref={section} data-tone="night" className="final night relative bg-night">
      <div className="final-stage sticky top-0 h-svh overflow-hidden">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${FILM.portrait.dir}/contact.webp`} />
          { }
          <img src={`${FILM.landscape.dir}/contact.webp`} alt="" loading="lazy" className="final-still" />
        </picture>
        <canvas ref={canvas} className="final-film absolute inset-0 h-full w-full" aria-hidden />
        <div className="final-shade absolute inset-0" />
        <div className="shell absolute inset-x-0 bottom-0 flex flex-col items-center gap-5 pb-[7vh] text-center">
          <h2 ref={title} className="display t-xl max-w-[20ch]">
            {cta.title}
          </h2>
          <p className="max-w-[52ch] text-lg text-fg/90">{cta.sub}</p>
          <Button href="/contact" className="mt-2">
            {cta.button}
          </Button>
        </div>
      </div>
    </section>
  );
}
