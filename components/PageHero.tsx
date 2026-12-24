import type { ReactNode } from "react";
import Title from "@/components/ui/Title";

/** Ouverture des pages intérieures : la nuit s’ouvre sur le titre. */
export default function PageHero({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <header data-tone="day" className="day bg-bg pb-[9vh] pt-[24vh]">
      <div className="page-light" aria-hidden />
      <div className="shell">
        <Title as="h1" className="t-hero max-w-[17ch]">
          {title}
        </Title>
        {sub && <p className="lead rv mt-8 max-w-[56ch]">{sub}</p>}
        {children}
      </div>
    </header>
  );
}
