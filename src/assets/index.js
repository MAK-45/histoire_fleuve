// Registre de la bibliothèque : identifiant stable → fabrique.
//
//   import { asset } from "../assets/index.js";
//   const lampe = asset("lampe-petrole");
//   const heros = asset("heros", { variante: "ressuscite" });
//
// Chaque fabrique renvoie un Object3D. Quand il existe, objet.animer(t) règle
// l'objet pour l'instant t en secondes : même t, même image.
// Description, mots-clés et variantes : catalog.json. Recherche en ligne de
// commande : npm run assets -- pluie

import { dromadaire } from "./creatures/dromadaire.js";
import { ombre } from "./creatures/ombre.js";
import { desert, dunes, soleil } from "./decors/desert.js";
import { CARNATIONS, foule } from "./decors/dormeurs.js";
import { nuage } from "./decors/nuage.js";
import { route } from "./decors/route.js";
import { seuilDeLumiere, sol } from "./decors/sol.js";
import { eau, facade, mouettes, reverbere, trieste, vapeur, voilier } from "./decors/trieste.js";
import { braises, flamme, fumee, pluie, poussiere, propulseur, souffle, sueur, ventDeSable } from "./effets/air.js";
import {
  cocon,
  cote,
  flecheRotation,
  halo,
  irradiation,
  lignesDeForce,
  ondeCoeur,
  pouls,
  remous,
} from "./effets/champ.js";
import { verreDepoli } from "./effets/verre.js";
import { cadre, chevet, fenetre, lampe, lit, murs, porte, tapis } from "./objets/chambre.js";
import { livreAnime } from "./objets/livre.js";
import { cimeterre, sangleGrelots, turban } from "./objets/orient.js";
import { tiges } from "./objets/tige.js";
import { voiture } from "./objets/voiture.js";
import { corpsDeVerre } from "./personnages/corps-de-verre.js";
import { personnage } from "./personnages/fabrique.js";
import { laMort } from "./personnages/la-mort.js";

const humain =
  (id, reglages) =>
  ({ variante, ...o } = {}) =>
    personnage(id, variante, { ...reglages, ...o });
// Les seconds rôles sont sculptés un peu moins finement.
const second = { finTete: 0.0034, finCorps: 0.012 };

export const FABRIQUES = {
  // Personnages
  heros: humain("heros"),
  epouse: humain("epouse", second),
  "la-mort": ({ variante } = {}) => laMort(variante),
  "dormeuse-pale": humain("dormeuse-pale", second),
  "dormeur-noir": humain("dormeur-noir", second),
  "voisin-toscan": humain("voisin-toscan", second),
  "voisine-asiatique": humain("voisine-asiatique", second),
  "dormeur-nordique": humain("dormeur-nordique", { ...second, finCorps: 0.0105 }),
  "dormeur-sans-visage": humain("dormeur-sans-visage", { ...second, finTete: 0.003 }),
  "dormeur-squelette": () => corpsDeVerre(),
  "etre-au-museau": humain("etre-au-museau", second),
  "enfant-dormeur": humain("enfant-dormeur", second),
  "dormeur-anonyme": humain("dormeur-anonyme", second),
  // Créatures
  "dromadaire-noir": dromadaire,
  "ombre-terreur": ombre,
  // Objets
  "tige-rouge": ({ positions, ...o } = {}) => tiges(positions, o),
  "lit-1890": lit,
  chevet,
  "lampe-petrole": lampe,
  "porte-bois": porte,
  "fenetre-nuit": fenetre,
  "cadre-ovale": cadre,
  tapis,
  cimeterre,
  turban,
  "sangle-grelots": sangleGrelots,
  "livre-anime": livreAnime,
  voilier,
  vapeur,
  reverbere,
  voiture,
  // Décors
  "foule-dormeurs": ({ places } = {}) =>
    foule(
      places ??
        CARNATIONS.slice(0, 6).map((carnation, i) => ({
          p: [0, (i % 3) * 0.75 - 0.75, i < 3 ? 0 : -1],
          carnation,
          phase: i * 0.06,
          echelle: i === 4 ? 0.7 : 1,
        })),
    ),
  "chambre-murs": murs,
  desert,
  dunes,
  soleil,
  sol,
  nuage,
  "trieste-1890": trieste,
  facade,
  "eau-stylisee": eau,
  mouettes,
  "route-defilante": route,
  // Effets
  cocon,
  "lignes-de-force": lignesDeForce,
  "onde-coeur": ondeCoeur,
  irradiation,
  remous,
  "fleche-rotation": flecheRotation,
  cote,
  pouls,
  halo,
  "seuil-de-lumiere": seuilDeLumiere,
  flamme,
  braises,
  fumee,
  poussiere,
  souffle,
  "vent-de-sable": ventDeSable,
  pluie,
  propulseur,
  sueur,
  "verre-depoli": verreDepoli,
};

let journal = null;

export function asset(id, options) {
  const fabrique = FABRIQUES[id];
  if (!fabrique) throw new Error(`Asset inconnu : « ${id} ». Chercher avec : npm run assets -- mot`);
  journal?.add(options?.variante ? `${id}/${options.variante}` : id);
  const objet = fabrique(options);
  objet.userData.asset = id;
  return objet;
}

/** Relève les assets fabriqués pendant l'exécution de fn (contrôles et tests). */
export function releverAssets(fn) {
  const precedent = journal;
  journal = new Set();
  try {
    fn();
    return [...journal];
  } finally {
    journal = precedent;
  }
}
