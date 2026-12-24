"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { jobOpenings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n";

const { contact } = getDictionary();
const f = contact.form;
const label = "block font-semibold";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // Arrivée depuis une offre : /contact?poste=<slug>
  useEffect(() => {
    const job = jobOpenings.find((j) => j.slug === new URLSearchParams(window.location.search).get("poste"));
    if (!job || !form.current) return;
    (form.current.elements.namedItem("type") as HTMLSelectElement).value = "Créateur / Talent";
    (form.current.elements.namedItem("message") as HTMLTextAreaElement).value = `Candidature : ${job.title}\n\n`;
  }, []);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`[Site] ${data.get("type")} : ${data.get("name")}`);
    const body = encodeURIComponent(
      `Nom : ${data.get("name")}\nE-mail : ${data.get("email")}\nOrganisation : ${data.get("org")}\nProfil : ${data.get("type")}\n\n${data.get("message")}`
    );
    window.location.href = `mailto:${contact.direct.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <form ref={form} onSubmit={onSubmit} className="grid gap-9 sm:grid-cols-2">
      <div>
        <label htmlFor="name" className={label}>{f.name}</label>
        <input id="name" name="name" required className="field" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="email" className={label}>{f.email}</label>
        <input id="email" name="email" type="email" required className="field" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="org" className={label}>{f.org} (facultatif)</label>
        <input id="org" name="org" className="field" autoComplete="organization" />
      </div>
      <div>
        <label htmlFor="type" className={label}>{f.type}</label>
        <select id="type" name="type" className="field" defaultValue={f.types[0]}>
          {f.types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className={label}>{f.message}</label>
        <textarea id="message" name="message" required rows={6} placeholder={f.messagePlaceholder} className="field resize-y" />
      </div>
      <div className="flex flex-col items-start gap-5 sm:col-span-2">
        <button type="submit" className="btn btn-solid">
          {f.submit}
          <ArrowUpRight size={18} aria-hidden />
        </button>
        <p role="status" className="text-muted">
          {sent && (
            <>
              Votre messagerie s’ouvre avec le message prêt : il ne reste qu’à l’envoyer. Rien ne s’est ouvert ? Écrivez-nous à{" "}
              <a className="ulink text-cool" href={`mailto:${contact.direct.email}`}>{contact.direct.email}</a>.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
