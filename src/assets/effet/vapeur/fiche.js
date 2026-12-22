export default {
  nom: 'Vapeur',
  description: 'Volutes de vapeur qui montent d’une boisson ou d’un plat chaud. Origine à la surface du liquide.',
  motsCles: ['vapeur', 'volute', 'fumée', 'chaud', 'fumant', 'café', 'thé', 'soupe', 'tasse', 'marmite', 'effet'],
  keywords: ['steam', 'vapor', 'smoke', 'hot', 'coffee', 'tea', 'soup', 'cup', 'effect'],
  dimensions: { l: 0.1, h: 0.25, p: 0.1 },
  vue: { az: 0.4, el: 0.1 },
  fond: ['#5d7577', '#2c3c40'],
  params: {
    hauteur: { defaut: 0.22, role: 'Hauteur atteinte par les volutes' },
    couleur: { defaut: '#c9d3d3', role: 'Couleur des volutes' },
  },
};
