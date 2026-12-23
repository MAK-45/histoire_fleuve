export default {
  nom: 'Lampe à pétrole',
  description: 'Lampe à pétrole en laiton, cheminée de verre et flamme allumée. Origine sous le pied.',
  motsCles: ['lampe', 'pétrole', 'lampe à pétrole', 'lampe à huile', 'lumière', 'flamme', 'éclairage', 'soir', 'nuit', 'chambre', 'laiton', 'ancien', 'veilleuse', 'allumée'],
  keywords: ['oil lamp', 'kerosene lamp', 'lamp', 'light', 'flame', 'evening', 'night', 'bedroom', 'brass', 'antique', 'lit'],
  dimensions: { l: 0.16, h: 0.44, p: 0.16 },
  vue: { az: 0.5, el: 0.12 },
  fond: ['#6b4a3a', '#2f1f2c'],
  ancres: { flamme: [0, 0.27, 0] },
  params: {
    laiton: { defaut: '#c8913b', role: 'Couleur du métal' },
    allumee: { defaut: true, role: 'Flamme et halo présents' },
  },
  prises: {
    corps: { par: 'barre', p: [0, 0.14, 0], rayon: 0.068, pouce: 1, pour: 'une main autour du réservoir' },
    dessous: { par: 'porter', p: [0, 0, 0], rayon: 0.07, pour: 'le pied sur la paume' },
  },
};
