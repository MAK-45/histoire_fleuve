// Accès aux données du livre : sommaire, pages, textes, signet du lecteur.

import sommaire from "../pages.json";
import usages from "../index-cases.json";
import { lireTextes } from "./textes.js";

const fichiers = import.meta.glob("../pages/p*.json", { import: "default" });

export const titre = sommaire.titre;
export const auteur = sommaire.auteur;
export const couverture = sommaire.couverture;
export const pages = sommaire.chapitres.flatMap((c) =>
  c.pages.map((id) => ({ id, numero: Number(id.slice(1)), chapitre: c.titre })),
);

export const pageDe = (idCase) => idCase.split("-")[0];
export const rangPage = (id) => pages.findIndex((p) => p.id === id);

const lues = new Map();
/** { id, numero, chapitre, rang, bandes, plans, parId, textes } ; textes vaut null si le livre n'est pas sur l'appareil. */
export function lirePage(id) {
  if (!lues.has(id))
    lues.set(
      id,
      Promise.all([fichiers[`../pages/${id}.json`](), lireTextes(id)]).then(([page, textes]) => {
        const rang = rangPage(id);
        return { ...pages[rang], ...page, rang, textes, parId: new Map(page.plans.map((p) => [p.id, p])) };
      }),
    );
  return lues.get(id);
}

/** Ce qu'il faut écrire sous une case : le texte du livre, ou à défaut sa description. */
export function legende(page, plan) {
  const passage = page.textes?.get(plan.id);
  return passage ? { ...passage, duLivre: true } : { recit: [plan.alt], bulles: [], duLivre: false };
}

/** Assets visibles dans une case. */
export const assetsDe = (idCase) =>
  Object.entries(usages)
    .filter(([, cases]) => cases.includes(idCase))
    .map(([id]) => id);
export const casesDe = (idAsset) => usages[idAsset] ?? [];

// Le signet reste dans le navigateur du lecteur ; il peut être indisponible.
const CLE = "histoire-fleuve:signet";
export const signet = {
  lire() {
    try {
      const id = localStorage.getItem(CLE);
      return id && rangPage(pageDe(id)) >= 0 ? id : null;
    } catch {
      return null;
    }
  },
  poser(id) {
    try {
      localStorage.setItem(CLE, id);
    } catch {
      // Navigation privée : la lecture continue sans signet
    }
  },
};
