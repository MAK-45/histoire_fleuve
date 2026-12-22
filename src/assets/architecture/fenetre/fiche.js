export default {
  nom: 'Fenêtre',
  description: 'Fenêtre à deux battants et petits bois, avec appui et rideaux noués. Origine au milieu du bas de l’ouverture, l’intérieur est vers +Z.',
  motsCles: ['fenêtre', 'vitre', 'carreau', 'croisée', 'battant', 'rideau', 'rideaux', 'appui', 'lumière', 'jour', 'intérieur', 'maison', 'chambre', 'regarder dehors', 'pluie'],
  keywords: ['window', 'glass', 'pane', 'curtain', 'curtains', 'sill', 'light', 'daylight', 'indoor', 'house', 'bedroom', 'look outside', 'rain'],
  dimensions: { l: 1.95, h: 1.95, p: 0.3 },
  vue: { az: 0.4, el: 0.1 },
  ancres: { appui: [0, 0.03, 0.1], centre: [0, 0.68, 0] },
  params: {
    l: { defaut: 1.3, role: 'Largeur de l’ouverture' },
    h: { defaut: 1.35, role: 'Hauteur de l’ouverture' },
    cadre: { defaut: '#efe5cd', role: 'Couleur du bois peint' },
    rideaux: { defaut: true, role: 'Deux rideaux ouverts, qui bougent à peine' },
    tissu: { defaut: '#c9803e', role: 'Couleur des rideaux' },
    pluie: { defaut: false, role: 'Gouttes qui coulent sur les vitres' },
  },
};
