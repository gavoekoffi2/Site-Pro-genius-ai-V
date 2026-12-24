/**
 * Villes utilisées par le globe : visualisation conceptuelle de pôles
 * d'innovation. Elles ne représentent NI des bureaux, NI des clients de
 * Pro Genius AI (voir la mention affichée sous le globe).
 */
export const HUBS: [lat: number, lon: number][] = [
  [6.13, 1.22], // Lomé
  [5.36, -4.01], // Abidjan
  [6.52, 3.38], // Lagos
  [5.6, -0.19], // Accra
  [14.72, -17.47], // Dakar
  [-1.29, 36.82], // Nairobi
  [-1.94, 30.06], // Kigali
  [30.04, 31.24], // Le Caire
  [33.57, -7.59], // Casablanca
  [-26.2, 28.05], // Johannesburg
  [9.03, 38.74], // Addis-Abeba
  [12.65, -8], // Bamako
];

/** Arcs [indice du pôle, lat, lon] vers le reste du monde. */
export const LINKS: [hub: number, lat: number, lon: number][] = [
  [1, 48.85, 2.35], // Paris
  [2, 51.5, -0.12], // Londres
  [4, 40.71, -74], // New York
  [10, 25.2, 55.27], // Dubaï
  [5, 1.35, 103.82], // Singapour
  [0, -23.55, -46.63], // São Paulo
  [7, 35.68, 139.69], // Tokyo
  [8, 52.52, 13.4], // Berlin
  [9, 25.2, 55.27],
  [6, 48.85, 2.35],
];

export function toVec(lat: number, lon: number, r = 1): [number, number, number] {
  const p = (lat * Math.PI) / 180;
  const l = (lon * Math.PI) / 180;
  return [Math.cos(p) * Math.sin(l) * r, Math.sin(p) * r, Math.cos(p) * Math.cos(l) * r];
}
