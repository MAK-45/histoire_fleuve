export default {
  nom: 'Lointain',
  description: 'Toile de fond : ciel, collines, ligne d’arbres et rive au loin. À placer derrière une fenêtre ou au bout d’un paysage.',
  motsCles: ['lointain', 'paysage', 'horizon', 'ciel', 'nuage', 'nuages', 'colline', 'collines', 'montagne', 'forêt', 'arrière-plan', 'fond', 'toile de fond', 'fleuve', 'rive', 'extérieur', 'nature'],
  keywords: ['background', 'landscape', 'horizon', 'sky', 'cloud', 'clouds', 'hills', 'mountain', 'forest', 'backdrop', 'river', 'far shore', 'outdoor', 'nature'],
  dimensions: { l: 6, h: 3, p: 0.4 },
  vue: { az: 0, el: 0.02 },
  params: {
    largeur: { defaut: 6, role: 'Largeur de la toile, en mètres' },
    hauteur: { defaut: 3, role: 'Hauteur de la toile' },
    horizon: { defaut: 0.36, role: 'Hauteur de l’horizon, de 0 à 1' },
    temps: { defaut: 'pluie', role: 'Palette : pluie, jour, soir ou nuit' },
    eau: { defaut: true, role: 'Un fleuve au pied des collines' },
    courbure: { defaut: 0, role: 'Angle total de la toile en radians : 0 = plate, 3 = elle entoure la scène' },
  },
};
