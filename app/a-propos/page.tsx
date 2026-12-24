import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Unveil from "@/components/Unveil";
import Title from "@/components/ui/Title";
import FinalCTA from "@/components/home/FinalCTA";
import { getDictionary } from "@/lib/i18n";

const { team } = getDictionary();

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Pro Genius AI est une startup africaine d’intelligence artificielle. Notre mission : augmenter les capacités humaines et permettre aux entreprises africaines de travailler plus vite, plus intelligemment, avec plus de puissance.",
};

const values = [
  {
    title: "L’humain d’abord",
    text: "L’IA n’a de valeur que si elle rend les personnes plus capables. Chaque produit part d’un humain à augmenter, jamais d’une technologie à placer.",
  },
  {
    title: "Ambition sans complexe",
    text: "Nous visons le niveau des meilleures entreprises technologiques du monde, et nous refusons l’idée qu’il faudrait viser moins haut depuis l’Afrique.",
  },
  {
    title: "Enracinement africain",
    text: "Nos solutions parlent les langues du continent, fonctionnent sur ses réseaux et répondent à ses réalités économiques.",
  },
  {
    title: "Confiance et rigueur",
    text: "Sécurité des données, transparence des systèmes, fiabilité en production : la confiance se gagne dans les détails.",
  },
  {
    title: "Transmission",
    text: "Former des milliers de talents africains à l’IA fait partie de notre mission autant que construire des produits.",
  },
  {
    title: "Vision long terme",
    text: "Nous ne courons pas après les tendances. Nous bâtissons une infrastructure d’intelligence pour les décennies à venir.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Nous construisons l’avenir de l’Afrique grâce à l’IA."
        sub="Pro Genius AI est une startup africaine spécialisée en intelligence artificielle. Nous ne vendons pas seulement des logiciels : nous augmentons les capacités de ceux qui font avancer le continent."
      />
      <Unveil />

      <section data-tone="day" className="day bg-bg py-[18vh]">
        <div className="shell">
          <Title className="t-xl max-w-[26ch]">
            Augmenter les capacités humaines, pour travailler plus vite, plus intelligemment et avec beaucoup plus de puissance.
          </Title>
          <p className="lead rv ml-auto mt-12 max-w-[56ch]">
            Nous créons des SaaS IA, des agents IA, des automatisations, des plateformes, des applications, des solutions vocales, des
            formations et du conseil. Un écosystème complet, conçu sur le continent, pour le continent, avec un niveau d’exigence mondial.
          </p>
        </div>
      </section>

      <section data-tone="day" className="day bg-bg pb-[16vh]">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <Title className="t-xl max-w-[12ch] self-start lg:sticky lg:top-[18vh]">Ce qui guide chacune de nos décisions.</Title>
          <dl>
            {values.map((v) => (
              <div key={v.title} className="rv border-t border-line py-9">
                <dt className="display t-lg">{v.title}</dt>
                <dd className="lead mt-3 max-w-[56ch]">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section data-tone="day" className="day bg-bg pb-[16vh]">
        <div className="shell">
          <div className="grid gap-6 border-t border-line pt-10 md:grid-cols-[1.2fr_1fr] md:items-end md:gap-16">
            <Title className="t-hero">{team.founder.name}</Title>
            <div className="rv">
              <p className="t-md font-semibold text-warm">{team.founder.role}</p>
              <p className="lead mt-3">{team.founder.focus}</p>
            </div>
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
