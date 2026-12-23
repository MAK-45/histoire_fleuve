export default {
  nom: 'Pirogue aérienne',
  description:
    'Vaisseau étroit en forme de pirogue, d’une matière lisse vert vif, sans moteur ni support visible. Une spirale blanche, sur la proue, éclate vers la droite. La proue pointe vers +Z.',
  motsCles: ['pirogue', 'vaisseau', 'aérienne', 'voler', 'volant', 'engin', 'spirale', 'vert', 'embarcation', 'flotter', 'véhicule', 'soucoupe'],
  keywords: ['airship', 'flying canoe', 'pirogue', 'vessel', 'hover', 'spiral', 'green', 'craft', 'vehicle', 'spaceship'],
  dimensions: { l: 1, h: 0.62, p: 4.5 },
  vue: { az: 1.02, el: 0.3 },
  ancres: { avant: [0, 0.2, 0.55], arriere: [0, 0.2, -0.65], spirale: [0.16, 0.4, 1.76] },
  params: {},
};
