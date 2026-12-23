export default {
  nom: 'Pagaie',
  description: 'Pagaie simple en bois, pale vers le bas, olive en haut du manche. Longueur 1,5 m.',
  motsCles: ['pagaie', 'rame', 'aviron', 'pagayer', 'ramer', 'canoë', 'barque', 'bateau', 'manche', 'pale', 'bois', 'accessoire', 'tenir', 'main'],
  keywords: ['paddle', 'oar', 'row', 'canoe', 'boat', 'blade', 'shaft', 'wood', 'prop', 'handheld'],
  dimensions: { l: 0.2, h: 1.5, p: 0.05 },
  vue: { az: 0.35, el: 0.12 },
  ancres: { olive: [0, 1.48, 0], mainBasse: [0, 0.72, 0], pale: [0, 0.25, 0] },
  prises: {
    olive: { par: 'boule', p: [0, 1.45, 0], rayon: 0.022, paume: [0, -1, 0], pour: 'la main du haut, par-dessus' },
    manche: { par: 'barre', p: [0, 0.78, 0], rayon: 0.017, pour: 'la main du bas' },
  },
};
