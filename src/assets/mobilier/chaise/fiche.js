export default {
  nom: 'Chaise de cuisine',
  description: 'Chaise en bois à dossier ajouré, avec un coussin rouge noué. Assise à 45 cm.',
  motsCles: ['chaise', 'siège', 'assise', 'dossier', 'bois', 'coussin', 'cuisine', 'salle à manger', 's’asseoir', 'meuble', 'mobilier', 'intérieur', 'maison', 'taverne', 'café'],
  keywords: ['chair', 'seat', 'wooden chair', 'kitchen chair', 'cushion', 'sit', 'furniture', 'dining', 'indoor'],
  dimensions: { l: 0.5, h: 0.96, p: 0.52 },
  vue: { az: 0.6, el: 0.3 },
  ancres: { assise: [0, 0.53, 0], dossier: [0, 0.8, -0.2] },
  prises: {
    dossier: { par: 'bord', p: [0.1, 0.97, -0.267], haut: [0, 1, 0], dehors: [0, 0, 1], epaisseur: 0.036, pour: 'de derrière, une main sur le haut du dossier' },
  },
};
