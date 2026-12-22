/**
 * Ce qui n'est pas dans Git : le texte du livre (livre/legendes/<scene>.json) et les affiches (affiches/<scene>.json).
 * Un fichier par scène, posé à côté de la page, qui le lit au moment voulu. Mettre la page à jour ne demande donc pas
 * de les avoir tous : ceux qu'on ne renvoie pas y restent.
 */
const adresse = (chemin) => new URL(chemin, globalThis.document?.baseURI ?? import.meta.url).href;
const patienter = (ms) => new Promise((r) => setTimeout(r, ms));

/** Contenu d'un fichier privé, ou null s'il n'est pas là (clone public). Un réseau qui flanche a droit à deux autres essais. */
export async function lirePrive(chemin, { essais = 2, ...options } = {}) {
  let r;
  try {
    r = await fetch(adresse(chemin), options);
  } catch (e) {
    if (!essais) throw new Error(`${chemin} n’arrive pas : ${e.message}`, { cause: e });
    await patienter(500);
    return lirePrive(chemin, { essais: essais - 1, ...options });
  }
  return r.ok ? r.json() : null;
}
