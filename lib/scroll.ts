"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Moteur de défilement partagé.
 *
 * Une seule boucle pour tout le site : à chaque défilement, on lit d'abord la
 * position de toutes les sections abonnées et proches de l'écran, puis on
 * écrit. Lectures et écritures ne s'entremêlent jamais.
 */
export type Frame = {
  /** 0 → 1 pendant que la section, plus haute que l'écran, le traverse épinglée. */
  p: number;
  /** 0 → 1 entre l'entrée par le bas et la sortie par le haut. */
  through: number;
  top: number;
  height: number;
  vh: number;
};

type Sub = { el: HTMLElement; cb: (f: Frame) => void; near: boolean };

const subs = new Set<Sub>();
let queued = false;
let io: IntersectionObserver | null = null;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progression de `v` entre a et b, bornée à 0 → 1. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

function measure(s: Sub): Frame {
  const r = s.el.getBoundingClientRect();
  const vh = window.innerHeight;
  return {
    p: clamp(-r.top / Math.max(1, r.height - vh)),
    through: clamp((vh - r.top) / (vh + r.height)),
    top: r.top,
    height: r.height,
    vh,
  };
}

function flush() {
  queued = false;
  const active = [...subs].filter((s) => s.near);
  const frames = active.map(measure);
  active.forEach((s, i) => s.cb(frames[i]));
}

function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(flush);
}

function subscribe(el: HTMLElement, cb: (f: Frame) => void) {
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          for (const s of subs)
            if (s.el === e.target) {
              s.near = e.isIntersecting;
              // Dernière mise à jour à la sortie, pour figer l'état final exact.
              if (!s.near) s.cb(measure(s));
            }
        queue();
      },
      { rootMargin: "25% 0px" }
    );
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
  }
  const s: Sub = { el, cb, near: false };
  subs.add(s);
  io.observe(el);
  cb(measure(s));
  return () => {
    subs.delete(s);
    if (![...subs].some((o) => o.el === el)) io?.unobserve(el);
  };
}

export function useScrollFrame<T extends HTMLElement>(ref: RefObject<T | null>, cb: (f: Frame) => void) {
  const latest = useRef(cb);
  latest.current = cb;
  useEffect(() => {
    if (!ref.current) return;
    return subscribe(ref.current, (f) => latest.current(f));
  }, [ref]);
}

/**
 * Version calme, choisie sur le site (voir CalmToggle) et non déduite de l'appareil :
 * beaucoup d'ordinateurs ont les animations système coupées sans que leur
 * propriétaire le sache, et ils perdaient toutes les scènes.
 */
export const prefersReduced = () =>
  typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm");

/** Boucle d'animation active uniquement quand `el` est à l'écran. */
export function loopWhileVisible(el: Element, tick: (time: number, dt: number) => void) {
  let raf = 0;
  let last = 0;
  const step = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    tick(t / 1000, dt);
    raf = requestAnimationFrame(step);
  };
  const o = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) raf = requestAnimationFrame(step);
  });
  o.observe(el);
  return () => {
    o.disconnect();
    cancelAnimationFrame(raf);
  };
}
