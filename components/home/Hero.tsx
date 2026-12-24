"use client";

import { useEffect, useRef, useState } from "react";
import CalmToggle from "@/components/CalmToggle";
import Button from "@/components/ui/Button";
import { lockScroll } from "@/components/providers/SmoothScroll";
import { getDictionary } from "@/lib/i18n";
import { Film } from "@/lib/film";
import { FILM, filmStep } from "@/lib/film-cuts";
import { clamp, lerp, loopWhileVisible, prefersReduced, range, smooth, useScrollFrame } from "@/lib/scroll";

const { hero } = getDictionary();

/* Partition du défilement (0 → 1 sur toute la section) */
const TOUCH = 0.47; // les index se touchent
const IGNITE = 0.52; // l’énergie part du contact
const DAY = 0.79; // l’écran entier est lumière

/**
 * Ouverture. Le défilement fait avancer un vrai film : les deux mains
 * s’approchent en comprimant le titre (axe de largeur de la police), se
 * touchent, puis l’énergie du contact envahit l’écran et fait le jour.
 */
export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const line1 = useRef<HTMLSpanElement>(null);
  const line2 = useRef<HTMLSpanElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const loader = useRef<HTMLDivElement>(null);

  const progress = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el || prefersReduced()) {
      setReady(true);
      return;
    }

    const portrait = window.matchMedia("(max-aspect-ratio: 4/5)");
    let film: Film;
    let frame = 0;
    let loaded = 0;
    const px = { x: 0, y: 0, tx: 0, ty: 0 };

    // Revenir sur la page en plein milieu (retour navigateur) : pas d’attente.
    // La position est parfois restaurée après le montage, d'où l'écoute du défilement.
    const deep = () => window.scrollY > window.innerHeight * 0.3;
    if (!deep()) lockScroll(true);
    let open = false;
    const start = () => {
      if (open) return;
      open = true;
      setReady(true);
      lockScroll(false);
      window.removeEventListener("scroll", onRestore);
    };
    const onRestore = () => {
      if (deep()) start();
    };
    window.addEventListener("scroll", onRestore, { passive: true });
    onRestore();

    const boot = () => {
      film?.destroy();
      const cut = portrait.matches ? FILM.portrait : FILM.landscape;
      const f = new Film(cut, el, (r) => {
        loaded = r;
      });
      film = f;
      f.seek(frame);
      f.load({ step: filmStep() });
    };
    boot();
    portrait.addEventListener("change", boot);

    // Réseau lent : on n’enferme jamais le visiteur derrière le chargement.
    const patience = window.setTimeout(start, 4500);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px.tx = e.clientX / window.innerWidth - 0.5;
      px.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let shown = 0;
    const stop = loopWhileVisible(el, (t) => {
      if (!open) {
        // Les deux points du chargeur s’approchent au rythme réel du téléchargement.
        shown = lerp(shown, loaded, 0.14);
        loader.current?.style.setProperty("--gap", `${(1 - shown) * 38}vw`);
        if (shown > 0.985) start();
      }
      const { count, contact } = film.cut;
      const p = progress.current;
      let target =
        p <= IGNITE
          ? smoothApproach(range(p, 0.02, TOUCH)) * contact
          : lerp(contact, count - 1, range(p, IGNITE, DAY));
      // Au repos, les mains respirent : la scène est vivante avant le premier geste.
      target += (1 - Math.cos(t * 1.1)) * 1.6 * clamp(1 - p * 14);
      frame = lerp(frame, target, 0.22);
      film.seek(frame);

      px.x = lerp(px.x, px.tx, 0.05);
      px.y = lerp(px.y, px.ty, 0.05);
      el.style.transform = `translate3d(${px.x * -18}px, ${px.y * -12}px, 0) scale(1.035)`;
    });

    return () => {
      stop();
      film.destroy();
      clearTimeout(patience);
      window.removeEventListener("scroll", onRestore);
      portrait.removeEventListener("change", boot);
      window.removeEventListener("pointermove", onPointer);
      lockScroll(false);
    };
  }, []);

  useScrollFrame(section, ({ p }) => {
    if (prefersReduced()) return;
    progress.current = p;

    // Les mains compriment le titre, puis l’éteignent.
    const squeeze = range(p, 0, 0.15);
    if (h1.current) h1.current.style.fontVariationSettings = `"wdth" ${lerp(112, 62, squeeze)}`;
    if (title.current) {
      const out = range(p, 0.085, 0.155);
      title.current.style.opacity = String(1 - out);
      title.current.style.visibility = out >= 1 ? "hidden" : "visible";
    }
    if (hint.current) hint.current.style.opacity = String(1 - range(p, 0.01, 0.06));

    // Garantit un fond parfaitement uni, raccord avec la suite de la page.
    if (day.current) {
      const d = range(p, DAY - 0.05, DAY);
      day.current.style.opacity = String(d);
      day.current.style.visibility = d > 0 ? "visible" : "hidden";
    }
    if (stage.current) stage.current.dataset.tone = p > DAY - 0.07 ? "day" : "night";

    const say = (el: HTMLElement | null, a: number, b: number, from: number, to: number) => {
      if (!el) return;
      const t = smooth(range(p, a, b));
      el.style.opacity = String(t);
      el.style.transform = `translateY(${(1 - t) * 0.35}em)`;
      el.style.fontVariationSettings = `"wdth" ${lerp(from, to, t)}`;
    };
    say(line1.current, DAY, DAY + 0.06, 96, 96);
    // « augmentons » : la ligne s’élargit réellement.
    say(line2.current, DAY + 0.06, 0.96, 62, 122);
    if (cta.current) {
      const c = range(p, 0.92, 0.97);
      cta.current.style.opacity = String(c);
      cta.current.style.pointerEvents = c > 0.5 ? "auto" : "none";
    }
  });

  return (
    <section ref={section} className="hero relative" aria-label="Ouverture">
      <div ref={stage} data-tone="night" className="hero-stage night sticky top-0 h-svh overflow-hidden bg-night">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${FILM.portrait.dir}/poster.webp`} />
          { }
          <img src={`${FILM.landscape.dir}/poster.webp`} alt="" fetchPriority="high" className="hero-poster" />
        </picture>
        <canvas ref={canvas} className="hero-film absolute inset-0 h-full w-full will-change-transform" aria-hidden />

        <div ref={title} className="hero-title absolute inset-0 grid place-items-center">
          <h1 ref={h1} className="display">
            {hero.sub.split(" ").map((w, i) => (
              <span key={i}>
                {w}
                {i === 0 && <br />}
                {i === 1 && <br className="portrait-br" />}
                {i === 3 && <br className="landscape-br" />}
                {i === 4 && <br className="portrait-br" />}{" "}
              </span>
            ))}
          </h1>
        </div>

        <div ref={hint} className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-4 text-sm text-muted">
          <span className="meet" aria-hidden>
            <i />
            <i />
          </span>
          {hero.scrollHint}
        </div>

        <CalmToggle className="hero-calm" />

        <div ref={day} className="hero-day day absolute inset-0 bg-day" />
        <div className="hero-slogan day pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-10 px-5 text-center">
          <p className="display t-xl">
            <span ref={line1} className="hero-say block">
              {hero.slogan}
            </span>
            <span ref={line2} className="hero-say block text-cool">
              {hero.sloganAccent}
            </span>
          </p>
          <div ref={cta} className="hero-say flex flex-wrap justify-center gap-3">
            <Button href="/solutions">{hero.ctaPrimary}</Button>
            <Button href="/a-propos" line>
              {hero.ctaSecondary}
            </Button>
          </div>
        </div>

        <div ref={loader} className={`loader ${ready ? "loader-done" : ""}`} aria-hidden>
          <i />
          <i />
        </div>
      </div>
    </section>
  );
}

/** Approche régulière qui se retient juste avant le contact. */
function smoothApproach(t: number) {
  return 1 - Math.pow(1 - t, 1.35);
}
