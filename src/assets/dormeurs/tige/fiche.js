export default {
  nom: 'Tige rouge',
  description: 'Tronçon de tige de métal rouge vif, lisse et droite. Bout à bout, les tronçons font une tige sans fin.',
  motsCles: ['tige', 'barre', 'barreau', 'poteau', 'tube', 'métal', 'rouge', 'verticale', 'pilier', 'colonne', 'perche', 'infini', 'dormeurs', 'chambre'],
  keywords: ['rod', 'red rod', 'bar', 'pole', 'metal', 'tube', 'pillar', 'vertical', 'endless', 'sleepers', 'chamber'],
  dimensions: { l: 0.04, h: 2.1, p: 0.04 },
  vue: { az: 0.5, el: 0.05 },
  params: {
    longueur: { defaut: 2.1, role: 'Longueur du tronçon, en mètres ; origine en bas' },
    rayon: { defaut: 0.017, role: 'Rayon, en mètres' },
    couleur: { defaut: '#d21f22', role: 'Couleur du métal' },
    fine: { defaut: false, role: 'Touches serrées, pour un gros plan sur une main qui la tient' },
  },
  prises: { tige: { par: 'barre', p: [0, 1, 0], rayon: 0.019, pour: 'changer p pour la hauteur de la main' } },
};
