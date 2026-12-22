export default {
  nom: 'Vent de sable',
  description: 'Vent chargé de sable qui file vers +X : traînées fines, voiles bas et grains. À poser dans un désert ou devant une porte qui donne dessus.',
  motsCles: ['sable', 'vent', 'simoun', 'sirocco', 'tempête de sable', 'poussière', 'désert', 'chaleur', 'souffle', 'bourrasque', 'rafale', 'météo', 'effet'],
  keywords: ['sand', 'wind', 'sandstorm', 'dust', 'desert', 'heat', 'gust', 'blowing sand', 'weather', 'effect'],
  dimensions: { l: 6, h: 2.4, p: 3 },
  vue: { az: 0.2, el: 0.08 },
  fond: ['#e9a65a', '#b8623a'],
  params: {
    zone: { defaut: [6, 3], role: 'Longueur et profondeur couvertes, en mètres' },
    hauteur: { defaut: 2.4, role: 'Hauteur du souffle' },
    densite: { defaut: 1, role: '0.5 = brise, 1 = vent, 2 = tempête' },
    vitesse: { defaut: 3.2, role: 'Mètres par seconde' },
    couleur: { defaut: '#f6cf8f', role: 'Couleur du sable en l’air' },
  },
};
