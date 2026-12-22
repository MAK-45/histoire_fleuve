export default {
  nom: 'Traits de vitesse',
  description: 'Longs traits verticaux qui défilent autour de quelqu’un qui tombe ou s’élève. Ils laissent un puits libre au centre. Origine au milieu.',
  motsCles: ['vitesse', 'chute', 'tomber', 'traits', 'filets', 'air', 'vent', 'vertige', 'défilement', 'plongeon', 'ascension', 'mouvement', 'effet', 'bande dessinée'],
  keywords: ['speed lines', 'motion lines', 'falling', 'fall', 'air', 'wind', 'vertigo', 'dive', 'rise', 'movement', 'comic effect'],
  dimensions: { l: 4, h: 4, p: 4 },
  vue: { az: 0.2, el: 0 },
  fond: ['#aab6c2', '#6f7c92'],
  params: {
    rayon: { defaut: 2, role: 'Rayon du cylindre de traits, en mètres' },
    vide: { defaut: 0.5, role: 'Rayon laissé libre au centre' },
    hauteur: { defaut: 4, role: 'Hauteur du cylindre' },
    nombre: { defaut: 90, role: 'Nombre de traits' },
    vitesse: { defaut: 6, role: 'Mètres par seconde vers le haut ; négatif vers le bas' },
    trait: { defaut: 0.012, role: 'Épaisseur des traits' },
    couleurs: { defaut: ['#f3f6f5', '#dfe7ea', '#8f9db4'], role: 'Couleurs des traits' },
  },
};
