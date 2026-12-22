export default {
  nom: 'Champ de force',
  description:
    'Lignes de force pâles : autour d’une tige verticale, des arcs qui s’en écartent ; en cocon, une coque de filets d’air autour d’un corps couché le long de x, qui peut éclater.',
  motsCles: ['champ', 'force', 'lignes de force', 'cocon', 'bulle', 'air', 'invisible', 'aimant', 'magnétisme', 'répulsion', 'énergie', 'protection', 'aura', 'effet'],
  keywords: ['force field', 'field lines', 'cocoon', 'bubble', 'air', 'invisible', 'magnet', 'magnetism', 'repulsion', 'energy', 'shield', 'aura', 'effect'],
  dimensions: { l: 0.9, h: 1.2, p: 0.9 },
  vue: { az: 0.3, el: 0.12 },
  fond: ['#8f9bb0', '#59627c'],
  params: {
    forme: { defaut: 'tige', role: 'tige : arcs autour d’un axe vertical ; cocon : coque allongée le long de x' },
    rayon: { defaut: 0.45, role: 'Distance où la force s’éteint, en mètres' },
    longueur: { defaut: 1.2, role: 'Hauteur du champ, ou longueur du cocon' },
    nombre: { defaut: 14, role: 'Nombre de lignes par coque ; il y a quatre coques autour d’une tige' },
    trait: { defaut: 0.008, role: 'Épaisseur des lignes' },
    couleurs: { defaut: ['#f6fafa', '#e3edf1', '#d3e2ea'], role: 'Couleurs des lignes' },
    vitesse: { defaut: 0.28, role: 'Ondes par seconde qui partent de la tige' },
    rupture: { defaut: 0, role: 'Cocon : secondes avant qu’il éclate ; 0 : il reste entier' },
    periode: { defaut: 7, role: 'Cocon : durée au bout de laquelle il se reforme' },
  },
};
