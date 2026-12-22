/**
 * Morphologie : calcule le corps d'un personnage à partir de son ADN.
 * Tout le reste (squelette, vêtements, cheveux, yeux) se cale ensuite sur ces sommets.
 */

const trois = (x) => [Math.max(0, 1 - x * 2), 0, Math.max(0, x * 2 - 1)].map((v, i, l) => (i === 1 ? 1 - l[0] - l[2] : v));

/** Lit une table [x, y] croissante, en ligne droite entre deux points. */
const lireTable = (table, x) => {
  const i = table.findIndex(([a]) => a >= x);
  if (i <= 0) return (i < 0 ? table.at(-1) : table[0])[1];
  const [[a, u], [b, v]] = [table[i - 1], table[i]];
  return u + ((v - u) * (x - a)) / (b - a);
};

/** Âge en années → curseur d'âge des morphologies (0 = nourrisson, 0,1875 = enfant, 0,5 = adulte, 1 = 90 ans). */
const AGES = [[1, 0], [4, 0.1], [6, 0.145], [9, 0.205], [12, 0.29], [14, 0.37], [16, 0.44], [18, 0.49], [22, 0.5], [30, 0.53], [90, 1]];
export const curseurAge = (ans) => lireTable(AGES, ans);

/** Correction de taille par âge : remet les morphologies jeunes sur les courbes de croissance (filles, garçons). */
const CROISSANCE = [
  [[1, 1.05], [4, 1.05], [6, 1.03], [9, 1.035], [12, 1.09], [14, 1.08], [16, 1.045], [18, 1.01], [22, 1.01]],
  [[1, 1], [4, 1.01], [6, 0.97], [9, 0.965], [12, 0.99], [14, 1.015], [16, 1.02], [18, 1], [22, 1]],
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
  const k = lireTable(CROISSANCE[0], age) * (1 - genre) + lireTable(CROISSANCE[1], age) * genre;
  if (k !== 1) for (let i = 0; i < p.length; i++) p[i] *= k;
  return p;
}

/** Normales lissées par sommet ; index : triangles (cotes = 3) ou quadrilatères (cotes = 4). */
export function normales(p, index, cotes = 3, n = new Float32Array(p.length)) {
  n.fill(0);
  for (let i = 0; i < index.length; i += cotes) {
    const a = index[i] * 3;
    const b = index[i + 1] * 3;
    const c = index[i + 2] * 3;
    const d = cotes === 4 ? index[i + 3] * 3 : c;
    // Produit des diagonales : normale moyenne du quadrilatère (ou du triangle), pondérée par son aire.
    const ux = p[c] - p[a];
    const uy = p[c + 1] - p[a + 1];
    const uz = p[c + 2] - p[a + 2];
    const vx = p[d] - p[b];
    const vy = p[d + 1] - p[b + 1];
    const vz = p[d + 2] - p[b + 2];
    const x = uy * vz - uz * vy;
    const y = uz * vx - ux * vz;
    const z = ux * vy - uy * vx;
    for (let k = 0; k < cotes; k++) {
      const q = index[i + k] * 3;
      n[q] += x;
      n[q + 1] += y;
      n[q + 2] += z;
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}
