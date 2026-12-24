import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";
import { getDictionary } from "@/lib/i18n";

const { contact } = getDictionary();

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez Pro Genius AI : entreprises, startups, investisseurs, gouvernements, créateurs et partenaires. Parlons de ce que l’IA peut faire pour vous.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero title={contact.title} sub={contact.sub} />
      <section data-tone="day" className="day bg-bg pb-[18vh]">
        <div className="shell grid gap-16 border-line lg:grid-cols-[1.5fr_1fr] lg:gap-24">
          <ContactForm />
          <div className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <h2 className="display t-lg">{contact.direct.title}</h2>
            <a href={`mailto:${contact.direct.email}`} className="t-md mt-6 inline-block font-semibold text-cool">
              <span className="ulink">{contact.direct.email}</span>
            </a>
            <p className="lead mt-4 max-w-[30ch]">{contact.direct.location}</p>
          </div>
        </div>
      </section>
    </>
  );
}
