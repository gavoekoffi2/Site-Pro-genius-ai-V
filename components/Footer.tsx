"use client";

import Link from "next/link";
import { useRef } from "react";
import { getDictionary } from "@/lib/i18n";
import { lerp, prefersReduced, range, useScrollFrame } from "@/lib/scroll";
import CalmToggle from "./CalmToggle";
import Logo from "./Logo";

const { nav, footer, contact } = getDictionary();

const columns = [
  {
    title: footer.columns.company,
    links: [
      ["/a-propos", nav.about],
      ["/etudes-de-cas", nav.caseStudies],
      ["/carrieres", nav.careers],
      ["/contact", nav.contact],
    ],
  },
  {
    title: footer.columns.ecosystem,
    links: [
      ["/produits", nav.products],
      ["/produits/graphiste-gpt", "Graphiste GPT"],
      ["/produits/cutforge", "CutForge"],
      ["/produits/afrivox-ai", "AfriVox AI"],
      ["/produits/prosocial-ai", "ProSocial AI"],
      ["/produits/afritransfert", "AfriTransfert"],
    ],
  },
  {
    title: footer.columns.resources,
    links: [
      ["/solutions", nav.solutions],
      ["/services", nav.services],
      ["/blog", nav.blog],
    ],
  },
];

export default function Footer() {
  const word = useRef<HTMLParagraphElement>(null);
  useScrollFrame(word, ({ top, height, vh }) => {
    if (!word.current || prefersReduced()) return;
    // Le nom prend toute la largeur au moment où l’on touche le fond de la page.
    word.current.style.fontVariationSettings = `"wdth" ${lerp(62, 125, range(vh - top, 0, height * 1.15))}`;
  });

  return (
    <footer data-tone="night" className="night relative overflow-hidden border-t border-line bg-night">
      <div className="shell pt-20">
        <div className="grid gap-12 md:grid-cols-[1.7fr_repeat(3,1fr)]">
          <div className="flex flex-col items-start gap-6">
            <Link href="/" aria-label="Pro Genius AI, accueil">
              <Logo />
            </Link>
            <p className="max-w-[38ch] text-muted">{footer.mission}</p>
            <a href={`mailto:${contact.direct.email}`} className="ulink font-semibold">
              {contact.direct.email}
            </a>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <h2 className="mb-4 font-semibold">{c.title}</h2>
              <ul className="flex flex-col gap-1">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="inline-block py-1 text-muted transition-colors hover:text-fg">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col justify-between gap-2 text-sm text-muted md:flex-row">
          <p>
            © {new Date().getFullYear()} Pro Genius AI. {footer.rights}
          </p>
          <CalmToggle className="self-start" />
          <p>{footer.madeIn}</p>
        </div>
      </div>
      <p ref={word} className="footer-word display" aria-hidden>
        <span className="text-cool">Pro</span> <span className="text-warm">Genius Ai</span>
      </p>
    </footer>
  );
}
