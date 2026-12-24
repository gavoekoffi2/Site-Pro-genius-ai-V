"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clamp, prefersReduced, range } from "@/lib/scroll";
import { pause, play, setScene, touch } from "@/lib/sound";

const KEY = "son";
const TOUCH = 0.47; // même instant que dans Hero

const remember = (v: "off" | null) => {
  try {
    if (v) localStorage.setItem(KEY, v);
    else localStorage.removeItem(KEY);
  } catch {}
};
const muted = () => {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
};

/**
 * Musique de la visite et son bouton. Elle démarre au premier geste du visiteur
 * (clic, toucher, touche), sauf s'il l'a déjà coupée ou s'il a choisi la version calme.
 */
export default function Sound() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const state = useRef(false);
  state.current = on;

  const start = async () => {
    const ok = await play();
    if (ok) setOn(true);
    return ok;
  };

  useEffect(() => {
    if (muted() || prefersReduced()) return;
    const gestures = ["pointerup", "touchend", "keydown"] as const;
    const stop = () => gestures.forEach((g) => window.removeEventListener(g, first));
    const first = async (e: Event) => {
      if (button.current?.contains(e.target as Node)) return stop();
      if (navigator.userActivation && !navigator.userActivation.isActive) return;
      if (await start()) stop();
    };
    gestures.forEach((g) => window.addEventListener(g, first, { passive: true }));
    return stop;
  }, []);

  // Onglet masqué : silence, puis reprise au retour.
  useEffect(() => {
    const onHide = () => {
      if (!state.current) return;
      if (document.hidden) pause();
      else play();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero");
    const works = document.getElementById("visite");
    let before = 1;
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      let light = 1;
      let inside = 0;
      if (hero) {
        const r = hero.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        light = 0.25 + 0.75 * range(p, TOUCH - 0.02, 0.75);
        if (before < TOUCH && p >= TOUCH && p < 0.7) touch();
        before = p;
      }
      if (works) {
        const r = works.getBoundingClientRect();
        inside = range(vh - r.top, 0, vh) * range(r.bottom, vh * 0.2, vh * 1.1);
      }
      setScene(light, inside);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
    };
  }, [pathname]);

  const toggle = () => {
    if (on) {
      pause();
      setOn(false);
      remember("off");
    } else {
      remember(null);
      start();
    }
  };

  return (
    <button ref={button} type="button" onClick={toggle} className="sound" data-on={on || undefined} aria-label={on ? "Couper la musique" : "Activer la musique"}>
      <span className="sound-bars" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-label" aria-hidden>
        Musique
      </span>
    </button>
  );
}
