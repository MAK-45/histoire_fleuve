export default {
  nom: 'Lueur au sol',
  description: 'Nappe de lumière étirée sur un plancher : le jour ou un feu qui passe par une porte entrouverte ou une fenêtre. Origine au seuil, elle file vers +Z en s’évasant.',
  motsCles: ['lueur', 'lumière', 'rai', 'rayon', 'lame de lumière', 'porte entrouverte', 'fenêtre', 'soleil', 'reflet', 'sol', 'plancher', 'chaleur', 'aube', 'éclairage', 'effet'],
  keywords: ['light', 'glow', 'light shaft', 'sunbeam', 'ray', 'light on floor', 'open door', 'window', 'sun', 'dawn', 'heat', 'effect'],
  dimensions: { l: 1.2, h: 0.03, p: 3 },
  vue: { az: 0.5, el: 0.5 },
  fond: ['#6b4a34', '#33222b'],
  params: {
    largeur: { defaut: 0.5, role: 'Largeur au seuil, en mètres' },
    evasement: { defaut: 1.1, role: 'Largeur à l’autre bout' },
    longueur: { defaut: 3, role: 'Portée de la lumière' },
    couleurs: { defaut: ['#ffd98c', '#ffc163', '#ffe7ae', '#f7a94c'], role: 'Tons, du plus vif au plus éteint' },
    densite: { defaut: 1, role: 'Serrage des touches : au-dessous de 1, le sol transparaît' },
  },
};
