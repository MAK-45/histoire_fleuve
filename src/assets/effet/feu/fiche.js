export default {
  nom: 'Feu de bois',
  description: 'Feu vif sur des bûches croisées, avec braises et langues de flamme qui dansent. Origine au sol, au centre du foyer.',
  motsCles: ['feu', 'flammes', 'flamme', 'bûches', 'braises', 'foyer', 'campement', 'bivouac', 'cheminée', 'cuisson', 'chaleur', 'brûler', 'incendie', 'âtre', 'effet'],
  keywords: ['fire', 'flames', 'flame', 'campfire', 'logs', 'embers', 'hearth', 'camp', 'fireplace', 'cooking', 'heat', 'burn', 'effect'],
  dimensions: { l: 0.75, h: 0.6, p: 0.6 },
  vue: { az: 0.3, el: 0.16 },
  fond: ['#5b4046', '#2a1f2c'],
  params: {
    largeur: { defaut: 0.6, role: 'Largeur du foyer, en mètres' },
    hauteur: { defaut: 0.55, role: 'Hauteur des plus grandes flammes' },
    buches: { defaut: true, role: 'Bûches et braises sous les flammes' },
    flammes: { defaut: 13, role: 'Nombre de langues de feu' },
  },
  ancres: { braises: [0, 0.08, 0] },
};
