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
 *     { depuis: 'ch02-s04', pourquoi: 'elle se coupe les cheveux (p. 31)', changements: { 'cheveux.coupe': 'carre' } },
 *   ],
 * }
 */
export const PERSONNAGES = [];
