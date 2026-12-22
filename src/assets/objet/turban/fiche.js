export default {
  nom: 'Turban',
  description: 'Haut turban d’étoffe claire enroulée autour de la tête. Origine au centre du crâne, à hauteur du front.',
  motsCles: ['turban', 'coiffe', 'chapeau', 'couvre-chef', 'étoffe', 'enroulé', 'orient', 'sultan', 'eunuque', 'sérail', 'tête', 'costume', 'ottoman'],
  keywords: ['turban', 'headdress', 'hat', 'headwear', 'cloth', 'wrapped', 'sultan', 'eunuch', 'seraglio', 'head', 'costume', 'ottoman'],
  dimensions: { l: 0.33, h: 0.3, p: 0.38 },
  vue: { az: 0.5, el: 0.12 },
  params: {
    couleur: { defaut: '#e8dcc3', role: 'Couleur de l’étoffe' },
    calotte: { defaut: '#8b1f30', role: 'Couleur de la calotte qui dépasse au sommet' },
    tete: { defaut: [0.082, 0.102], role: 'Demi-largeur et demi-profondeur du crâne, en mètres' },
  },
};
