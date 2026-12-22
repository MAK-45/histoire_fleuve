export default {
  nom: 'Pile de livres',
  description: 'Quelques gros volumes reliés, empilés un peu de travers. Le premier est posé à plat sur l’origine.',
  motsCles: ['livres', 'pile', 'volumes', 'bibliothèque', 'étude', 'bureau', 'savoir', 'lecture', 'érudit', 'reliure', 'ouvrages', 'recherche', 'voyage'],
  keywords: ['books', 'stack', 'pile of books', 'volumes', 'library', 'study', 'desk', 'knowledge', 'reading', 'scholar', 'leather', 'research'],
  dimensions: { l: 0.34, h: 0.24, p: 0.26 },
  vue: { az: 0.5, el: 0.25 },
  params: {
    nombre: { defaut: 5, role: 'Nombre de livres' },
    couleurs: { defaut: ['#7a2d2a', '#2f4a5e', '#6b4a2a', '#35523f', '#54304a', '#8a5a2c'], role: 'Couleurs des reliures' },
  },
};
