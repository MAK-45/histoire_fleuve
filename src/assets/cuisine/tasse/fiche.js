export default {
  nom: 'Tasse',
  description: 'Tasse à anse en céramique, remplie d’une boisson sombre.',
  motsCles: ['tasse', 'mug', 'café', 'thé', 'chocolat chaud', 'boisson', 'boire', 'céramique', 'vaisselle', 'cuisine', 'petit déjeuner', 'anse', 'accessoire'],
  keywords: ['cup', 'mug', 'coffee', 'tea', 'hot chocolate', 'drink', 'ceramic', 'tableware', 'kitchen', 'breakfast', 'prop'],
  dimensions: { l: 0.13, h: 0.1, p: 0.1 },
  vue: { az: 0.5, el: 0.4 },
  ancres: { surface: [0, 0.085, 0], anse: [0.06, 0.05, 0] },
  prises: {
    main: { par: 'barre', p: [0, 0.05, 0], rayon: 0.047, pouce: 1, pour: 'une main autour' },
    deuxMains: { par: 'entre', p: [0, 0.05, 0], largeur: 0.094, rond: true, pour: 'les deux paumes autour' },
  },
};
