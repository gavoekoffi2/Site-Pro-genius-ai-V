"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { lockScroll } from "@/components/providers/SmoothScroll";
import { getDictionary } from "@/lib/i18n";
import Logo from "./Logo";

const { nav, contact } = getDictionary();

const links = [
  { href: "/services", label: nav.services },
  { href: "/solutions", label: "Solutions" },
  { href: "/produits", label: nav.products },
  { href: "/etudes-de-cas", label: nav.caseStudies },
  { href: "/a-propos", label: nav.about },
  { href: "/blog", label: "Blog" },
];

/** Prend le ton (jour ou nuit) de ce qui passe dessous ; s’efface à la descente. */
export default function Navbar() {
  const pathname = usePathname();
  const [night, setNight] = useState(pathname === "/");
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = window.scrollY;
      let tone = "day";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40 && el.checkVisibility?.({ visibilityProperty: true }) !== false) tone = el.dataset.tone!;
      });
      setNight(tone === "night");
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120);
        last = y;
      }
      setSolid(y > 120);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  const close = () => menu.current?.close();
  useEffect(close, [pathname]);

  return (
    <>
      <a href="#contenu" className="skip btn btn-solid day">
        Aller au contenu
      </a>
      <header
        className={`nav ${night ? "night" : "day"}`}
        data-hidden={hidden || undefined}
        data-solid={solid || undefined}
      >
        <div className="shell flex h-[4.75rem] items-center justify-between gap-6">
          <Link href="/" aria-label="Pro Genius AI, accueil">
            <Logo />
          </Link>
          <nav aria-label="Navigation principale" className="hidden items-center gap-7 lg:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname.startsWith(l.href) ? "page" : undefined}
                className="nav-link text-[0.95rem] font-medium"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/contact" className="btn btn-solid !min-h-11 !px-5 !py-2 !text-[0.95rem]">
              {nav.contact}
            </Link>
          </nav>
          <button
            type="button"
            className="-mr-2 flex h-11 w-11 flex-col items-center justify-center gap-[7px] lg:hidden"
            aria-label="Ouvrir le menu"
            onClick={() => {
              menu.current?.showModal();
              lockScroll(true);
            }}
          >
            <span className="h-0.5 w-6 bg-current" />
            <span className="h-0.5 w-6 bg-current" />
          </button>
        </div>
      </header>

      <dialog ref={menu} className="menu night" aria-label="Menu" onClose={() => lockScroll(false)}>
        <div className="flex h-full flex-col justify-between overflow-y-auto px-5 pb-8">
          <div className="flex h-[4.75rem] shrink-0 items-center justify-between">
            <Logo />
            <button type="button" onClick={close} aria-label="Fermer le menu" className="-mr-2 grid h-11 w-11 place-items-center">
              <X size={26} aria-hidden />
            </button>
          </div>
          <ul className="flex flex-col gap-1 py-6">
            {[...links, { href: "/contact", label: nav.contact }].map((l, i) => (
              <li key={l.href} style={{ animationDelay: `${i * 45}ms` }}>
                <Link href={l.href} onClick={close} className="display block py-1.5 text-[clamp(2rem,10vw,3.4rem)]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <a href={`mailto:${contact.direct.email}`} className="inline-flex items-center gap-1.5 text-muted">
            {contact.direct.email} <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      </dialog>
    </>
  );
}
