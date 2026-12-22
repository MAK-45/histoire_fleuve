// Petites fonctions partagées par le moteur, les assets et les plateaux.

export const TAU = Math.PI * 2;
export const rad = (degres) => (degres * Math.PI) / 180;
export const borne = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export const mel = (a, b, t) => a + (b - a) * t;
export const mel3 = (a, b, t) => [mel(a[0], b[0], t), mel(a[1], b[1], t), mel(a[2], b[2], t)];

/** Transition douce de 0 à 1 quand x passe de a à b (a peut être > b). */
export function lisse(a, b, x) {
  const t = borne((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** Va-et-vient sans à-coup : 0 → 1 → 0 sur la durée donnée. */
export const vague = (t, duree) => 0.5 - 0.5 * Math.cos((TAU * t) / duree);

/** Impulsion : monte entre a et b, redescend entre c et d. */
export const bosse = (a, b, c, d, x) => lisse(a, b, x) * (1 - lisse(c, d, x));

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
export function alea(graine = 1) {
  let s = graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hachage = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/** Bruit lisse à une dimension, entre -1 et 1. */
export function bruit(x, graine = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return mel(hachage(i + graine * 57), hachage(i + 1 + graine * 57), u) * 2 - 1;
}

/** Battement de cœur « poum-poum » : pics entre 0 et 1, pour un rythme en battements par minute. */
export function battement(t, parMinute = 80) {
  const p = (t * parMinute) / 60;
  const f = p - Math.floor(p);
  return Math.exp(-((f - 0.08) ** 2) / 0.0022) + 0.6 * Math.exp(-((f - 0.3) ** 2) / 0.003);
}

/** Texte sans accents ni majuscules, pour les recherches. */
export const simplifier = (texte) =>
  String(texte).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/[’']/g, " ");
