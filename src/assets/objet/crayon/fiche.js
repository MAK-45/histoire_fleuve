export default {
  nom: 'Objet de métal',
  description: 'Petite tige de métal, grosse comme un crayon, lisse, au bout effilé. Couché le long de Z, la pointe vers +Z.',
  motsCles: ['crayon', 'stylet', 'métal', 'arme', 'tube', 'petit', 'pointer', 'viser', 'stylo', 'objet'],
  keywords: ['pencil', 'stylus', 'metal', 'weapon', 'rod', 'pen', 'aim', 'small', 'object'],
  dimensions: { l: 0.016, h: 0.016, p: 0.17 },
  vue: { az: 1, el: 0.3 },
  params: {},
  prises: {
    ecrire: { par: 'plume', p: [0, 0.008, 0.045], axe: [0, 0, 1], rayon: 0.007, pour: 'comme un crayon' },
    pointer: { par: 'braquer', p: [0, 0.008, -0.035], rayon: 0.008, pour: 'comme une arme ou une baguette' },
  },
};
