export default {
  nom: 'Canoë',
  description: 'Canoë en bois à coque rouge, bancs et membrures apparents, long de 4 m. La proue pointe vers +Z.',
  motsCles: ['canoë', 'canoe', 'canot', 'barque', 'bateau', 'embarcation', 'pirogue', 'kayak', 'fleuve', 'rivière', 'lac', 'eau', 'pagayer', 'naviguer', 'voyage', 'traversée', 'extérieur', 'coque', 'proue'],
  keywords: ['canoe', 'boat', 'rowboat', 'kayak', 'river', 'lake', 'water', 'paddle', 'travel', 'journey', 'crossing', 'outdoor', 'hull'],
  dimensions: { l: 0.9, h: 0.55, p: 4 },
  vue: { az: 1.02, el: 0.42 },
  ancres: { banc: [0, 0.3, -0.75], bancAvant: [0, 0.3, 0.95], proue: [0, 0.5, 1.95], flottaison: [0, 0.12, 0] },
  params: { pagaie: { defaut: true, role: 'Pose une pagaie en travers de la coque' } },
};
