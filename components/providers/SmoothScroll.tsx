"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { prefersReduced } from "@/lib/scroll";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Fige ou libère le défilement (menu ouvert, préchargement). */
export function lockScroll(locked: boolean) {
  document.documentElement.toggleAttribute("data-locked", locked);
  if (locked) window.__lenis?.stop();
  else window.__lenis?.start();
}

/** Inertie du défilement + révélation de tous les éléments `.rv` / `.rv-title`. */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReduced()) return;
    const lenis = new Lenis({ lerp: 0.095, autoRaf: true, anchors: true });
    window.__lenis = lenis;
    if (document.documentElement.hasAttribute("data-locked")) lenis.stop();
    return () => {
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("on");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    document.querySelectorAll(".rv:not(.on), .rv-title:not(.on)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return <>{children}</>;
}
