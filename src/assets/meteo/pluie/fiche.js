export default {
  nom: 'Pluie',
  description: 'Rideau de pluie continu, dense ou léger, incliné par le vent. À poser au-dessus d’un décor extérieur ou derrière une fenêtre.',
  motsCles: ['pluie', 'averse', 'pleuvoir', 'orage', 'tempête', 'goutte', 'gouttes', 'mouillé', 'temps', 'météo', 'automne', 'bruine', 'effet'],
  keywords: ['rain', 'shower', 'raining', 'storm', 'drops', 'wet', 'weather', 'drizzle', 'effect'],
  dimensions: { l: 6, h: 4, p: 6 },
  vue: { az: 0.3, el: 0.1 },
  fond: ['#6d8290', '#33434f'],
  params: {
    zone: { defaut: [6, 6], role: 'Largeur et profondeur couvertes, en mètres' },
    hauteur: { defaut: 4, role: 'Hauteur de chute' },
    densite: { defaut: 1, role: '0.4 = bruine, 1 = pluie, 2 = averse' },
    vent: { defaut: 0.12, role: 'Inclinaison vers +X : mètres de côté par mètre de chute' },
    couleur: { defaut: '#dfe9f0', role: 'Couleur des traits' },
  },
};
