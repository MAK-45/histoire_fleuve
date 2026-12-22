export default {
  nom: 'Dune',
  description: 'Sol de désert : sable en vagues douces, crêtes éclairées et rides laissées par le vent. À poser sous un personnage, un animal ou une caravane.',
  motsCles: ['dune', 'dunes', 'désert', 'sable', 'sahara', 'sol', 'terrain', 'plage', 'orient', 'chaleur', 'caravane', 'aride', 'extérieur', 'nature'],
  keywords: ['dune', 'dunes', 'desert', 'sand', 'sahara', 'ground', 'terrain', 'beach', 'heat', 'caravan', 'arid', 'outdoor', 'nature'],
  dimensions: { l: 12, h: 1.4, p: 10 },
  vue: { az: 0.4, el: 0.3 },
  fond: ['#f2b765', '#c9743f'],
  params: {
    largeur: { defaut: 12, role: 'Largeur du terrain, en mètres' },
    profondeur: { defaut: 10, role: 'Profondeur du terrain' },
    relief: { defaut: 1.1, role: 'Hauteur des dunes du fond ; le centre reste presque plat' },
    couleurs: { defaut: ['#e2ab5e', '#d99a4d', '#ecbd74', '#cf8c45', '#e6b267'], role: 'Tons du sable' },
  },
};
