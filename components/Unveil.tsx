"use client";

import { useRef } from "react";
import { FILM } from "@/lib/film-cuts";
import { lerp, prefersReduced, range, smooth, useScrollFrame } from "@/lib/scroll";

/** L’image du contact s’ouvre depuis le point où les index se touchent. */
export default function Unveil() {
  const ref = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  useScrollFrame(ref, ({ top, vh }) => {
    if (!img.current || prefersReduced()) return;
    const t = smooth(range(vh - top, vh * 0.15, vh * 1.02));
    img.current.style.clipPath = `inset(${lerp(28, 0, t)}% ${lerp(34, 0, t)}% ${lerp(40, 0, t)}% ${lerp(34, 0, t)}% round ${lerp(3, 0, t)}rem)`;
    (img.current.firstElementChild as HTMLElement).style.transform = `scale(${lerp(1.35, 1, t)})`;
  });
  return (
    <div ref={ref} data-tone="night" className="h-svh bg-day">
      <div ref={img} className="h-full overflow-hidden">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${FILM.portrait.dir}/contact.webp`} />
          { }
          <img
            src={`${FILM.landscape.dir}/contact.webp`}
            alt="Une main humaine et une main robotique se touchent par l’index."
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </picture>
      </div>
    </div>
  );
}
