"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { deployedProjects as works } from "@/lib/data";
import { getDictionary } from "@/lib/i18n";
import { clamp, prefersReduced, range, useScrollFrame } from "@/lib/scroll";
import { note } from "@/lib/sound";

const dict = getDictionary().products;

const GAP = 1000; // distance entre deux écrans, en px de profondeur
const LEAD = 2700; // le titre passe d’abord
/** Position de chaque écran dans le couloir (fraction de la largeur, hauteur). */
const LANES = [
  [-0.27, -0.04],
  [0.27, 0.05],
  [-0.21, 0.09],
  [0.24, -0.09],
  [-0.3, 0.02],
  [0.2, 0.1],
];

/**
 * Le couloir : on avance entre les réalisations, suspendues dans la lumière.
 * Uniquement des transformations 3D CSS, donc des images nettes et des liens réels.
 */
export default function Works() {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const end = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useScrollFrame(section, ({ p, vh }) => {
    if (prefersReduced()) return;
    const vw = window.innerWidth;
    const narrow = vw / vh < 0.9;
    const travel = LEAD + works.length * GAP + 500;
    const cam = p * travel;

    // La caméra glisse latéralement vers l’écran suivant.
    const f = clamp((cam - LEAD) / GAP + 0.6, 0, works.length - 1);
    const i0 = Math.floor(f);
    const lane = (i: number) => LANES[Math.min(i, works.length - 1) % LANES.length][0];
    const k = f - i0;
    const e = k * k * (3 - 2 * k);
    const sway = (lane(i0) * (1 - e) + lane(i0 + 1) * e) * vw * (narrow ? 0.12 : 0.42) * range(cam, LEAD - 1500, LEAD - 300);

    const place = (el: HTMLElement, x: number, y: number, z: number, ry: number) => {
      const visible = z > -3000 && z < 760;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      el.style.transform = `translate(-50%, -50%) translate3d(${x - sway}px, ${y}px, ${z}px) rotateY(${ry}deg)`;
      el.style.opacity = String(range(z, -3000, -1300) * (1 - range(z, 420, 740)));
      el.style.zIndex = String(Math.round(z + 6000));
    };

    if (title.current) place(title.current, 0, 0, cam - 250, 0);
    let front = 0;
    cards.current.forEach((el, i) => {
      if (!el) return;
      const z = cam - LEAD - i * GAP;
      const [lx, ly] = LANES[i % LANES.length];
      place(el, lx * vw * (narrow ? 0.3 : 1), ly * vh * (narrow ? 1.6 : 1), z, narrow ? 0 : lx * -52);
      if (z > -GAP * 0.75) front = i;
    });
    setActive(front);

    if (caption.current) {
      const o = range(cam, LEAD - 1500, LEAD - 900) * (1 - range(p, 0.95, 0.975));
      caption.current.style.opacity = String(o);
      caption.current.style.visibility = o > 0.01 ? "visible" : "hidden";
    }
    if (end.current) {
      const o = range(p, 0.955, 0.995);
      end.current.style.opacity = String(o);
      end.current.style.visibility = o > 0.01 ? "visible" : "hidden";
      end.current.style.transform = `scale(${0.86 + 0.14 * o})`;
    }
  });

  const heard = useRef(0);
  useEffect(() => {
    if (active === heard.current) return;
    heard.current = active;
    note(active, Math.sign(LANES[active % LANES.length][0]));
  }, [active]);

  const w = works[active];

  return (
    <section
      id="visite"
      ref={section}
      data-tone="day"
      className="works day relative bg-bg"
      style={{ height: `${works.length * 40 + 220}svh` }}
    >
      <div className="works-stage sticky top-0 h-svh overflow-hidden">
        <h2 ref={title} className="works-title display t-hero">
          {dict.title}
        </h2>

        {works.map((p, i) => (
          <figure
            key={p.slug}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="work"
          >
            <Image src={`/works/${p.slug}.webp`} alt={`Aperçu de ${p.name}`} width={960} height={600} unoptimized loading={i < 2 ? "eager" : "lazy"} />
            <figcaption className="sr-only">
              {p.name} : {p.tagline}
            </figcaption>
          </figure>
        ))}

        <div ref={caption} className="works-caption">
          <div className="shell flex items-end justify-between gap-8 pb-8 pt-24">
            <div key={w.slug} className="service-say max-w-2xl">
              <p className="display t-xl">{w.name}</p>
              <p className="mt-2 text-muted">{w.tagline}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-3">
              <a href={w.url} target="_blank" rel="noopener noreferrer" className="btn btn-solid" aria-label={`Visiter ${w.name}`}>
                <span className="hidden sm:inline">Visiter</span>
                <ArrowUpRight size={18} aria-hidden />
              </a>
            </div>
          </div>
        </div>

        <div ref={end} className="works-end">
          <p className="display t-xl max-w-[18ch]">{works.length} réalisations déployées, et la suite s’écrit avec vous.</p>
          <Button href="/produits">Voir toutes les réalisations</Button>
        </div>
      </div>
    </section>
  );
}
