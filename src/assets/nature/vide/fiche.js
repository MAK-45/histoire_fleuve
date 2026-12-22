export default {
  nom: 'Vide lumineux',
  description: 'Fond sans fin : une voûte de grandes touches pâles qui entoure la caméra et reste derrière tout le reste. Ni ciel ni terre, ni horizon.',
  motsCles: ['vide', 'néant', 'infini', 'brume', 'brouillard', 'gris', 'voûte', 'fond', 'arrière-plan', 'abîme', 'gouffre', 'ciel couvert', 'lumière diffuse', 'limbes'],
  keywords: ['void', 'nothingness', 'infinity', 'fog', 'mist', 'grey', 'dome', 'backdrop', 'abyss', 'overcast sky', 'diffuse light', 'limbo'],
  dimensions: { l: 6, h: 6, p: 6 },
  vue: { az: 0.3, el: 0.1 },
  params: {
    couleurs: { defaut: ['#b9c1c6', '#c3cace', '#aeb7bd', '#cdd2d3', '#bcc2c2'], role: 'Tons de la voûte ; leur moyenne sert de couleur à la brume' },
    centre: { defaut: null, role: 'Ton plus clair autour d’une direction : { vers: [x, y, z], couleur, angle }' },
    rayon: { defaut: 3, role: 'Rayon de la voûte, en mètres ; elle suit la caméra' },
  },
};
