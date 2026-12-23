export default {
  nom: 'Récipient de métal',
  description:
    'Bol, assiette ou plat rectangulaire, vide, du même métal gris que le cylindre où il se range. À la même échelle que l’asset cylindre : les scènes le réduisent d’autant.',
  motsCles: ['récipient', 'bol', 'assiette', 'plat', 'gamelle', 'métal', 'gris', 'vide', 'vaisselle', 'objet'],
  keywords: ['container', 'bowl', 'plate', 'dish', 'tray', 'metal', 'grey', 'empty', 'tableware'],
  dimensions: { l: 0.36, h: 0.085, p: 0.36 },
  vue: { az: 0.5, el: 0.7 },
  params: { forme: { defaut: 'bol', role: 'bol, assiette, plat, ou anneau : celui qui le tient en place' } },
  prises: { deuxMains: { par: 'entre', p: [0, 0.06, 0], largeur: 0.31, rond: true, pour: 'entre les deux paumes' } },
};
