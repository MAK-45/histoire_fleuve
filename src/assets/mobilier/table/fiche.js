export default {
  nom: 'Table en bois',
  description: 'Table rectangulaire à tiroir, plateau en planches, avec une tasse posée dessus.',
  motsCles: ['table', 'plateau', 'tiroir', 'bois', 'cuisine', 'salle à manger', 'repas', 'manger', 'bureau', 'écrire', 'meuble', 'mobilier', 'intérieur', 'maison', 'taverne', 'auberge'],
  keywords: ['table', 'desk', 'wooden table', 'drawer', 'dining', 'kitchen', 'meal', 'furniture', 'indoor', 'tavern'],
  dimensions: { l: 1.2, h: 0.76, p: 0.72 },
  vue: { az: 0.62, el: 0.4 },
  ancres: { plateau: [0, 0.76, 0] },
  params: { tasse: { defaut: true, role: 'Pose une tasse sur le plateau' } },
};
