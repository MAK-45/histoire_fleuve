export default {
  nom: 'Dromadaire',
  description: 'Dromadaire noir harnaché : tapis de selle rouge à franges, collier de grelots dorés que le vent agite. Il regarde vers +Z.',
  motsCles: ['dromadaire', 'chameau', 'monture', 'bosse', 'caravane', 'désert', 'harnais', 'grelots', 'clochettes', 'selle', 'orient', 'animal', 'bête', 'méhari', 'noir'],
  keywords: ['dromedary', 'camel', 'mount', 'hump', 'caravan', 'desert', 'harness', 'bells', 'jingle', 'saddle', 'animal', 'black camel'],
  dimensions: { l: 1.05, h: 2.35, p: 3.7 },
  vue: { az: 0.95, el: 0.12, dist: 1.05 },
  ancres: { tete: [0, 2.2, 2.05], bosse: [0, 2.2, -0.25], grelots: [0, 1, 1.3] },
  params: {
    robe: { defaut: '#2b2531', role: 'Couleur du pelage' },
    tapis: { defaut: '#a3242c', role: 'Couleur du tapis et des sangles' },
    vent: { defaut: 1, role: 'Force du vent sur les grelots et les pompons, 0 pour les arrêter' },
  },
};
