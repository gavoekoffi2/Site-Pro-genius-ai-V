"use client";

/**
 * Lecteur de film piloté au défilement.
 *
 * Le film (deux plans raccordés) est livré en images WebP numérotées. On
 * télécharge d'abord une image sur huit, puis on affine : le film est donc
 * parcourable très tôt et gagne en fluidité ensuite. Seules les images proches
 * de la position courante sont décodées (une image 1600×900 pèse 5,7 Mo une
 * fois décodée : garder les ~200 en mémoire ferait tomber un téléphone).
 */
export type FilmCut = {
  dir: string;
  count: number;
  /** Première image où les deux index se touchent. */
  contact: number;
  width: number;
  height: number;
  /** Position du point de contact dans l'image, 0 → 1. */
  cx: number;
  cy: number;
};

const WINDOW = 10;

export class Film {
  private blobs: (Blob | undefined)[];
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private abort = new AbortController();
  private at = 0;
  private drawn = "";
  private last: ImageBitmap | null = null;

  constructor(
    readonly cut: FilmCut,
    private canvas: HTMLCanvasElement,
    private onProgress?: (ratio: number) => void
  ) {
    this.blobs = new Array(cut.count);
  }

  /** `from`/`to` : portion réellement utilisée ; `step` : une image sur n. */
  async load({ from = 0, to = this.cut.count - 1, step = 1 } = {}) {
    const wave = (s: number) => {
      const out: number[] = [];
      for (let i = from; i <= to; i += s) out.push(i);
      if (out[out.length - 1] !== to) out.push(to);
      return out;
    };
    const seen = new Set<number>();
    const first = wave(8 * step);
    let done = 0;
    const get = async (i: number, counts: boolean) => {
      if (seen.has(i)) return;
      seen.add(i);
      try {
        const r = await fetch(`${this.cut.dir}/${String(i).padStart(3, "0")}.webp`, {
          signal: this.abort.signal,
        });
        if (r.ok) this.blobs[i] = await r.blob();
        this.want();
      } catch {
        /* image manquante : la plus proche la remplace */
      }
      if (counts) this.onProgress?.(++done / first.length);
    };
    const run = async (list: number[], counts = false) => {
      const queue = [...list];
      await Promise.all(
        Array.from({ length: 6 }, async () => {
          while (queue.length && !this.abort.signal.aborted) await get(queue.shift()!, counts);
        })
      );
    };
    await run(first, true);
    for (const s of [4, 2, 1]) if (!this.abort.signal.aborted) await run(wave(s * step));
  }

  seek(frame: number) {
    this.at = Math.min(this.cut.count - 1, Math.max(0, frame));
    this.want();
    this.draw();
  }

  /** Décode les images voisines, libère les autres. */
  private want() {
    const c = Math.round(this.at);
    for (const [i, b] of this.bitmaps)
      if (Math.abs(i - c) > WINDOW * 2 && b !== this.last) {
        b.close();
        this.bitmaps.delete(i);
      }
    const near = this.nearest(c, (i) => !!this.blobs[i]);
    if (near >= 0) this.decode(near);
    for (let d = 1; d <= WINDOW; d++) for (const i of [c + d, c - d]) this.decode(i);
  }

  private decode(i: number) {
    const blob = this.blobs[i];
    if (!blob || this.bitmaps.has(i) || this.decoding.has(i) || this.decoding.size > 5) return;
    this.decoding.add(i);
    createImageBitmap(blob)
      .then((b) => {
        if (this.abort.signal.aborted) return b.close();
        this.bitmaps.set(i, b);
        this.draw();
      })
      .catch(() => {})
      .finally(() => this.decoding.delete(i));
  }

  private nearest(c: number, has: (i: number) => boolean) {
    for (let d = 0; d < this.cut.count; d++) {
      if (c - d >= 0 && has(c - d)) return c - d;
      if (c + d < this.cut.count && has(c + d)) return c + d;
    }
    return -1;
  }

  private draw() {
    const i = this.nearest(Math.round(this.at), (k) => this.bitmaps.has(k));
    if (i < 0) return;
    const { canvas } = this;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    const bmp = this.bitmaps.get(i)!;
    // Inutile de dépasser la définition de la source.
    const k = Math.min(dpr, Math.max(1, Math.max(bmp.width / cssW, bmp.height / cssH)));
    const w = Math.round(cssW * k);
    const h = Math.round(cssH * k);
    const key = `${i}:${w}x${h}`;
    if (key === this.drawn || !w || !h) return;
    this.drawn = key;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d", { alpha: false })!;
    ctx.imageSmoothingQuality = "high";
    const { cx, cy } = this.cut;
    const s = Math.max(w / bmp.width, h / bmp.height);
    const dw = bmp.width * s;
    const dh = bmp.height * s;
    // « cover » cadré sur le point de contact : il reste toujours visible.
    const x = Math.min(0, Math.max(w - dw, w / 2 - dw * cx));
    const y = Math.min(0, Math.max(h - dh, h * Math.max(cy, 0.36) - dh * cy));
    ctx.drawImage(bmp, x, y, dw, dh);
    this.last = bmp;
  }

  destroy() {
    this.abort.abort();
    this.bitmaps.forEach((b) => b.close());
    this.bitmaps.clear();
    this.blobs = [];
  }
}
