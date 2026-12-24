import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Button from "@/components/ui/Button";
import WorksGrid from "@/components/WorksGrid";
import FinalCTA from "@/components/home/FinalCTA";
import { deployedProjects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Réalisations",
  description:
    "Produits IA, plateformes et sites web conçus et déployés par Pro Genius AI : Graphiste GPT, CutForge, ProSocial AI, GestiOne, Reserva Africa et bien d’autres.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        title="Des produits qui travaillent pour vous."
        sub={`${deployedProjects.length} réalisations en ligne, nées de problèmes réels observés sur le terrain. Chacune se visite en un clic.`}
      >
        <div className="mt-9">
          <Button href="/#visite">Vivre la visite immersive</Button>
        </div>
      </PageHero>
      <section data-tone="day" className="day bg-bg">
        <WorksGrid />
      </section>
      <FinalCTA />
    </>
  );
}
