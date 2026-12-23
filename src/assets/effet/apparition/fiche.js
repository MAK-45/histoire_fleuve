export default {
  nom: 'Apparition',
  description:
    'Haute silhouette de lumière en longue robe, sans visage, qui avance bras ouverts : dieu, ange, fantôme, vision. Peinte de face, vers +Z, origine entre les pieds ; à agrandir avec « ech ».',
  motsCles: ['apparition', 'dieu', 'divin', 'ange', 'fantôme', 'esprit', 'vision', 'lumière', 'silhouette', 'géant', 'robe', 'sacré', 'miracle', 'jugement', 'rêve', 'effet'],
  keywords: ['apparition', 'god', 'divine', 'angel', 'ghost', 'spirit', 'vision', 'light being', 'giant', 'robe', 'sacred', 'judgment', 'dream', 'effect'],
  dimensions: { l: 1.35, h: 2, p: 0.1 },
  vue: { az: 0.1, el: 0 },
  fond: ['#c9a05c', '#8a6f9c'],
  params: {
    couleurs: { defaut: ['#fffdf2', '#fff6d8', '#ffeebb', '#fbe3a0'], role: 'Tons de la lumière, du plus vif au plus doré' },
    ombre: { defaut: '#d9a552', role: 'Ton des plis et du contour' },
  },
};
