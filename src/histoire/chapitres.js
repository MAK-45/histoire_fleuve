/**
 * L'ordre de lecture, et rien d'autre : une donnée pure, que les scripts lisent aussi.
 * Chaque scène est un fichier de src/histoire/scenes/ ; l'ajouter ici la fait paraître dans la page.
 */
export const CHAPITRES = [
  {
    titre: 'Chapitre 1',
    scenes: [
      'ch01-s01',
      'ch01-s02',
      'ch01-s03',
      'ch01-s04',
      'ch01-s05',
      'ch01-s06',
      'ch01-s07',
      'ch01-s08',
      'ch01-s09',
      'ch01-s10',
      'ch01-s11',
      'ch01-s12',
      'ch01-s13',
      'ch01-s14',
      'ch01-s15',
      'ch01-s16',
    ],
  },
  // Le livre reçu passe du chapitre 1 au chapitre 3 : l'auteur a écarté le court passage qui les sépare.
  { titre: 'Chapitre 3', scenes: ['ch03-s01', 'ch03-s02', 'ch03-s03', 'ch03-s04', 'ch03-s05', 'ch03-s06', 'ch03-s07', 'ch03-s08', 'ch03-s09', 'ch03-s10', 'ch03-s11'] },
];
