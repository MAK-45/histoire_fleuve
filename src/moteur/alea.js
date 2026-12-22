/**
 * Aléa déterministe : une même graine donne toujours la même suite.
 * Toute irrégularité « faite main » du projet passe par ici, jamais par Math.random(),
 * pour qu'un asset ou un personnage soit identique à chaque ouverture du livre.
 */

function hacher(texte) {
  let h = 1779033703 ^ texte.length;
  for (let i = 0; i < texte.length; i++) {
    h = Math.imul(h ^ texte.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * @param {string|number} graine
 * @returns {(() => number) & {
 *   entre: (a: number, b: number) => number,
 *   entier: (a: number, b: number) => number,
 *   choix: <T>(liste: T[]) => T,
 *   pondere: <T>(paires: [T, number][]) => T,
 *   chance: (p: number) => boolean,
 *   signe: () => 1 | -1,
 *   autour: (centre: number, ecart: number) => number,
 *   melanger: <T>(liste: T[]) => T[],
 *   sous: (nom: string) => any,
 * }}
 */
export function creerAlea(graine) {
  const cle = String(graine);
  let a = hacher(cle);
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.entre = (min, max) => min + (max - min) * r();
  r.entier = (min, max) => Math.floor(r.entre(min, max + 1));
  r.choix = (liste) => liste[Math.floor(r() * liste.length)];
  r.pondere = (paires) => {
    const total = paires.reduce((s, [, p]) => s + p, 0);
    let x = r() * total;
    for (const [valeur, p] of paires) {
      x -= p;
      if (x <= 0) return valeur;
    }
    return paires[paires.length - 1][0];
  };
  r.chance = (p) => r() < p;
  r.signe = () => (r() < 0.5 ? -1 : 1);
  // Moyenne de trois tirages : valeurs groupées autour du centre, sans extrêmes francs.
  r.autour = (centre, ecart) => centre + ((r() + r() + r()) / 1.5 - 1) * ecart;
  // Mélange reproductible. Un tri au hasard, sort(() => r() - 0.5), ne l'est pas : son ordre change d'un navigateur à l'autre,
  // et dans Chrome d'une fois à l'autre. Les tirages suivent ceux du tri de Chrome 159, dont sont nées les premières scènes.
  r.melanger = (liste) => {
    const m = [...liste];
    const avant = () => r() < 0.5;
    let i = 1;
    if (m.length > 15) {
      // Une longue liste garde son début, à l'endroit ou à l'envers, tant que les tirages vont dans le même sens.
      const inverse = avant();
      for (i = 2; i < m.length && avant() === inverse;) i++;
      if (inverse) m.unshift(...m.splice(0, i).reverse());
    }
    // Chaque suivant s'insère à une place tirée par dichotomie.
    for (; i < m.length; i++) {
      let [a, b] = [0, i];
      while (a < b) {
        const c = (a + b) >> 1;
        if (avant()) b = c;
        else a = c + 1;
      }
      m.splice(a, 0, ...m.splice(i, 1));
    }
    return m;
  };
  // Flux indépendant : relancer « cheveux » ne change pas « visage ».
  r.sous = (nom) => creerAlea(`${cle}/${nom}`);
  return r;
}

const SYLLABES = 'ba be bo da de do fa fi ga go ka ki la le li lo lu ma me mi mo na ne no pa pe ra ri ro sa se so ta te ti to va ve vi vo za zo'.split(' ');

/** Graine lisible et facile à recopier, par exemple « lomira-482 ». */
export function graineAuHasard(source = Math.random) {
  const s = () => SYLLABES[Math.floor(source() * SYLLABES.length)];
  return `${s()}${s()}${s()}-${100 + Math.floor(source() * 900)}`;
}

/** Suite étalée entre 0 et 1 : des rangs voisins donnent toujours des valeurs nettement différentes. */
export const etager = (rang) => (rang * 0.6180339887498949) % 1;
