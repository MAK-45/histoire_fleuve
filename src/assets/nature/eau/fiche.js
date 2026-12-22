export default {
  nom: 'Eau',
  description: 'Nappe d’eau peinte : fleuve, canal, port ou mer calme. Les touches se balancent ou descendent le courant. Surface à la hauteur de l’origine.',
  motsCles: ['eau', 'fleuve', 'rivière', 'canal', 'mer', 'port', 'lac', 'courant', 'vagues', 'reflets', 'rive', 'quai', 'naviguer', 'flots', 'nature'],
  keywords: ['water', 'river', 'canal', 'sea', 'harbour', 'lake', 'current', 'waves', 'reflections', 'shore', 'quay', 'sailing', 'stream', 'nature'],
  dimensions: { l: 12, h: 0.1, p: 10 },
  vue: { az: 0.4, el: 0.24 },
  fond: ['#c9d6d4', '#7f9aa3'],
  params: {
    largeur: { defaut: 12, role: 'Largeur, le long de x, en mètres' },
    profondeur: { defaut: 10, role: 'Profondeur, le long de z' },
    couleurs: { defaut: ['#3f7285', '#4f8894', '#335f76', '#6ba0a2', '#28506a'], role: 'Tons de l’eau, du principal aux voisins' },
    reflets: { defaut: ['#bfdcd2', '#e9ecd6'], role: 'Couleurs des reflets de lumière' },
    courant: { defaut: 0, role: 'Vitesse du courant vers +x, en mètres par seconde ; 0 : l’eau clapote sur place' },
    brosse: { defaut: 1, role: 'Taille des touches : 1 de près, 3 ou plus pour une grande étendue' },
  },
};
