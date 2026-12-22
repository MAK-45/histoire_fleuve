export default {
  nom: 'Église à coupole',
  description: 'Église néoclassique : perron, six colonnes, fronton plat orné de statues, grande coupole à lanternon. La façade regarde vers +Z, origine au pied du perron.',
  motsCles: ['église', 'coupole', 'dôme', 'colonnes', 'temple', 'basilique', 'monument', 'ville', 'place', 'trieste', 'italie', 'néoclassique', 'religion', 'palais', 'extérieur'],
  keywords: ['church', 'dome', 'columns', 'temple', 'basilica', 'monument', 'city', 'square', 'trieste', 'italy', 'neoclassical', 'religion', 'exterior'],
  dimensions: { l: 21, h: 27, p: 26 },
  vue: { az: 0.4, el: 0.08 },
  fond: ['#c9d8dc', '#8ea9b8'],
  params: {
    pierre: { defaut: '#e2d3b4', role: 'Couleur de la pierre' },
    dome: { defaut: '#8fa39b', role: 'Couleur de la coupole' },
  },
};
