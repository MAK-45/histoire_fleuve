export default {
  nom: 'Nuée',
  description: 'Nuage bas qui roule au ras du sol, sur lequel on semble glisser. Origine au sol, au centre.',
  motsCles: ['nuée', 'nuage', 'brume', 'brouillard', 'fumée', 'volutes', 'apparition', 'fantôme', 'glisser', 'surnaturel', 'rêve', 'vapeur au sol', 'effet'],
  keywords: ['cloud', 'mist', 'fog', 'smoke', 'swirl', 'apparition', 'ghost', 'glide', 'supernatural', 'dream', 'ground fog', 'effect'],
  dimensions: { l: 1.8, h: 0.4, p: 1.4 },
  vue: { az: 0.3, el: 0.16 },
  fond: ['#5a4a63', '#2b2338'],
  params: {
    rayon: { defaut: 0.8, role: 'Étendue du nuage, en mètres' },
    hauteur: { defaut: 0.28, role: 'Épaisseur du nuage' },
    couleurs: { defaut: ['#d9cdd2', '#c2b3c4', '#eee4df', '#a99bb5'], role: 'Tons du nuage' },
    densite: { defaut: 1, role: 'Nombre de volutes' },
  },
};
