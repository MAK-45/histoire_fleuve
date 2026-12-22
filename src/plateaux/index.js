// Le metteur en scène : un plan (données JSON) + un instant → une vue prête à
// dessiner par le studio.
//
//   const vue = mettreEnScene(plan, t, { aspect });
//   studio.rendre(vue, canvas);
//
// Un plateau est construit une seule fois et partagé par tous ses plans : les
// personnages et le décor sont donc les mêmes d'une case à l'autre.

import { Color, PerspectiveCamera } from "three";
import { placer } from "../moteur/cameras.js";
import { lisse, mel } from "../moteur/outils.js";
import { chambre } from "./chambre.js";
import { libre } from "./libre.js";
import { nef } from "./nef.js";

export const PLATEAUX = { chambre, nef, libre };

const construits = new Map();
export function plateau(nom) {
  if (!construits.has(nom)) {
    if (!PLATEAUX[nom]) throw new Error(`Plateau inconnu : ${nom}`);
    construits.set(nom, PLATEAUX[nom]());
  }
  return construits.get(nom);
}

const camera = new PerspectiveCamera();
const c1 = new Color();
const c2 = new Color();

/** Ambiance entre deux états : « jusqua » donne l'état final, « temps » l'intervalle. */
export function melerAmbiances(a, b, x) {
  const r = { ...a };
  for (const [nom, fin] of Object.entries(b)) {
    const debut = a[nom];
    if (typeof fin === "number") r[nom] = mel(debut ?? 0, fin, x);
    else if (typeof fin === "string" && debut) r[nom] = `#${c1.set(debut).lerp(c2.set(fin), x).getHexString()}`;
    else if (Array.isArray(fin) && Array.isArray(debut)) r[nom] = fin.map((v, i) => mel(debut[i], v, x));
    else r[nom] = fin;
  }
  return r;
}

/** Instant à montrer quand l'animation est coupée (mouvement réduit). */
export const instantCle = (plan) => plan.pose ?? (plan.duree ?? 10) * 0.45;

export function mettreEnScene(plan, temps, { aspect = plan.format } = {}) {
  const duree = plan.duree ?? 10;
  const reprise = plan.boucle === "reprise";
  const t = reprise ? temps % duree : temps;
  const p = plateau(plan.plateau);
  const r = p.jouer(plan, t, { aspect, duree });
  placer(camera, plan.camera, { t, duree, ancres: r.ancres, aspect, format: plan.format });
  // « base » reprend un réglage nommé du plateau, que le plan peut corriger.
  const { base, ...propre } = plan.ambiance ?? {};
  if (base && !p.ambiances?.[base]) throw new Error(`Ambiance inconnue : ${base}`);
  let { jusqua, temps: quand, ...ambiance } = { ...p.ambiance, ...p.ambiances?.[base], ...propre, ...r.ambiance };
  if (jusqua) ambiance = melerAmbiances(ambiance, jusqua, lisse(...(quand ?? [0, duree]), t));
  p.apresCamera?.(plan, t, camera, ambiance);
  // Reprise : la case s'efface dans le papier, le raccord ne se voit pas. Le
  // premier passage s'ouvre sans fondu : une case figée aussitôt reste lisible.
  const raccord = plan.raccord ?? 0.45;
  const ouverture = temps < duree ? 0 : 1 - lisse(0, raccord, t);
  const fondu = reprise ? Math.max(ouverture, lisse(duree - raccord, duree, t)) : 0;
  return { scene: p.scene, camera, ambiance, t, fondu, teinteFondu: plan.teinteFondu };
}
