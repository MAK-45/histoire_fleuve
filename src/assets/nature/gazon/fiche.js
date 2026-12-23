export default {
  nom: 'Plaine de gazon',
  description: 'Grande plaine ronde d’herbe très courte, très verte et très drue. Fine et piquée de brins au centre, peinte plus large au loin.',
  motsCles: ['gazon', 'herbe', 'pelouse', 'plaine', 'pré', 'prairie', 'sol', 'terrain', 'champ', 'vert', 'nature', 'extérieur'],
  keywords: ['grass', 'lawn', 'plain', 'meadow', 'ground', 'field', 'turf', 'green', 'nature', 'outdoor'],
  dimensions: { l: 120, h: 0.1, p: 120 },
  vue: { az: 0.4, el: 0.3 },
  params: {
    rayon: { defaut: 60, role: 'Rayon de la plaine, en mètres' },
    brins: { defaut: 0, role: 'Rayon du tapis de brins dressés autour du centre, pour un gros plan ; 0 : aucun' },
    centre: { defaut: [0, 0], role: 'Milieu du tapis de brins et des touches fines, [x, z]' },
    berge: { defaut: 0, role: 'Distance du centre où la plaine s’arrête du côté de -Z, au bord de l’eau ; 0 : elle ne s’arrête pas' },
  },
};
