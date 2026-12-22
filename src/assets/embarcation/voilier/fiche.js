export default {
  nom: 'Voilier à deux mâts',
  description:
    'Bateau de commerce côtier en bois : coque sombre à lisse claire, deux mâts gréés, voiles serrées sur leurs vergues ou hissées. Proue vers +Z, flottaison à la hauteur de l’origine.',
  motsCles: ['voilier', 'bateau', 'navire', 'goélette', 'trabac', 'mâts', 'voiles', 'port', 'quai', 'mer', 'marine', 'commerce', 'gréement', 'amarré', 'embarcation'],
  keywords: ['sailing ship', 'boat', 'ship', 'schooner', 'trabaccolo', 'masts', 'sails', 'harbour', 'quay', 'sea', 'merchant', 'rigging', 'moored', 'vessel'],
  dimensions: { l: 3.4, h: 10.6, p: 14 },
  vue: { az: 0.9, el: 0.1 },
  fond: ['#c4d5da', '#8aa6b4'],
  params: {
    coque: { defaut: '#33404a', role: 'Couleur de la coque' },
    lisse: { defaut: '#d9c28a', role: 'Couleur du bandeau' },
    voile: { defaut: '#d8b98c', role: 'Couleur de la toile' },
    voiles: { defaut: 'serrees', role: 'serrees : roulées sur les vergues ; hautes : gonflées' },
    roulis: { defaut: 1, role: 'Balancement sur l’eau, 0 pour l’arrêter' },
  },
  ancres: { pont: [0, 1.1, 0], barre: [0, 1.4, -4.6] },
};
