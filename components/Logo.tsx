import Image from "next/image";

/** Cerveau et couleurs du logo officiel, composés à l’horizontale. */
export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image src="/brand/brain.webp" alt="" width={362} height={262} priority className="h-9 w-auto md:h-10" />
      <span className="font-logo text-lg font-bold leading-none tracking-tight md:text-xl">
        <span className="text-cool">Pro</span> <span className="text-warm">Genius Ai</span>
      </span>
    </span>
  );
}
