"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { deployedProjects as works, products } from "@/lib/data";

const filters = [
  { key: "all", label: "Tout" },
  { key: "ai", label: "Produits IA" },
  { key: "platform", label: "Plateformes" },
  { key: "website", label: "Sites web" },
] as const;

/** Fiche détaillée quand elle existe (les orthographes des slugs diffèrent). */
const sheet: Record<string, string> = { afrivoxai: "afrivox-ai", afritransfer: "afritransfert" };
const productFor = (slug: string) => products.find((p) => p.slug === (sheet[slug] ?? slug));

export default function WorksGrid() {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const shown = works.filter((w) => filter === "all" || w.kind === filter);

  return (
    <div className="shell pb-[16vh]">
      <div role="group" aria-label="Filtrer les réalisations" className="mb-12 flex flex-wrap gap-x-7 gap-y-1 border-t border-line pt-5">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
            className="filter py-2.5 text-lg"
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul key={filter} className="grid gap-x-8 gap-y-16 md:grid-cols-2">
        {shown.map((w, i) => {
          const product = productFor(w.slug);
          return (
            <li key={w.slug} className="work-item service-say" style={{ animationDelay: `${Math.min(i, 5) * 60}ms`, animationFillMode: "backwards" }}>
              <a href={w.url} target="_blank" rel="noopener noreferrer" className="group block" aria-label={`Visiter ${w.name} (nouvel onglet)`}>
                <span className="tour block">
                  <Image src={w.preview!} alt="" fill sizes="(min-width: 768px) 45vw, 92vw" />
                </span>
                <span className="mt-5 flex items-start justify-between gap-4">
                  <span className="display t-lg">{w.name}</span>
                  <ArrowUpRight className="mt-1.5 shrink-0 text-cool transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
                </span>
              </a>
              <p className="mt-1 font-semibold text-warm">{w.category}</p>
              <p className="mt-2 max-w-[52ch] text-muted">{w.tagline}</p>
              {product && (
                <Link href={`/produits/${product.slug}`} className="mt-3 inline-block py-1 font-semibold text-cool">
                  <span className="ulink">Découvrir le produit</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
