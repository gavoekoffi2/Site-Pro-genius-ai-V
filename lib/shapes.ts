/**
 * Formes du nuage de particules : le cerveau du logo, puis une forme par
 * service (même ordre que `services` dans lib/data.ts). Chaque générateur
 * remplit `n` points dans un volume d'environ [-1.2, 1.2].
 */
type V3 = [number, number, number];
const TAU = Math.PI * 2;

/** Générateur pseudo-aléatoire à graine : mêmes formes à chaque visite. */
function rng(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function fill(n: number, seed: number, f: (r: () => number, i: number) => V3) {
  const out = new Float32Array(n * 3);
  const r = rng(seed);
  for (let i = 0; i < n; i++) out.set(f(r, i), i * 3);
  return out;
}

/** Inclinaison isométrique douce, commune aux formes plates. */
function tilt([x, y, z]: V3, ax: number, ay: number): V3 {
  const y1 = y * Math.cos(ax) - z * Math.sin(ax);
  const z1 = y * Math.sin(ax) + z * Math.cos(ax);
  return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, -x * Math.sin(ay) + z1 * Math.cos(ay)];
}

/** Point sur le contour d'un rectangle arrondi (rapport w × h). */
function roundRect(t: number, w: number, h: number, r: number): [number, number] {
  const sx = w - 2 * r;
  const sy = h - 2 * r;
  const arc = (Math.PI / 2) * r;
  const total = 2 * (sx + sy) + 4 * arc;
  let d = t * total;
  const corners: [number, number, number][] = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, 1],
    [-w / 2 + r, -h / 2 + r, 2],
    [w / 2 - r, -h / 2 + r, 3],
  ];
  const edges: [number, number, number, number, number][] = [
    [w / 2 - r, h / 2, -1, 0, sx],
    [-w / 2, h / 2 - r, 0, -1, sy],
    [-w / 2 + r, -h / 2, 1, 0, sx],
    [w / 2, -h / 2 + r, 0, 1, sy],
  ];
  for (let k = 0; k < 4; k++) {
    if (d < arc) {
      const a = (d / arc) * (Math.PI / 2) + corners[k][2] * (Math.PI / 2);
      return [corners[k][0] + Math.cos(a) * r, corners[k][1] + Math.sin(a) * r];
    }
    d -= arc;
    const [x, y, dx, dy, len] = edges[k];
    if (d < len) return [x + dx * d, y + dy * d];
    d -= len;
  }
  return [w / 2, 0];
}

const onSphere = (r: () => number, rad: number): V3 => {
  const u = r() * 2 - 1;
  const a = r() * TAU;
  const s = Math.sqrt(1 - u * u);
  return [Math.cos(a) * s * rad, u * rad, Math.sin(a) * s * rad];
};

/* 1 — SaaS : des couches de logiciel empilées */
const layers = (n: number) =>
  fill(n, 11, (r) => {
    const k = Math.floor(r() * 4);
    const edge = r() < 0.42;
    let x: number, z: number;
    if (edge) [x, z] = roundRect(r(), 1.7, 1.7, 0.28);
    else {
      // trame régulière : l'intérieur de chaque plaque
      x = (Math.round((r() - 0.5) * 22) / 22) * 1.5;
      z = (Math.round((r() - 0.5) * 22) / 22) * 1.5;
    }
    return tilt([x, (k - 1.5) * 0.46, z], 0.55, Math.PI / 4);
  });

/* 2 — Agents : un noyau et ses agents en orbite */
const agents = (n: number) =>
  fill(n, 23, (r) => {
    const u = r();
    if (u < 0.36) return onSphere(r, 0.42);
    const k = Math.floor(r() * 3);
    const rad = 0.72 + k * 0.23;
    const orbit = (a: number): V3 => tilt([Math.cos(a) * rad, 0, Math.sin(a) * rad], 0.5 + k * 0.75, k * 1.15);
    if (u < 0.68) return orbit(r() * TAU);
    const c = orbit(Math.floor(r() * 2) * Math.PI + k * 1.3 + 0.5);
    const s = onSphere(r, 0.105);
    return [c[0] + s[0], c[1] + s[1], c[2] + s[2]];
  });

/* 3 — Automatisations : une boucle sans fin */
const loop = (n: number) =>
  fill(n, 37, (r) => {
    const t = r() * TAU;
    const d = 1 + Math.sin(t) ** 2;
    const x = (1.25 * Math.cos(t)) / d;
    const y = (1.25 * Math.sin(t) * Math.cos(t)) / d;
    const a = r() * TAU;
    const tube = 0.13;
    return tilt(
      [x + Math.cos(a) * tube * Math.cos(t), y * 1.25 + Math.cos(a) * tube, Math.sin(a) * tube + Math.sin(t) * 0.28],
      0.15,
      0.3
    );
  });

/* 4 — Plateformes : un réseau de nœuds reliés */
const lattice = (n: number) =>
  fill(n, 41, (r) => {
    const g = () => Math.floor(r() * 3) - 1;
    const c: V3 = [g() * 0.66, g() * 0.66, g() * 0.66];
    if (r() < 0.45) {
      const s = onSphere(r, 0.1);
      return tilt([c[0] + s[0], c[1] + s[1], c[2] + s[2]], 0.45, 0.62);
    }
    const ax = Math.floor(r() * 3);
    c[ax] = (r() - 0.5) * 1.32;
    return tilt(c, 0.45, 0.62);
  });

