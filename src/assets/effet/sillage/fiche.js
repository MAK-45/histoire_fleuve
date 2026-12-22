export default {
  nom: 'Sillage épais',
  description:
    'Traînées de matière épaisse enroulées autour d’un corps qui tourne ou qui avance avec peine : mélasse, sirop, boue, eau lourde. Enroulées autour de l’axe x, origine au centre.',
  motsCles: ['sillage', 'mélasse', 'sirop', 'épais', 'visqueux', 'traînée', 'tourbillon', 'liquide', 'bain', 'remous', 'lent', 'tourner', 'nager', 'effort'],
  keywords: ['wake', 'molasses', 'syrup', 'thick', 'viscous', 'trail', 'swirl', 'liquid', 'slow', 'spin', 'swim', 'drag'],
  dimensions: { l: 1.9, h: 1.2, p: 1.2 },
  vue: { az: 0.8, el: 0.3 },
  fond: ['#c4ccd0', '#8e9aa6'],
  params: {
    rayon: { defaut: 0.55, role: 'Distance des traînées à l’axe, en mètres' },
    longueur: { defaut: 1.8, role: 'Étendue le long de l’axe' },
    nombre: { defaut: 26, role: 'Nombre de traînées' },
    trait: { defaut: 0.035, role: 'Largeur moyenne d’une traînée' },
    tour: { defaut: 1.6, role: 'Longueur d’une traînée, en radians autour de l’axe' },
    couleurs: { defaut: ['#e0a552', '#c8842f', '#f0c987', '#b06f28'], role: 'Tons de la matière, du plus présent au plus rare' },
  },
};
