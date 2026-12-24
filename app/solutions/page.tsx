import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Title from "@/components/ui/Title";
import FinalCTA from "@/components/home/FinalCTA";
import { solutionAudiences } from "@/lib/data";

export const metadata: Metadata = {
  title: "Solutions IA",
  description:
    "Des solutions d’intelligence artificielle pour chaque acteur de l’économie africaine : entreprises, PME, startups, investisseurs, gouvernements, créateurs et talents.",
};

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        title="Une intelligence adaptée à chaque ambition."
        sub="Que vous dirigiez une PME, une startup, un fonds d’investissement ou une institution publique, nous transformons l’IA en avantage concret pour votre organisation."
      >
        <nav aria-label="Publics" className="rv mt-12 flex flex-wrap gap-x-7 gap-y-1">
          {solutionAudiences.map((a) => (
            <a key={a.slug} href={`#${a.slug}`} className="py-2 font-semibold text-cool">
              <span className="ulink">{a.title}</span>
            </a>
          ))}
        </nav>
      </PageHero>

      <section data-tone="day" className="day bg-bg pb-[14vh]">
        <div className="shell">
          {solutionAudiences.map((a) => (
            <article key={a.slug} id={a.slug} className="grid gap-8 border-t border-line py-[9vh] lg:grid-cols-[1.1fr_1fr] lg:gap-16">
              <Title className="t-hero self-start lg:sticky lg:top-[16vh]">{a.title}</Title>
              <div>
                <p className="lead rv !text-fg">{a.text}</p>
                <ul className="mt-9">
                  {a.points.map((p) => (
                    <li key={p} className="display t-md rv border-t border-line py-5">
                      {p}
                    </li>
                  ))}
                </ul>
                <Link href="/contact" className="mt-4 inline-flex items-center gap-1.5 py-2 font-semibold text-cool">
                  <span className="ulink">Parler à notre équipe</span>
                  <ArrowUpRight size={18} aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
