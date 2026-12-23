export default {
  nom: 'Cimeterre',
  description: 'Gigantesque sabre à lame courbe et large, garde dorée. Origine au milieu de la poignée, lame vers +Y, tranchant vers +X.',
  motsCles: ['cimeterre', 'sabre', 'épée', 'lame', 'arme', 'arme blanche', 'yatagan', 'courbe', 'acier', 'orient', 'bourreau', 'garde', 'combat', 'tranchant'],
  keywords: ['scimitar', 'sabre', 'sword', 'blade', 'weapon', 'curved sword', 'steel', 'executioner', 'guard', 'fight', 'sharp'],
  dimensions: { l: 0.5, h: 1.85, p: 0.08 },
  vue: { az: 0.25, el: 0.08 },
  ancres: { poignee: [0, 0, 0], pointe: [0.1, 1.65, 0] },
  params: {
    lame: { defaut: '#aebbc8', role: 'Couleur de l’acier' },
    or: { defaut: '#d9a03a', role: 'Couleur de la garde et du pommeau' },
  },
  prises: { poignee: { par: 'barre', p: [0, 0, 0], rayon: 0.024, pouce: 1, pour: 'le poing, pouce vers la lame' } },
};
