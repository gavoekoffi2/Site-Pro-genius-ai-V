import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import FinalCTA from "@/components/home/FinalCTA";
import { blogPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Blog IA",
  description:
    "Analyses, guides pratiques et vision sur l’intelligence artificielle en Afrique, par l’équipe Pro Genius AI.",
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default function BlogPage() {
  return (
    <>
      <PageHero
        title="L’intelligence, décryptée."
        sub="Vision, guides pratiques et coulisses de la construction d’un écosystème IA africain."
      />
      <section data-tone="day" className="day bg-bg pb-[14vh]">
        <ul className="shell">
          {blogPosts.map((p) => (
            <li key={p.slug} className="rv border-t border-line">
              <Link href={`/blog/${p.slug}`} className="group grid gap-4 py-11 lg:grid-cols-[1.5fr_1fr] lg:gap-16 lg:py-16">
                <h2 className="display t-xl transition-colors duration-300 group-hover:text-cool">{p.title}</h2>
                <span className="lg:pt-2">
                  <span className="lead block">{p.excerpt}</span>
                  <span className="mt-5 flex flex-wrap gap-x-5 text-muted">
                    <span className="font-semibold text-warm">{p.category}</span>
                    <time dateTime={p.date}>{formatDate(p.date)}</time>
                    <span>{p.readTime} de lecture</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <FinalCTA />
    </>
  );
}
