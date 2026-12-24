import Hero from "@/components/home/Hero";
import Manifeste from "@/components/home/Manifeste";
import Services from "@/components/home/Services";
import Globe from "@/components/home/Globe";
import Works from "@/components/home/Works";
import Trajectoire from "@/components/home/Trajectoire";
import Equipe from "@/components/home/Equipe";
import FinalCTA from "@/components/home/FinalCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifeste />
      <Services />
      <Globe />
      <Works />
      <Trajectoire />
      <Equipe />
      <FinalCTA />
    </>
  );
}
