import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Button from "@/components/ui/Button";
import Title from "@/components/ui/Title";
import Rows from "@/components/Rows";
import FinalCTA from "@/components/home/FinalCTA";
import { deployedProjects, products } from "@/lib/data";

/** Le slug du projet déployé diffère parfois de celui de la fiche produit. */
const project: Record<string, string> = { "afrivox-ai": "afrivoxai", afritransfert: "afritransfer" };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) return {};
  return { title: product.name, description: `${product.tagline} ${product.description}` };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = products.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const product = products[index];
  const next = products[(index + 1) % products.length];
  const live = deployedProjects.find((p) => p.slug === (project[slug] ?? slug));

  return (
    <>
      <header data-tone="day" className="day overflow-hidden bg-bg">
        <div className="page-light" aria-hidden />
        <div className="shell grid items-center gap-12 pb-[10vh] pt-[20vh] lg:min-h-svh lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <Title as="h1" className="t-hero">
              {product.name}
            </Title>
            <p className="display t-lg rv mt-6 max-w-[22ch] text-cool">{product.tagline}</p>
            <p className="lead rv mt-6 max-w-[52ch]">{product.description}</p>
            <div className="rv mt-9 flex flex-wrap gap-3">
              <Button href="/contact">Demander une démo</Button>
              {live?.url && (
                <a href={live.url} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                  Visiter le site
                  <ArrowUpRight size={18} aria-hidden />
                </a>
              )}
            </div>
          </div>
          {live?.preview && (
            <div className="rv">
              <div className="tour tour-auto">
                <Image src={live.preview} alt={`Interface de ${product.name}`} fill priority sizes="(min-width: 1024px) 52vw, 92vw" />
              </div>
            </div>
          )}
        </div>
      </header>

      <section data-tone="day" className="day bg-bg py-[12vh]">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <Title className="t-xl max-w-[10ch] self-start lg:sticky lg:top-[18vh]">Ce que vous gagnez</Title>
          <Rows items={product.features} />
        </div>
      </section>

      <nav data-tone="day" aria-label="Produit suivant" className="day bg-bg pb-[16vh]">
        <div className="shell">
          <Link href={`/produits/${next.slug}`} className="group flex items-end justify-between gap-6 border-t border-line pt-8">
            <span>
              <span className="text-muted">Produit suivant</span>
              <span className="row-name display t-hero mt-2 block">{next.name}</span>
            </span>
            <ArrowUpRight className="mb-3 shrink-0 text-cool transition-transform duration-500 group-hover:-translate-y-2 group-hover:translate-x-2" size={44} aria-hidden />
          </Link>
        </div>
      </nav>
      <FinalCTA />
    </>
  );
}
