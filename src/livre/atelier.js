// File d'attente de l'atelier de sculpture. preparer() rend la main quand toutes
// les géométries d'un plan (ou d'un asset) sont prêtes ; la page n'a plus qu'à
// assembler la scène, sans à-coup.
//
// Un même plateau n'est jamais préparé par deux fils à la fois : ils sculpteraient
// deux fois les mêmes personnages.

import { deballer } from "../moteur/memoire.js";
import Ouvrier from "../moteur/atelier.worker.js?worker&inline";

const EFFECTIF = Math.max(1, Math.min(3, (navigator.hardwareConcurrency ?? 4) - 1));
const file = [];
const faits = new Map(); // clé → promesse
let equipe = null;
let compteur = 0;

const clePlan = (plan) => `plan|${plan.id}`;
const cleAsset = (id, options) => `asset|${id}|${JSON.stringify(options ?? {})}`;

function embaucher() {
  equipe = [];
  try {
    for (let i = 0; i < EFFECTIF; i++) {
      const o = { fil: new Ouvrier(), tache: null, connait: new Set() };
      o.fil.onmessage = ({ data }) => terminer(o, data);
      o.fil.onerror = (e) => terminer(o, { erreur: e.message ?? "atelier indisponible" });
      equipe.push(o);
    }
  } catch {
    equipe = []; // pas de fil séparé : la page sculptera elle-même
  }
}

function terminer(o, { pieces, erreur }) {
  const tache = o.tache;
  o.tache = null;
  if (erreur) console.warn("Atelier :", tache?.cle, erreur);
  for (const [cle, colis] of pieces ?? []) deballer(cle, colis);
  tache?.fini();
  distribuer();
}

function distribuer() {
  if (!equipe) embaucher();
  if (!equipe.length) {
    for (const t of file.splice(0)) t.fini();
    return;
  }
  file.sort((a, b) => a.rang() - b.rang());
  for (const o of equipe) {
    if (o.tache || !file.length) continue;
    const occupes = new Set(equipe.map((x) => x.tache?.lieu).filter(Boolean));
    // D'abord un lieu que ce fil connaît déjà, sinon un lieu que personne ne prépare
    let i = file.findIndex(
      (t) => !occupes.has(t.lieu) && (o.connait.has(t.lieu) || !equipe.some((x) => x.connait.has(t.lieu))),
    );
    if (i < 0)
      i = file.findIndex((t) => !occupes.has(t.lieu) && equipe.every((x) => x === o || !x.connait.has(t.lieu)));
    if (i < 0) continue;
    const [t] = file.splice(i, 1);
    o.tache = t;
    o.connait.add(t.lieu);
    o.fil.postMessage(t.message);
  }
}

function demander(cle, lieu, message, rang) {
  let p = faits.get(cle);
  if (!p) {
    p = new Promise((fini) => file.push({ cle, lieu, message: { numero: ++compteur, ...message }, rang, fini }));
    faits.set(cle, p);
    queueMicrotask(distribuer);
  }
  return p;
}

/** rang() : plus petit = plus urgent ; recalculé à chaque distribution. */
export const preparerPlan = (plan, rang = () => 0) => demander(clePlan(plan), plan.plateau, { plan }, rang);
export const preparerAsset = (id, options, rang = () => 0) =>
  demander(cleAsset(id, options), `asset:${id}`, { id, options }, rang);
