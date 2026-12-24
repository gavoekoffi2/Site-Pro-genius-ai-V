import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Button from "@/components/ui/Button";
import Title from "@/components/ui/Title";
import Rows from "@/components/Rows";
import ShapeStage from "@/components/ShapeStage";
import FinalCTA from "@/components/home/FinalCTA";
import { services } from "@/lib/data";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  return { title: service.name, description: `${service.short} ${service.description}` };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = services.findIndex((s) => s.slug === slug);
  if (index < 0) notFound();
  const service = services[index];
  const next = services[(index + 1) % services.length];

  return (
    <>
      <header data-tone="day" className="day overflow-hidden bg-bg">
        <div className="page-light" aria-hidden />
        <div className="shell grid min-h-svh items-center gap-6 pb-14 pt-28 lg:grid-cols-[1.1fr_1fr]">
          <div className="lg:order-1">
            <Title as="h1" className="t-hero">
              {service.name}
            </Title>
            <p className="display t-lg rv mt-6 max-w-[24ch] text-cool">{service.short}</p>
            <p className="lead rv mt-6 max-w-[54ch]">{service.description}</p>
            <div className="rv mt-9">
              <Button href="/contact">Discuter de votre projet</Button>
            </div>
          </div>
          <div className="relative -order-1 h-[42svh] lg:order-2 lg:h-[84svh]">
            <ShapeStage shape={index + 1} />
          </div>
        </div>
      </header>

      <section data-tone="day" className="day bg-bg py-[12vh]">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <Title className="t-xl max-w-[10ch] self-start lg:sticky lg:top-[18vh]">Ce que nous livrons</Title>
          <Rows items={service.deliverables} />
        </div>
      </section>

      <nav data-tone="day" aria-label="Service suivant" className="day bg-bg pb-[16vh]">
        <div className="shell">
          <Link href={`/services/${next.slug}`} className="group flex items-end justify-between gap-6 border-t border-line pt-8">
            <span>
              <span className="text-muted">Service suivant</span>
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
