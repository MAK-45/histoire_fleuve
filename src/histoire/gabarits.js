/**
 * De quoi monter les planches d'essai des gestes, essai-objets et essai-corps : un fond neutre, deux figurants, des objets au bon gabarit.
 * Ces planches sont hors du récit. La skill tenir-et-toucher y renvoie : on recopie le plan qui ressemble au geste cherché ;
 * et un test y mesure chaque prise, pour qu'un changement du moteur ne casse aucune main du livre.
 */
import * as THREE from 'three';
import { creerAdn } from '../personnages/adn.js';

const TENUES = {
  lui: { haut: { piece: 'tshirt', couleur: '#5c7a86' }, bas: { piece: 'pantalon', couleur: '#4b4038' }, chaussures: { piece: 'mocassins', couleur: '#3b2a20' } },
  elle: { haut: { piece: 'tshirtAjuste', couleur: '#b0563f' }, bas: { piece: 'jeanAjuste', couleur: '#3d4d63' }, chaussures: { piece: 'tennis', couleur: '#d8cdb8' } },
};
TENUES.enfant = { ...TENUES.lui, haut: { piece: 'tshirt', couleur: '#c79a3c' } };
const LUI = creerAdn('debout-1', { genre: 'h', tranche: 'adulte' });
const ELLE = creerAdn('lomira-482', { genre: 'f', tranche: 'adulte' });
const ENFANT = creerAdn('petit-1', { genre: 'h', tranche: 'enfant' });

/** Les figurants : un homme, une femme, un enfant. Mêmes options que p.acteur. */
export const lui = (p, o = {}) => p.acteur(LUI, { tenue: TENUES.lui, ...o });
export const elle = (p, o = {}) => p.acteur(ELLE, { tenue: TENUES.elle, ...o });
export const enfant = (p, o = {}) => p.acteur(ENFANT, { tenue: TENUES.enfant, ...o });

/**
 * Un objet d'essai peint sur le moment : modeler(k) reçoit l'établi du style. Dans une scène du livre, c'est un asset de la bibliothèque
 * (skill creer-asset) ; seules comptent ici ses mesures. pos, rot : comme pour p.poser.
 */
export function gabarit(p, nom, modeler, { pos = [0, 0, 0], rot = [0, 0, 0], dans = p.scene } = {}) {
  const g = new THREE.Group();
  g.name = nom;
  const k = p.style.kit(g, `gabarit/${nom}`);
  modeler(k);
  k.fin();
  g.position.set(...pos);
  g.rotation.set(...rot, 'YXZ');
  dans.add(g);
  return g;
}

const FIN = { largeur: 0.018, longueur: 0.09, charge: 0.3 };
/** Une tige droite d'un point à un autre : manche, bâton, verre, corde. */
export const tige = (a, b, rayon, couleur) => (k) => {
  const milieu = a.map((v, i) => (v + b[i]) / 2);
  k.tige([a, milieu, b], rayon, couleur, { ...FIN, largeur: Math.max(0.006, rayon * 1.1), tours: 7 });
};
/** Une boîte posée sur son origine. */
export const boite = (l, h, e, couleur) => (k) => k.bloc(l, h, e, [0, h / 2, 0], couleur, { ...FIN, largeur: Math.min(0.045, h), longueur: 0.2 });

/**
 * Un plan d'essai. mots : ce qui le fait trouver par « npm run geste -- <mots> », du plus au moins caractéristique. jouer(p) met en
 * scène ; le cadre par défaut regarde le buste de trois quarts, côté main droite.
 */
export const essai = (id, nom, mots, alt, jouer, { format = 1, ...cadre } = {}) => ({
  id,
  nom,
  mots,
  format,
  alt,
  async tourner(p) {
    p.ambiance('jour');
    p.fond(['#a9c0b8', '#5d7a7a']);
    p.lumiere({ depuis: [-1.6, 3.4, 2.4], vers: [0, 1, 0.2], rayon: 1.7 });
    const sol = p.style.socle(1.5);
    p.scene.add(sol);
    await jouer(p);
    p.cadrer({ de: [-1.25, 1.5, 2.35], vers: [-0.02, 1.2, 0.12], focale: 42, ...cadre });
  },
});
