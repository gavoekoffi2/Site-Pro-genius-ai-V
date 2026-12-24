import type { FilmCut } from "./film";

/** Le film des mains, monté pour l'horizontale et pour la verticale. */
export const FILM: { landscape: FilmCut; portrait: FilmCut } = {
  landscape: { dir: "/film/landscape", count: 160, contact: 79, width: 1600, height: 908, cx: 0.49, cy: 0.345 },
  portrait: { dir: "/film/portrait", count: 120, contact: 59, width: 810, height: 1428, cx: 0.484, cy: 0.498 },
};

/** Connexion lente ou économie de données : une image sur deux. */
export function filmStep() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return c?.saveData || /2g|3g/.test(c?.effectiveType ?? "") ? 2 : 1;
}
