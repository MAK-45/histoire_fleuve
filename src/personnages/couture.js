/**
 * Couture : des vêtements taillés sur mesure dans le collant et la jupe d'atelier de la morphologie.
 * Ils épousent donc tout le monde, de l'enfant au géant, et s'écrivent en quelques lignes au lieu d'un modèle.
 * Une pièce cousue a le même format qu'une pièce de la garde-robe (voir paquet.js) : elle se porte et se peint pareil.
 *
 * Tout se mesure sur le corps d'atelier, en mètres : taille à 0,13, entrejambe vers 0, genou à −0,37, cheville à −0,75,
 * épaule à (0,17 ; 0,53), coude à (0,31 ; 0,35), base du cou vers 0,56.
 */
import { lisse } from '../moteur/geo.js';
import { normales } from '../moteur/surface.js';

/** Positive sur le buste, et sur le bras jusqu'à `d` mètres de l'épaule. */
const manche = (d) => (x, y) => Math.max(d - ((Math.abs(x) - 0.168) * 0.636 - (y - 0.525) * 0.772), 0.185 + 0.25 * Math.max(0, 0.3 - y) - Math.abs(x));
/** Positive au-dessous d'une encolure ronde de rayon r, ouverte devant jusqu'à la hauteur `bas`. */
const encolure = (r, bas) => (x, y, z) => Math.min(0.61 - y, Math.max(bas - y, Math.hypot(x, (z - 0.012) * 0.95) - r));
/** Une main dépasse toujours de sa manche : sans cela, le pouce, tout près de la hanche, passerait pour caché par le tissu. */
const MAIN = /^(hand|thumb|index|middle|ring|pinky)_/;
/** Positive à l'écart des mains, qui descendent à la hauteur des hanches. */
const horsMains = (x) => 0.33 - Math.abs(x);

/**
 * Patrons : faces (collant ou jupe), garder(x, y, z) positif là où il y a du tissu, ampleur en mètres,
 * former(q, p, piece) : ce qui se fait une fois la pièce sur le corps (évaser, plisser).
 */
const PATRONS = {
  hauts: {
    /** Fourreau sans manches, du décolleté à mi-cuisse : le linge des dormeuses et des enfants. */
    tunique: { faces: 'collant', finesse: 2, ampleur: 0.004, garder: [manche(0.035), encolure(0.1, 0.49), (x, y) => y + 0.27], entier: true },
    /** Corsage ajusté à manches longues et col montant. */
    corsage: { faces: 'collant', finesse: 2, ampleur: 0.004, garder: [(x, y) => 0.578 - y, manche(0.435), (x, y) => (Math.abs(x) > 0.22 ? 1 : y - 0.105)] },
    /** Chemise de nuit large, à manches longues, fendue au col. */
    chemiseNuit: { faces: 'collant', finesse: 2, ampleur: 0.016, garder: [encolure(0.074, 0.5), manche(0.43), (x, y) => y + 0.3], entier: true, former: froncer },
  },
  bas: {
    /** Caleçon de la taille à mi-cuisse : le linge des dormeurs. */
    calecon: { faces: 'collant', finesse: 2, ampleur: 0.003, garder: [(x, y) => 0.135 - y, (x, y) => y + 0.165, horsMains] },
    /** Jupe longue jusqu'à la cheville. */
    jupeLongue: { faces: 'jupe', finesse: 3, ampleur: 0.004, garder: [(x, y) => y + 0.725], former: plisser },
  },
};

