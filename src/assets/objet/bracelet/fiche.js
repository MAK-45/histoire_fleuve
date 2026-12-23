export default {
  nom: 'Bracelet transparent',
  description: 'Fin bracelet d’une matière transparente, prolongé par une bande de quinze centimètres. L’anneau entoure l’axe Z ; la bande descend vers -Y.',
  motsCles: ['bracelet', 'poignet', 'transparent', 'bande', 'lien', 'attache', 'anneau', 'lanière', 'plastique', 'objet'],
  keywords: ['bracelet', 'wristband', 'transparent', 'clear', 'strap', 'band', 'tether', 'ring', 'object'],
  dimensions: { l: 0.08, h: 0.23, p: 0.02 },
  vue: { az: 0.7, el: 0.2 },
  fond: ['#6d8290', '#33434f'],
  ancres: { bout: [0, -0.187, 0] },
  params: { rayon: { defaut: 0.037, role: 'Rayon de l’anneau, en mètres' } },
};
