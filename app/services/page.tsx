import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ServicesIndex from "@/components/ServicesIndex";
import FinalCTA from "@/components/home/FinalCTA";

export const metadata: Metadata = {
  title: "Services",
  description:
    "SaaS IA, agents IA, automatisations, plateformes, applications, solutions vocales, formations et conseil : le spectre complet des services d’intelligence artificielle de Pro Genius AI.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Tout le spectre de l’intelligence artificielle."
        sub="De la stratégie au déploiement en production, nous couvrons l’intégralité de la chaîne de valeur IA, avec une seule promesse : des résultats mesurables."
      />
      <section data-tone="day" className="day bg-bg pb-[10vh]">
        <ServicesIndex />
      </section>
      <FinalCTA />
    </>
  );
}
