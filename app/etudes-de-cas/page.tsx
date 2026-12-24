import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Title from "@/components/ui/Title";
import FinalCTA from "@/components/home/FinalCTA";
import { caseStudies } from "@/lib/data";

export const metadata: Metadata = {
  title: "Études de cas",
  description:
    "Du défi à la solution : comment les solutions IA de Pro Genius AI transforment les opérations d’entreprises et d’institutions africaines.",
};

export default function CaseStudiesPage() {
  return (
    <>
      <PageHero
        title="Du concret, pas des promesses."
        sub="Un problème réel, une solution conçue pour lui. Voici ce qui se passe quand l’intelligence artificielle rencontre l’exécution."
      />
      <section data-tone="day" className="day bg-bg pb-[8vh]">
        <div className="shell">
          {caseStudies.map((c) => (
            <article key={c.slug} className="border-t border-line py-[11vh]">
              <p className="font-semibold text-warm">{c.sector}</p>
              <Title className="t-xl mt-4 max-w-[20ch]">{c.title}</Title>
              {c.results && (
              <dl className="mt-[8vh] grid gap-10 sm:grid-cols-3 sm:gap-6">
                {c.results.map((r) => (
                  <div key={r.label} className="rv flex flex-col-reverse justify-end">
                    <dt className="mt-3 max-w-[22ch] text-muted">{r.label}</dt>
                    <dd className="display whitespace-nowrap text-[clamp(3.6rem,8.4vw,8.5rem)] leading-none text-cool">
                      {r.value.replace("-", "\u2212")}
                    </dd>
                  </div>
                ))}
              </dl>
              )}
              <div className="mt-[8vh] grid gap-9 md:grid-cols-2 md:gap-16">
                <div className="rv">
                  <h3 className="display t-md">Le défi</h3>
                  <p className="lead mt-3">{c.challenge}</p>
                </div>
                <div className="rv">
                  <h3 className="display t-md">Notre solution</h3>
                  <p className="lead mt-3">{c.solution}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
