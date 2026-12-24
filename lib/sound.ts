/**
 * Musique de la visite. Deux boucles de même tonalité (ré majeur) et de même tempo
 * jouent ensemble ; le défilement dose l'une et l'autre. Rien n'est téléchargé tant
 * que le visiteur n'a pas interagi avec la page : les navigateurs l'exigent.
 */
const DIR = "/son/";
/** Marge périodique de chaque côté des boucles : absorbe le décalage du décodeur MP3. */
const PAD = 0.25;
const LEVEL = { master: 0.75, calme: 0.42, visite: 0.82, contact: 0.5, note: 0.05 };
/** Ré majeur pentatonique : chaque projet qui passe pose une note toujours juste. */
const SCALE = [293.66, 369.99, 440, 493.88, 587.33, 440, 369.99, 329.63];

type Mix = { master: GainNode; tone: BiquadFilterNode; calme: GainNode; visite: GainNode; echo: GainNode };

let ctx: AudioContext | null = null;
let mix: Mix | null = null;
let impact: AudioBuffer | null = null;
let wanted = false;
let projects = 0;
let light = 0;

const now = () => ctx!.currentTime;
const glide = (p: AudioParam, v: number, tau: number) => p.setTargetAtTime(v, now(), tau);

async function fetchBuffer(name: string) {
  const r = await fetch(`${DIR}${name}.mp3`);
  if (!r.ok) throw new Error(name);
  return ctx!.decodeAudioData(await r.arrayBuffer());
}

async function loop(name: string, seconds: number, out: GainNode) {
  const s = ctx!.createBufferSource();
  s.buffer = await fetchBuffer(name);
  s.loop = true;
  s.loopStart = PAD;
  s.loopEnd = PAD + seconds;
  s.connect(out);
  s.start(0, PAD);
}

function build(c: AudioContext): Mix {
  const gain = (v: number, to: AudioNode) => {
    const g = c.createGain();
    g.gain.value = v;
    g.connect(to);
    return g;
  };
  const master = gain(0, c.destination);
  const tone = c.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 600;
  tone.connect(master);

  // Écho à la croche pointée de 90 bpm pour les notes des projets.
  const echo = gain(1, tone);
  const delay = c.createDelay(1);
  delay.delayTime.value = 0.5;
  const feedback = gain(0.42, delay);
  echo.connect(delay);
  delay.connect(feedback);
  delay.connect(gain(0.5, tone));

  return { master, tone, calme: gain(0, tone), visite: gain(0, tone), echo };
}

function apply() {
  if (!ctx || !mix) return;
  // La nuit est feutrée ; le contact ouvre le son en même temps que la lumière.
  glide(mix.tone.frequency, 600 * Math.pow(30, light), 0.5);
  glide(mix.calme.gain, LEVEL.calme * Math.cos((projects * Math.PI) / 2) ** 0.8, 0.6);
  glide(mix.visite.gain, LEVEL.visite * Math.sin((projects * Math.PI) / 2), 0.6);
}

/** Démarre la musique. À appeler dans un geste du visiteur. Rend `true` si le son sort. */
export async function play() {
  wanted = true;
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "playback" });
    mix = build(ctx);
    const m = mix;
    loop("calme", 80.1294, m.calme)
      .then(() => loop("visite", 64, m.visite))
      .catch(() => {});
    fetchBuffer("contact").then((b) => (impact = b), () => {});
  }
  // Refusé hors d'un vrai geste : certains navigateurs ne répondent alors jamais.
  await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 300))]);
  if (ctx.state !== "running" || !wanted) return false;
  apply();
  glide(mix!.master.gain, LEVEL.master, 0.9);
  return true;
}

export function pause() {
  wanted = false;
  if (!ctx || !mix) return;
  glide(mix.master.gain, 0, 0.12);
  window.setTimeout(() => {
    if (!wanted) ctx?.suspend();
  }, 600);
}

/** `night` 0 → 1 : lumière revenue. `inProjects` 0 → 1 : présence dans le couloir. */
export function setScene(night: number, inProjects: number) {
  if (Math.abs(night - light) < 0.01 && Math.abs(inProjects - projects) < 0.01) return;
  light = night;
  projects = inProjects;
  apply();
}

const audible = () => wanted && ctx?.state === "running" && mix;

/** Les index se touchent. */
export function touch() {
  if (!audible() || !impact) return;
  const s = ctx!.createBufferSource();
  const g = ctx!.createGain();
  g.gain.value = LEVEL.contact;
  s.buffer = impact;
  s.connect(g).connect(mix!.master);
  s.start();
}

/** Un projet arrive : une note, du côté où il passe. */
export function note(i: number, side: number) {
  if (!audible()) return;
  const c = ctx!;
  const t = now();
  const env = c.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(LEVEL.note, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  const pan = c.createStereoPanner();
  pan.pan.value = side * 0.6;
  env.connect(pan).connect(mix!.echo);
  // Timbre de lamelle : fondamentale, octave légère, partiel inharmonique bref.
  for (const [ratio, level, len] of [[1, 1, 1.6], [2, 0.28, 0.8], [5.4, 0.1, 0.12]]) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = SCALE[i % SCALE.length] * ratio;
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(env);
    o.start(t);
    o.stop(t + 1.7);
  }
}
