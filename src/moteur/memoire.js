// Mémoire des sculptures. Une géométrie coûteuse n'est calculée qu'une fois ;
// elle peut l'être par l'atelier (atelier.worker.js) puis remise à la page.
//
//   const geo = memoriser("lit", { taille: 2 }, () => sculpter());
//
// Ne jamais modifier une géométrie après coup : faire les retouches dans la
// fonction, sinon le résultat dépend de l'ordre des appels.

import { BufferAttribute, BufferGeometry } from "three";

const cache = new Map();
let journal = null;

export function memoriser(nom, parametres, fabriquer) {
  const cle = `${nom}|${JSON.stringify(parametres)}`;
  let geo = cache.get(cle);
  if (!geo) {
    geo = fabriquer();
    cache.set(cle, geo);
    journal?.push([cle, geo]);
  }
  return geo;
}

/** Exécute fn et renvoie les géométries créées pendant ce temps. */
export function relever(fn) {
  const precedent = journal;
  const liste = (journal = []);
  try {
    fn();
  } finally {
    journal = precedent;
  }
  return liste;
}

/** Géométrie → copie transférable entre deux fils (l'original reste utilisable). */
export function emballer(geo) {
  const attributs = {};
  const tampons = [];
  const copier = (tableau) => {
    const c = tableau.slice();
    tampons.push(c.buffer);
    return c;
  };
  for (const [nom, a] of Object.entries(geo.attributes)) attributs[nom] = [copier(a.array), a.itemSize, a.normalized];
  return { colis: { attributs, index: geo.index ? copier(geo.index.array) : null }, tampons };
}

export function deballer(cle, { attributs, index }) {
  if (cache.has(cle)) return;
  const geo = new BufferGeometry();
  for (const [nom, [tableau, taille, normalise]] of Object.entries(attributs))
    geo.setAttribute(nom, new BufferAttribute(tableau, taille, normalise));
  if (index) geo.setIndex(new BufferAttribute(index, 1));
  geo.computeBoundingSphere();
  cache.set(cle, geo);
}
