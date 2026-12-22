/**
 * Morphologie : calcule le corps d'un personnage à partir de son ADN.
 * Tout le reste (squelette, vêtements, cheveux, yeux) se cale ensuite sur ces sommets.
 */
export { normales } from '../moteur/surface.js';
import { deformerEspece } from './particularites.js';

const trois = (x) => [Math.max(0, 1 - x * 2), 0, Math.max(0, x * 2 - 1)].map((v, i, l) => (i === 1 ? 1 - l[0] - l[2] : v));

/** Lit une table [x, y] croissante, en ligne droite entre deux points. */
const lireTable = (table, x) => {
  const i = table.findIndex(([a]) => a >= x);
  if (i <= 0) return (i < 0 ? table.at(-1) : table[0])[1];
  const [[a, u], [b, v]] = [table[i - 1], table[i]];
  return u + ((v - u) * (x - a)) / (b - a);
};

/** Âge en années → curseur d'âge des morphologies (0 = nourrisson, 0,1875 = enfant, 0,5 = adulte, 1 = 90 ans). */
const AGES = [
  [1, 0],
  [4, 0.1],
  [6, 0.145],
  [9, 0.205],
  [12, 0.29],
  [14, 0.37],
  [16, 0.44],
  [18, 0.49],
  [22, 0.5],
  [30, 0.53],
  [90, 1],
];
export const curseurAge = (ans) => lireTable(AGES, ans);

/** Correction de taille par âge : remet les morphologies jeunes sur les courbes de croissance (filles, garçons). */
const CROISSANCE = [
  [
    [1, 1.05],
    [4, 1.05],
    [6, 1.03],
    [9, 1.035],
    [12, 1.09],
    [14, 1.08],
    [16, 1.045],
    [18, 1.01],
    [22, 1.01],
  ],
  [
    [1, 1],
    [4, 1.01],
    [6, 0.97],
    [9, 0.965],
    [12, 0.99],
    [14, 1.015],
    [16, 1.02],
    [18, 1],
    [22, 1],
  ],
];

/** Stature 0..1 → curseur des morphologies, limité aux tailles que l'on croise vraiment. */
const curseurTaille = (t) => (t < 0.5 ? 0.2 + 0.6 * t : 0.5 + 0.44 * (t - 0.5));

/** Coefficient de chaque mot-clé des morphologies globales. */
export function facteurs({ genre = 1, age = 30, muscle = 0.5, corpulence = 0.5, taille = 0.5, proportions = 0.6, buste = 0.5, origines = {} }) {
  const a = curseurAge(age);
  const f = { male: genre, female: 1 - genre, averagefirmness: 1 };
  if (a < 0.5) {
    f.old = 0;
    f.baby = Math.max(0, 1 - a * 5.333);
    f.young = Math.max(0, (a - 0.1875) * 3.2);
    f.child = Math.max(0, Math.min(1, 5.333 * a) - f.young);
  } else {
    f.baby = f.child = 0;
    f.old = Math.max(0, a * 2 - 1);
    f.young = 1 - f.old;
  }
  [f.minweight, f.averageweight, f.maxweight] = trois(corpulence);
  [f.minmuscle, f.averagemuscle, f.maxmuscle] = trois(muscle);
  [f.minheight, f.averageheight, f.maxheight] = trois(curseurTaille(taille));
  [f.uncommonproportions, f.regularproportions, f.idealproportions] = trois(proportions);
  // Avant l'adolescence, pas de morphologie adulte.
  [f.mincup, f.averagecup, f.maxcup] = trois(age < 15 ? 0.5 : buste);
  const { europe = 1, asie = 0, afrique = 0 } = origines;
  const s = europe + asie + afrique || 1;
  f.caucasian = europe / s;
  f.asian = asie / s;
  f.african = afrique / s;
  return f;
}

/** Ajoute une déformation creuse (trait ou expression) : v < 0 vers la première cible, v > 0 vers la seconde. */
export function deformerCreux(p, creux, nom, v) {
  const bornes = creux.table[nom];
  if (!bornes) throw new Error(`Trait inconnu : ${nom}`);
  if (!v) return;
  const [debut, n] = bornes[v < 0 ? 0 : 1];
  const k = Math.abs(v);
  for (let i = debut; i < debut + n; i++) {
    const s = creux.indices[i] * 3;
    p[s] += creux.deltas[i * 3] * k;
    p[s + 1] += creux.deltas[i * 3 + 1] * k;
    p[s + 2] += creux.deltas[i * 3 + 2] * k;
  }
}

const degres = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Part d'enfance (1 à 8 ans, 0 à 17) et de grand âge (0 à 48 ans, 1 à 78) d'un visage. */
export const enfance = (age = 30) => 1 - degres(8, 17, age);
export const grandAge = (age = 30) => degres(48, 78, age);

/** Comme un illustrateur, on appuie un peu l'âge : grands yeux et petit nez d'un enfant, paupières et commissures qui tombent. */
const APPUIS = [
  [
    enfance,
    {
      'yeux.taille': 0.75,
      'yeux.enfonces': -0.3,
      'nez.longueur': -0.4,
      'nez.largeur': -0.4,
      'nez.courbe': -0.35,
      'nez.narinesLargeur': -0.3,
      'bouche.largeur': -0.75,
      'bouche.basVolume': -0.2,
      'menton.largeur': -0.3,
      'menton.hauteur': -0.3,
      'menton.os': -0.5,
      'sourcils.arcade': -0.5,
      'sourcils.hauteur': 0.35,
      'tete.rondeurs': 0.25,
      'cou.largeur': -0.45,
    },
  ],
  [
    grandAge,
    {
      'yeux.pli': 0.35,
      'yeux.poches': 0.45,
      'bouche.coins': -0.22,
      'bouche.hautVolume': -0.5,
      'bouche.basVolume': -0.35,
      'joues.creux': 0.3,
      'nez.longueur': 0.18,
      'oreilles.taille': 0.35,
    },
  ],
];

/** Sommets du corps (mètres, pose d'atelier bras à 45°). */
export function modeler(corps, adn) {
  const p = new Float32Array(corps.sommets);
  const f = facteurs(adn);
  const { mots, coef, nComp, composantes, pas } = corps.globales;
  const c = new Float32Array(nComp);
  for (let k = 0; k < mots.length; k++) {
    let x = 1;
    for (const m of mots[k]) {
      x *= f[m] ?? 0;
      if (!x) break;
    }
    if (x) for (let j = 0; j < nComp; j++) c[j] += x * coef[k * nComp + j];
  }
  for (let j = 0; j < nComp; j++) {
    const w = c[j] * pas;
    const d = composantes[j];
    if (Math.abs(w) > 1e-9) for (let i = 0; i < p.length; i++) p[i] += d[i] * w;
  }
  for (const [nom, v] of Object.entries(adn.traits || {})) deformerCreux(p, corps.traits, nom, v);
  const { genre = 1, age = 30 } = adn;
  for (const [part, traits] of APPUIS) {
    const a = part(age);
    if (a > 0) for (const [nom, v] of Object.entries(traits)) deformerCreux(p, corps.traits, nom, v * a);
  }
  const k = lireTable(CROISSANCE[0], age) * (1 - genre) + lireTable(CROISSANCE[1], age) * genre;
  if (k !== 1) for (let i = 0; i < p.length; i++) p[i] *= k;
  return adn.espece ? deformerEspece(corps, p, adn) : p;
}
