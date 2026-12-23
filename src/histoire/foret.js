/**
 * La lisière, au pied des collines (à partir de la p. 14) : le grand pin où Burton s'arrête, la forêt derrière, la plaine devant.
 *
 * Mêmes axes que plaine.js : le fleuve vers -Z, les collines et la forêt vers +Z. Le pin est à l'origine, l'arbre inconnu
 * à une vingtaine de mètres derrière. La foule est restée au loin, vers le fleuve.
 */
import * as THREE from 'three';
import { creerAlea } from '../moteur/alea.js';
import { COLLINES, FLEUVE, plaine, semerGens, semerObjet } from './plaine.js';

/** Où pousse l'arbre inconnu. */
export const INCONNU = [-7, 0, 24];
/** Où il s'assied, le dos au tronc, face à la plaine. */
export const ADOSSE = { geste: 'genouxContreSoi', pos: [0, 0, -1.02], rot: Math.PI };

const place = (x, z, rot, ech) =>
  new THREE.Matrix4()
    .makeRotationY(rot)
    .scale(new THREE.Vector3(ech, ech, ech))
    .setPosition(x, 0, z);

/** La forêt au fond : quelques essences mêlées, jamais dans les vides ([x, z, rayon]). */
export function foret(p, { zone = [-46, 46, 14, 50], pas = 13, vides = [], especes = ['chene', 'pin', 'sapin', 'araucaria', 'chene'], graine = 'foret', bambous = 5 } = {}) {
  const A = creerAlea(`foret/${graine}`);
  const lots = Object.fromEntries(especes.map((e) => [e, []]));
  const libre = (x, z, r = 0) => !vides.some(([a, b, d]) => Math.hypot(x - a, z - b) < d + r);
  for (let x = zone[0]; x < zone[1]; x += pas)
    for (let z = zone[2]; z < zone[3]; z += pas) {
      const [px, pz, e] = [x + A.entre(-0.35, 0.35) * pas, z + A.entre(-0.35, 0.35) * pas, A.choix(especes)];
      const m = place(px, pz, A() * 6.3, A.entre(0.8, 1.1));
      if (libre(px, pz)) lots[e].push(m);
    }
  for (const [espece, places] of Object.entries(lots)) semerObjet(p, 'arbre', { espece, finesse: 3 }, places);
  const touffes = [];
  for (let i = 0; i < bambous * 4 && touffes.length < bambous; i++) {
    const [x, z] = [A.entre(zone[0], zone[1]) * 0.7, A.entre(zone[2] - 6, zone[3] - 12)];
    if (libre(x, z, 1)) touffes.push(place(x, z, A() * 6.3, A.entre(0.8, 1.1)));
  }
  semerObjet(p, 'bambou', {}, touffes);
}

/** Face à la plaine, sous le pin : la foule, au loin, va et vient entre la lisière et le fleuve. */
export async function versPlaine(p, { pin = {}, gens = {}, ...decor } = {}) {
  plaine(p, { vues: [[FLEUVE, 3]], eau: 48, soleil: [-3.2, 5, -4], ...decor });
  if (pin) p.poser('arbre', { ...pin });
  return () => semerGens(p, { zone: [-40, 40, -46, -15], pas: 2.9, poses: BAVARDS, ...gens });
}

/** Face à la forêt. Le soleil vient toujours du fleuve : il éclaire les troncs. */
export function versForet(p, { pin = {}, inconnu = true, bois = {}, ...decor } = {}) {
  plaine(p, { vues: [[COLLINES, 3]], soleil: [-3, 5, -4.5], ...decor });
  if (pin) p.poser('arbre', { ...pin });
  if (inconnu) p.poser('arbre', { espece: 'inconnu', pos: INCONNU, finesse: 2 });
  foret(p, {
    vides: [
      [0, 0, 9],
      [INCONNU[0], INCONNU[2], 13],
    ],
    ...bois,
  });
}

/** Ce que fait la foule une fois calmée : elle parle, debout. */
export const BAVARDS = { debout: 4, mainsHanches: 1.4, pointer: 1.2, brasCroises: 1, assisSol: 1 };
