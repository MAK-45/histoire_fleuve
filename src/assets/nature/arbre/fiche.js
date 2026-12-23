export default {
  nom: 'Grand arbre',
  description:
    'Un arbre de la forêt, au choix : pin au tronc roux et nu jusqu’à mi-hauteur, géant inconnu à l’écorce noire et aux longues feuilles pendantes en triangle, chêne, sapin, araucaria. Le pied est peint finement, la cime à grands coups.',
  motsCles: ['arbre', 'pin', 'forêt', 'tronc', 'écorce', 'chêne', 'sapin', 'araucaria', 'feuille', 'branche', 'géant', 'bois', 'nature'],
  keywords: ['tree', 'pine', 'forest', 'trunk', 'bark', 'oak', 'fir', 'leaf', 'branch', 'giant', 'wood'],
  dimensions: { l: 21, h: 63, p: 21 },
  vue: { az: 0.5, el: 0.05 },
  params: {
    espece: { defaut: 'pin', role: 'pin (62 m), inconnu (100 m), chene (24 m), sapin (38 m) ou araucaria (34 m)' },
    finesse: { defaut: 1, role: 'Largeur des touches : 1 vu de près, 2 ou 3 au fond d’une forêt' },
  },
};
