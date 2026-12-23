/**
 * Les façons de tenir et de toucher : ce que l'on donne à a.saisir(cote, …). Chacune règle la paume, les doigts et le jeu laissé
 * au bras ; la scène dit seulement où est la chose et comment elle est tournée.
 *
 *   a.saisir('r', barre({ objet: lance, p: [0, 1.1, 0], axe: [0, 1, 0], rayon: 0.015 }));
 *   a.saisir('l', bord({ objet: barque, p: [0.4, 0.5, 0], dehors: [1, 0, 0], epaisseur: 0.04 }));
 *   a.saisir('r', plat({ point: new THREE.Vector3(0, 0.74, 0.3) }));
 *   a.saisir('l', toucher({ qui: lea, sur: 'epauleD' }));
 *
 * Où : { objet, p } (l'objet peut bouger, la main le suit), { point } (un Vector3 que l'on peut déplacer), ou un repère du corps.
 * Les directions se donnent dans les axes de l'objet, sinon dans ceux du personnage.
 * Partout : coude (vers où il pointe), evite (autres personnages à ne pas traverser), ecart (mètres).
 */
import * as THREE from 'three';

const oppose = (v) => v.map((x) => -x);

/**
 * Le poing fermé sur une barre : manche, barreau, corde, rame, verre, bouteille, cylindre.
 * axe : direction de la barre ; pouce : 1, le pouce du côté où va l'axe, -1 de l'autre ; rayon en mètres.
 * La main tourne librement autour ; paume, facultative, dit de quel côté elle vient. sauf : doigts qui restent tendus.
 */
export const barre = ({ rayon = 0.016, axe = [0, 1, 0], pouce = 1, sauf = [], ...ou }) => ({ libre: 'barre', ...ou, axe: axe.map((x) => x * pouce), main: { barre: rayon, sauf } });

/** La main sur un bord : plat-bord, dossier, rebord, haut d'un mur. dehors : du côté où descendent les doigts. */
export const bord = ({ epaisseur = 0.03, dehors = [1, 0, 0], haut = [0, 1, 0], ...ou }) => ({
  libre: 'bord',
  ...ou,
  doigts: dehors,
  paume: oppose(haut),
  main: { bord: epaisseur },
});

/** La main à plat sur une surface : table, sol, mur, porte. normale : vers où regarde la surface. */
export const plat = ({ normale = [0, 1, 0], ...ou }) => ({ libre: 'paume', ...ou, paume: oppose(normale), main: { plat: true } });

/** La main posée sur un corps, le sien ou celui d'un autre (qui) ; sur : un repère de peau.js. Paume et doigts suivent la peau. */
export const toucher = ({ sur, ...ou }) => ({ ...ou, sur, main: { peau: true } });

/** Du bout d'un doigt : effleurer une joue, une vitre, montrer sur une carte. avec : pouce, index, majeur… ; main : 'pointe', 'detendue'… */
export const effleurer = ({ avec = 'index', main = 'pointe', ...ou }) => ({ ...ou, avec, main });

/** La main refermée sur un membre, le sien ou celui d'un autre (qui) : articulations de départ et d'arrivée, et part du chemin entre les deux. */
export const membre = ({ de = 'lowerarm_l', vers = 'hand_l', part = 0.8, pouce = 1, ...ou }) => ({ libre: 'barre', ...ou, membre: { de, vers, part }, pouce, main: {} });

/** Un objet posé debout sur la paume ouverte, tournée vers le ciel. rayon : celui de son pied. */
export const porter = ({ rayon = 0.03, haut = [0, 1, 0], ...ou }) => ({ libre: 'paume', ...ou, paume: haut, main: { debout: rayon } });

/** Milieu entre deux points mobiles, à recalculer dans une action de la scène. */
export const milieu = (a, b, t = 0.5, r = new THREE.Vector3()) => r.copy(a).lerp(b, t);
