export default {
  nom: 'Oreille aux étranges circonvolutions',
  description:
    'Oreille d’un être qui n’est pas humain : le pavillon s’enroule en deux spirales de chair, comme une coquille ou un labyrinthe. Le creux regarde vers +Z, l’arrière de la tête est du côté +X ; origine au point d’attache.',
  motsCles: ['oreille', 'circonvolution', 'spirale', 'pavillon', 'extraterrestre', 'non humain', 'créature', 'étrange', 'coquille', 'labyrinthe', 'chair', 'tête', 'espèce'],
  keywords: ['ear', 'convolutions', 'spiral', 'alien', 'non-human', 'creature', 'strange', 'shell', 'labyrinth', 'flesh', 'head'],
  dimensions: { l: 0.05, h: 0.085, p: 0.02 },
  vue: { az: 0.35, el: 0.1 },
  fond: ['#c9d1d3', '#97a5ae'],
  params: {
    chair: { defaut: '#cb9679', role: 'Couleur de la peau' },
    cote: { defaut: 'gauche', role: 'gauche ou droite : le sens de l’enroulement' },
  },
};
