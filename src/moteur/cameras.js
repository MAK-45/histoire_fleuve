// Grammaire de caméra. Un plan décrit sa caméra en données :
//
//   "camera": {
//     "focale": 35,                 objectif en mm (18 très large, 35 naturel, 85 portrait, 135 téléobjectif)
//     "de":   [3, 1.6, 4],          position, en mètres
//     "vers": "heros.tete",         cible : point, ancre, ou { "ancre": "heros.tete", "plus": [0, 0.1, 0] }
//     "roulis": 0,                  inclinaison en degrés
//     "jusqua": { "de": …, "vers": …, "focale": …, "roulis": … },   fin du mouvement (facultatif)
//     "duree": 16,                  durée d'un aller-retour, en secondes
//     "mouvement": "va-et-vient",   ou "aller" (suit la durée du plan)
//     "orbite": 20,                 tourne autour de la cible, en degrés
//     "tour": 10,                   roulis continu, un tour toutes les n secondes (vision subjective)
//     "panorama": 10,               le regard fait un tour complet en n secondes (vision subjective)
//     "axe": [1, 0, 0],             axe de ce panorama
//     "vivant": 0.3,                caméra à l'épaule, 0 à 1
//     "haut": [0, 1, 0]             verticale de l'image (à changer pour une plongée totale)
//   }

import { Vector3 } from "three";
import { bruit, lisse, mel, rad, TAU, vague } from "./outils.js";

const vA = new Vector3();
const vB = new Vector3();
const position = new Vector3();
const cible = new Vector3();
const haut = new Vector3();
const ecart = new Vector3();
const AXE_Y = new Vector3(0, 1, 0);
const axe = new Vector3();

/** Un point écrit dans un plan → coordonnées dans le monde. */
export function lirePoint(p, ancres, sortie) {
  if (Array.isArray(p)) return sortie.set(p[0], p[1], p[2]);
  const nom = typeof p === "string" ? p : p.ancre;
  const a = ancres?.[nom];
  if (!a) throw new Error(`Ancre inconnue : ${nom}`);
  if (a.isObject3D) a.getWorldPosition(sortie);
  else sortie.copy(a);
  if (p.plus) sortie.add(ecart.set(...p.plus));
  return sortie;
}

export const angleFocale = (mm) => 2 * Math.atan(12 / mm);

export function placer(camera, c, { t, duree, ancres, aspect, format }) {
  const fin = c.jusqua ?? {};
  const bouge = c.jusqua || c.orbite;
  const p = !bouge
    ? 0
    : c.mouvement === "aller"
      ? lisse(c.depart ?? 0, c.arrivee ?? duree ?? 8, t)
      : vague(t, c.duree ?? 16);

  lirePoint(c.de, ancres, position);
  if (fin.de) position.lerp(lirePoint(fin.de, ancres, vA), p);
  lirePoint(c.vers, ancres, cible);
  if (fin.vers) cible.lerp(lirePoint(fin.vers, ancres, vB), p);
  if (c.orbite) {
    const angle = rad(c.orbite) * (p - 0.5);
    position.sub(cible).applyAxisAngle(AXE_Y, angle).add(cible);
  }
  if (c.panorama) {
    axe.set(...(c.axe ?? [1, 0, 0]));
    cible
      .sub(position)
      .applyAxisAngle(axe, (TAU * t) / c.panorama)
      .add(position);
  }
  if (c.vivant) {
    const d = position.distanceTo(cible) * 0.012 * c.vivant;
    cible.x += bruit(t * 0.7, 1) * d;
    cible.y += bruit(t * 0.83, 2) * d;
    position.x += bruit(t * 0.5, 3) * d * 0.7;
    position.y += bruit(t * 0.61, 4) * d * 0.7;
  }

  const mm = mel(c.focale ?? 35, fin.focale ?? c.focale ?? 35, p);
  let tan = Math.tan(angleFocale(mm) / 2);
  // Cadre plus étroit que prévu : on élargit pour ne rien couper sur les côtés.
  if (format && aspect < format) tan *= format / aspect;
  camera.fov = (Math.atan(tan) * 360) / Math.PI;
  camera.aspect = aspect;
  camera.near = c.proche ?? 0.05;
  camera.far = c.loin ?? 220;
  camera.position.copy(position);
  camera.up.copy(haut.set(...(c.haut ?? [0, 1, 0])));
  camera.lookAt(cible);
  let roulis = rad(mel(c.roulis ?? 0, fin.roulis ?? c.roulis ?? 0, p));
  if (c.tour) roulis += (TAU * t) / c.tour;
  if (roulis) camera.rotateZ(roulis);
  camera.userData.cible = (camera.userData.cible ?? new Vector3()).copy(cible);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  return camera;
}