/* 5 — Applications : un téléphone et son interface */
const phone = (n: number) =>
  fill(n, 53, (r) => {
    const u = r();
    let x: number, y: number;
    let z = 0.05;
    if (u < 0.4) {
      [x, y] = roundRect(r(), 1.02, 2.1, 0.2);
      z = (r() - 0.5) * 0.14;
    } else if (u < 0.47) {
      x = (r() - 0.5) * 0.26;
      y = 0.94 + (r() - 0.5) * 0.04;
    } else if (u < 0.68) {
      x = (Math.round((r() - 0.5) * 20) / 20) * 0.78;
      y = 0.45 + (Math.round((r() - 0.5) * 16) / 16) * 0.62;
    } else if (u < 0.88) {
      const k = Math.floor(r() * 3);
      x = -0.39 + r() * [0.78, 0.6, 0.7][k];
      y = -0.08 - k * 0.18 + (r() - 0.5) * 0.05;
    } else {
      const [bx, by] = roundRect(r(), 0.78, 0.2, 0.1);
      x = bx;
      y = by - 0.78;
    }
    return tilt([x, y, z], -0.12, -0.5);
  });

/* 6 — Voix : une onde qui se propage */
const voice = (n: number) =>
  fill(n, 67, (r) => {
    const k = Math.floor(r() * 41);
    const x = (k / 40 - 0.5) * 2.5;
    const env = Math.exp(-x * x * 1.3);
    const amp = 0.06 + env * (0.45 + 0.5 * Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.6)));
    const a = r() * TAU;
    return tilt([x + (r() - 0.5) * 0.012, Math.sin(a) * amp, Math.cos(a) * amp * 0.42], 0.1, 0.42);
  });

/* 7 — Formations : un livre ouvert */
const book = (n: number) =>
  fill(n, 71, (r) => {
    const side = r() < 0.5 ? -1 : 1;
    const page = Math.floor(r() * 4);
    let u = r();
    let v = r() * 2 - 1;
    if (r() < 0.42) {
      if (r() < 0.5) v = Math.sign(v);
      else u = r() < 0.7 ? 1 : 0.02;
    } else v = Math.round(v * 9) / 10;
    const lift = Math.sin(u * Math.PI * 0.85) * (0.3 + page * 0.05) + page * 0.05 * u;
    return tilt([side * u * 1.2, lift - 0.25, v * 0.78], 0.72, 0.28);
  });

/* 8 — Conseil : une boussole */
const compass = (n: number) =>
  fill(n, 83, (r) => {
    const u = r();
    if (u < 0.4) {
      const a = r() * TAU;
      const rad = 1.02 + (r() < 0.5 ? 0 : 0.09);
      return tilt([Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 0.12], -0.35, 0.45);
    }
    if (u < 0.56) {
      const k = Math.floor(r() * 24);
      const a = (k / 24) * TAU;
      const rad = 0.98 - r() * (k % 6 === 0 ? 0.2 : 0.09);
      return tilt([Math.cos(a) * rad, Math.sin(a) * rad, 0], -0.35, 0.45);
    }
    // Aiguille : deux triangles opposés
    const s = r() < 0.5 ? 1 : -1;
    const t = 1 - Math.sqrt(r());
    const w = (r() - 0.5) * 0.3 * (1 - t);
    const a = 0.9;
    const x = s * t * 0.8;
    return tilt(
      [x * Math.cos(a) - w * Math.sin(a), x * Math.sin(a) + w * Math.cos(a), 0.06 * (1 - t) * (r() < 0.5 ? 1 : -1)],
      -0.35,
      0.45
    );
  });

export const serviceShapes = [layers, agents, loop, lattice, phone, voice, book, compass];

/** Décode public/geo/brain.bin : x, y (uint16), r, g, b, estCerveau (uint8). */
export function decodeBrain(buf: ArrayBuffer, n: number) {
  const dv = new DataView(buf);
  const total = buf.byteLength / 8;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const r = rng(97);
  for (let i = 0; i < n; i++) {
    const o = (i % total) * 8;
    const px = dv.getUint16(o, true) - 372;
    const py = dv.getUint16(o + 2, true) - 223;
    const inBrain = dv.getUint8(o + 7) === 1;
    const x = (px / 372) * 1.5;
    const y = (-py / 372) * 1.5;
    let z = 0;
    if (inBrain) {
      // Volume : demi-ellipsoïde, avant et arrière
      const e = Math.min(1, (px / 172) ** 2 + (py / 128) ** 2);
      z = Math.sqrt(1 - e) * 0.42 * (r() < 0.62 ? 1 : -1);
    } else z = (r() - 0.5) * 0.05;
    pos.set([x, y, z], i * 3);
    col.set([dv.getUint8(o + 4) / 255, dv.getUint8(o + 5) / 255, dv.getUint8(o + 6) / 255], i * 3);
  }
  return { pos, col };
}
