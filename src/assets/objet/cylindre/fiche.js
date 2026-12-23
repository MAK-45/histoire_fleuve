export default {
  nom: 'Cylindre de métal',
  description:
    'Cylindre de métal gris, creux et très léger, fermé par un couvercle ; ouvert, on y voit des anneaux. Les scènes le montrent quatre fois plus petit (TAILLE, dans plaine.js). Une boucle de métal est fixée au bord du couvercle, du côté de -X : le bracelet s’y attache.',
  motsCles: ['cylindre', 'métal', 'récipient', 'boîte', 'bidon', 'couvercle', 'boucle', 'gris', 'attaché', 'poignet', 'charge', 'objet'],
  keywords: ['cylinder', 'metal', 'container', 'canister', 'lid', 'buckle', 'grey', 'can', 'wrist', 'object'],
  dimensions: { l: 0.5, h: 0.77, p: 0.46 },
  vue: { az: -0.5, el: 0.35 },
  ancres: { boucle: [-0.24, 0.735, 0] },
  params: {
    fin: { defaut: true, role: 'Touches fines, pour un cylindre vu de près ; faux au milieu d’une foule' },
    ouvert: { defaut: 0, role: 'Angle du couvercle levé, en radians ; 0 : fermé' },
  },
};
