export default {
  nom: 'Vitre voilée',
  description:
    'Épaisse vitre dépolie, brossée de touches pâles qui laissent deviner ce qu’il y a derrière. Elle peut se fendre, puis partir en éclats. Face à +Z, origine au centre.',
  motsCles: ['vitre', 'verre', 'fenêtre', 'voile', 'dépoli', 'givre', 'glace', 'fêlure', 'fissure', 'craquement', 'éclats', 'briser', 'brisé', 'transparent', 'buée', 'effet'],
  keywords: ['glass', 'pane', 'window', 'frosted', 'veil', 'ice', 'crack', 'shatter', 'shards', 'broken glass', 'translucent', 'fogged', 'effect'],
  dimensions: { l: 1.6, h: 1, p: 0.1 },
  vue: { az: 0.2, el: 0.05 },
  fond: ['#6f7f8e', '#3b4657'],
  exemple: { fendue: 1 },
  params: {
    largeur: { defaut: 1.6, role: 'Largeur, en mètres' },
    hauteur: { defaut: 1, role: 'Hauteur' },
    eclats: { defaut: 34, role: 'Nombre de morceaux' },
    voile: { defaut: 0.8, role: 'Part de la vitre couverte de peinture, de 0 à 1' },
    couleurs: { defaut: ['#dfe6e6', '#cfd8db', '#eef1ec', '#c2ced4'], role: 'Tons du voile' },
    centre: { defaut: [0.1, 0.05], role: 'Point d’où partent les fentes : [x, y]' },
    fendue: { defaut: 0, role: 'Étendue des fentes quand la vitre ne bouge pas, de 0 à 1' },
    rupture: { defaut: 0, role: 'Secondes avant qu’elle vole en éclats ; 0 : elle ne bouge pas' },
    periode: { defaut: 9, role: 'Durée au bout de laquelle elle se reforme' },
  },
};
