/**
 * Troupe de l'histoire : la seule source des personnages récurrents. Toutes les scènes viennent puiser ici.
 * Vide tant que les premières pages du livre ne sont pas arrivées.
 *
 * {
 *   id: 'lea',                       // jamais renommé
 *   nom: 'Léa', role: 'narratrice',
 *   adn: { ... },                    // copié depuis l'éditeur, jamais retiré au sort ensuite
 *   tenues: { pluie: { haut: ..., bas: ..., chaussures: ... } },
 *   evolutions: [                    // du plus ancien au plus récent ; n'agit jamais sur les scènes d'avant
 *     { depuis: 'ch02-s04', pourquoi: 'elle se coupe les cheveux (p. 31)', changements: { 'cheveux.coupe': 'carre' }, tenues: { } },
 *   ],
 * }
 */
import { retoucher } from '../personnages/adn.js';

export const PERSONNAGES = [];

/**
 * Un personnage tel qu'il est dans une scène : ses évolutions passées s'appliquent, jamais celles à venir.
 * Les scènes se comparent par leur identifiant (ch01-s02 < ch01-s02b < ch01-s03) ; sans scène, il est dans son état premier.
 */
export function auMoment(fiche, scene = null) {
  const passees = (fiche.evolutions || []).filter((e) => scene && e.depuis <= scene);
  return {
    ...fiche,
    adn: passees.reduce((adn, e) => retoucher(adn, e.changements || {}), fiche.adn),
    tenues: Object.assign({}, fiche.tenues, ...passees.map((e) => e.tenues)),
  };
}

/** Appelle quelqu'un de la troupe par son identifiant. */
export function convoquer(id, scene, troupe = PERSONNAGES) {
  const fiche = troupe.find((p) => p.id === id);
  if (!fiche) throw new Error(`Personnage inconnu : ${id}. Troupe : ${troupe.map((p) => p.id).join(', ') || 'vide'}.`);
  return auMoment(fiche, scene);
}
