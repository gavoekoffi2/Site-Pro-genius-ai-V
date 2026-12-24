import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section data-tone="night" className="night grid min-h-svh place-items-center bg-night px-5 py-32 text-center">
      <div className="flex flex-col items-center gap-8">
        <span className="meet !w-40 scale-150" aria-hidden>
          <i />
          <i />
        </span>
        <h1 className="display t-hero max-w-[16ch]">Le contact n’a pas eu lieu.</h1>
        <p className="lead max-w-[40ch]">Cette page n’existe pas ou a changé d’adresse.</p>
        <Button href="/">Retour à l’accueil</Button>
      </div>
    </section>
  );
}