/** Coupe les faces du corps là où un des patrons devient négatif. Un sommet mélange au plus trois sommets du corps. */
function tailler(corps, faces, garder, finesse) {
  const p = corps.sommets;
  const sommets = new Map();
  const ref = [];
  const poids = [];
  const lieux = [];
  const point = (l) => {
    const m = new Map();
    for (const [v, w] of l) m.set(v, (m.get(v) || 0) + w);
    let r = [...m].filter(([, w]) => w > 1e-5).sort((a, b) => b[1] - a[1]);
    r = r.slice(0, 3).sort((a, b) => a[0] - b[0]);
    const s = r.reduce((a, [, w]) => a + w, 0);
    for (const x of r) x[1] /= s;
    return r;
  };
  const lire = (r) => [0, 1, 2].map((c) => r.reduce((a, [v, w]) => a + p[v * 3 + c] * w, 0));
  const numero = (r) => {
    const cle = r.map(([v, w]) => `${v}:${w.toFixed(4)}`).join('|');
    if (!sommets.has(cle)) {
      sommets.set(cle, ref.length / 3);
      for (let k = 0; k < 3; k++) {
        ref.push(r[k]?.[0] ?? r[0][0]);
        poids.push(r[k]?.[1] ?? 0);
      }
      lieux.push(...lire(r));
    }
    return sommets.get(cle);
  };
  const index = [];
  const decouper = (triangle) => {
    let poly = triangle;
    for (const f of garder) {
      const h = poly.map((r) => f(...lire(r)));
      const suite = [];
      poly.forEach((r, i) => {
        const j = (i + 1) % poly.length;
        if (h[i] >= 0) suite.push(r);
        if (h[i] >= 0 !== h[j] >= 0) {
          const t = h[i] / (h[i] - h[j]);
          suite.push(point([...r.map(([v, w]) => [v, w * (1 - t)]), ...poly[j].map(([v, w]) => [v, w * t])]));
        }
      });
      poly = suite;
      if (poly.length < 3) return;
    }
    const n = poly.map(numero);
    for (let i = 2; i < n.length; i++) if (n[0] !== n[i - 1] && n[i - 1] !== n[i] && n[0] !== n[i]) index.push(n[0], n[i - 1], n[i]);
  };
  const diviser = (a, b, c) => {
    const s = (i, j) =>
      point([
        [a, 1 - (i + j) / finesse],
        [b, i / finesse],
        [c, j / finesse],
      ]);
    for (let i = 0; i < finesse; i++)
      for (let j = 0; i + j < finesse; j++) {
        decouper([s(i, j), s(i + 1, j), s(i, j + 1)]);
        if (i + j < finesse - 1) decouper([s(i + 1, j), s(i + 1, j + 1), s(i, j + 1)]);
      }
  };
  for (let i = 0; i < faces.length; i += 4) {
    diviser(faces[i], faces[i + 1], faces[i + 2]);
    if (faces[i + 3] !== faces[i]) diviser(faces[i], faces[i + 2], faces[i + 3]);
  }
  return { ref: Uint32Array.from(ref), poids: Float32Array.from(poids), lieux: Float32Array.from(lieux), index: Uint32Array.from(index) };
}

/** Bords libres d'une pièce, en lignes de sommets : là où se cousent les ourlets. */
export function bords(index) {
  const compte = new Map();
  for (let i = 0; i < index.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const [a, b] = [index[i + k], index[i + ((k + 1) % 3)]];
      const cle = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (compte.has(cle)) compte.set(cle, null);
      else compte.set(cle, [a, b]);
    }
  const suivant = new Map();
  for (const e of compte.values()) if (e) suivant.set(e[0], e[1]);
  const lignes = [];
  while (suivant.size) {
    const [depart] = suivant.keys();
    const l = [depart];
    let v = depart;
    while (suivant.has(v)) {
      const w = suivant.get(v);
      suivant.delete(v);
      l.push(w);
      v = w;
    }
    if (l.length > 8) lignes.push(l);
  }
  return lignes;
}

