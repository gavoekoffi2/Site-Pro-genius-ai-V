import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Le film compte plus de cent images : une semaine de cache navigateur.
  // En cas de nouveau montage, changer le nom du dossier.
  headers: async () => [
    {
      source: "/:dossier(film|geo|works|brand|son)/:fichier*",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
    },
  ],
};

export default nextConfig;
