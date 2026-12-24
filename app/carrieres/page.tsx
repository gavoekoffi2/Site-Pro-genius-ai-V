import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import Title from "@/components/ui/Title";
import FinalCTA from "@/components/home/FinalCTA";
import { jobOpenings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Carrières",
  description:
    "Rejoignez Pro Genius AI et construisez l’avenir de l’intelligence artificielle africaine. Postes ouverts en ingénierie, design, automatisation et growth.",
};

const perks = [
  { title: "Impact réel", text: "Vos lignes de code et vos designs touchent des entreprises dans huit pays africains." },
  { title: "Excellence exigée", text: "Un environnement où la barre est haute, et où l’on vous donne les moyens de l’atteindre." },
  { title: "IA au quotidien", text: "Les meilleurs outils d’IA du marché, intégrés à chaque étape de votre travail." },
  { title: "Flexibilité", text: "Remote-friendly à l’échelle du continent, avec des rituels d’équipe qui comptent." },
];

export default function CareersPage() {
  return (
    <>
      <PageHero
        title="Construisez ce que le continent attend."
        sub="Nous cherchons des personnes qui refusent la médiocrité et veulent laisser une trace. Si c’est vous, on devrait se parler."
      />
      <section data-tone="day" className="day bg-bg pb-[14vh]">
        <dl className="shell grid gap-x-16 sm:grid-cols-2">
          {perks.map((p) => (
            <div key={p.title} className="rv border-t border-line py-8">
              <dt className="display t-lg">{p.title}</dt>
              <dd className="lead mt-3 max-w-[44ch]">{p.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section data-tone="day" className="day bg-bg pb-[16vh]">
        <div className="shell">
          <Title className="t-xl mb-12">Postes ouverts</Title>
          <ul>
            {jobOpenings.map((j) => (
              <li key={j.slug} className="rv border-t border-line">
                <Link href={`/contact?poste=${j.slug}`} className="group grid gap-4 py-10 lg:grid-cols-[1.2fr_1fr_auto] lg:gap-14">
                  <span>
                    <span className="row-name display t-lg block">{j.title}</span>
                    <span className="mt-2 block text-muted">
                      {j.location}, {j.type.toLowerCase()}
                    </span>
                  </span>
                  <span className="text-muted">{j.description}</span>
                  <ArrowUpRight className="hidden text-cool transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 lg:block" size={28} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <p className="lead border-t border-line pt-10">
            Aucun poste ne correspond ? Les grands profils créent leur propre porte :{" "}
            <Link href="/contact" className="ulink text-cool">
              candidature spontanée
            </Link>
            .
          </p>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