function coudre(corps, nom, famille, { faces, finesse, ampleur, garder, entier = false, former = null }) {
  const { ref, poids, lieux, index } = tailler(corps, corps[faces], garder, finesse);
  const n = normales(lieux, index);
  const caches = [];
  const p = corps.sommets;
  const dedans = (i, marge) => garder.every((f) => f(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]) > marge);
  const { os, poids: part } = corps.peau;
  const dansLaMain = (i) => {
    let somme = 0;
    for (let k = i * 4; k < i * 4 + 4; k++) if (MAIN.test(corps.os[os[k]]?.nom)) somme += part[k];
    return somme > 127;
  };
  // La jupe enveloppe les deux jambes sans les épouser : elle ne cache que ce qui est au-dessous de la taille.
  for (const i of new Set(corps.faces)) if (dedans(i, 0.032) && !dansLaMain(i) && (faces !== 'jupe' || p[i * 3 + 1] < 0.12)) caches.push(i);
  return {
    nom,
    famille,
    entier,
    ref,
    poids,
    ecart: n.map((x) => x * ampleur),
    echelles: [null, null, null],
    sommet: Uint32Array.from(lieux.subarray(0, lieux.length / 3), (_, i) => i),
    uv: new Float32Array((lieux.length / 3) * 2),
    tissu: 'feutre',
    caches: Uint32Array.from(caches),
    panneaux: [{ nom: 'tissu', matiere: 'coton', index }],
    ourlets: bords(index),
    former: (q, coupe) => {
      tendre(q, index);
      former?.(q, coupe);
    },
  };
}

/** Un tissu ne suit pas chaque creux : il se tend d'une bosse à l'autre. On lisse la pièce sans toucher à ses bords. */
function tendre(q, index, passes = 5) {
  const n = q.length / 3;
  const compte = new Float32Array(n);
  const libre = new Uint8Array(n).fill(1);
  for (const l of bords(index)) for (const i of l) libre[i] = 0;
  for (let i = 0; i < index.length; i++) compte[index[i]] += 2;
  for (let p = 0; p < passes; p++) {
    const s = new Float32Array(q.length);
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const [a, b, c] = [index[i + k] * 3, index[i + ((k + 1) % 3)] * 3, index[i + ((k + 2) % 3)] * 3];
        for (let e = 0; e < 3; e++) s[a + e] += q[b + e] + q[c + e];
      }
    // Le lissage rapproche la pièce du corps : on n'en garde que la part qui l'écarte ou l'aplanit.
    for (let i = 0; i < n; i++) if (libre[i]) for (let e = 0; e < 3; e++) q[i * 3 + e] += (s[i * 3 + e] / compte[i] - q[i * 3 + e]) * 0.55;
  }
}

/** Une jupe s'évase vers le bas et tombe en plis ; `ampleur` du tissu réglable par pièce portée. */
function plisser(q, { evase = 0.22, plis = 13, creux = 0.05 } = {}) {
  let [haut, bas] = [-Infinity, Infinity];
  for (let i = 1; i < q.length; i += 3) {
    haut = Math.max(haut, q[i]);
    bas = Math.min(bas, q[i]);
  }
  for (let i = 0; i < q.length; i += 3) {
    const t = (haut - q[i + 1]) / (haut - bas);
    const a = Math.atan2(q[i], q[i + 2]);
    const k = 1 + evase * t + creux * lisse(0.05, 0.7, t) * Math.sin(a * plis + Math.sin(a * 3 + t * 2) * 0.9);
    q[i] *= k;
    q[i + 2] *= k;
  }
}

/** Le tissu large d'une chemise de nuit fait de longs plis autour du buste. */
function froncer(q) {
  for (let i = 0; i < q.length; i += 3) {
    if (Math.abs(q[i]) > 0.21) continue;
    const a = Math.atan2(q[i], q[i + 2]);
    const k = 1 + 0.028 * lisse(0.5, 0.2, q[i + 1]) * Math.sin(a * 11 + q[i + 1] * 5);
    q[i] *= k;
    q[i + 2] *= k;
  }
}

/** Ajoute les pièces cousues à la garde-robe ; chacune n'est taillée qu'à la première demande. */
export function ajouterCouture(garderobe, corps) {
  for (const [famille, patrons] of Object.entries(PATRONS))
    for (const [nom, patron] of Object.entries(patrons)) {
      let piece = null;
      Object.defineProperty(garderobe[famille], nom, { enumerable: true, get: () => (piece ??= coudre(corps, nom, famille, patron)) });
    }
  return garderobe;
}
