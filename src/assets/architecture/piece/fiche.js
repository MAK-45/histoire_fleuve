export default {
  nom: 'Pièce',
  description: 'Une pièce de maison : plancher, deux ou trois murs et plinthes, ouverte du côté de la caméra. Un mur peut être percé pour une fenêtre.',
  motsCles: ['pièce', 'chambre', 'salon', 'cuisine', 'intérieur', 'maison', 'appartement', 'mur', 'murs', 'sol', 'plancher', 'parquet', 'plinthe', 'décor', 'hôtel', 'auberge'],
  keywords: ['room', 'bedroom', 'living room', 'kitchen', 'interior', 'house', 'apartment', 'wall', 'floor', 'wooden floor', 'baseboard', 'set', 'inn', 'hotel'],
  dimensions: { l: 4.4, h: 2.6, p: 3.6 },
  vue: { az: 0.5, el: 0.35 },
  params: {
    largeur: { defaut: 4.4, role: 'Longueur du mur du fond, en mètres' },
    profondeur: { defaut: 3.6, role: 'Longueur des murs de côté, en mètres' },
    hauteur: { defaut: 2.6, role: 'Hauteur des murs' },
    murs: { defaut: ['fond', 'gauche'], role: 'Murs présents : fond, gauche, droite' },
    plafond: { defaut: true, role: 'Ferme la pièce par le haut' },
    mur: { defaut: '#7fa39b', role: 'Couleur des murs' },
    soubassement: { defaut: '#5d7f7c', role: 'Couleur du bas des murs' },
    bois: { defaut: '#b98350', role: 'Couleur du plancher' },
    ouverture: { defaut: null, role: 'Trou pour une fenêtre ou une porte : { mur, a, y, l, h } ; a = position du centre le long du mur, y = hauteur du bas' },
  },
};
