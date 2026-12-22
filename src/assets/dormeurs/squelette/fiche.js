export default {
  nom: 'Squelette aux organes',
  description:
    'Corps inachevé, couché dans l’air le long de x, tête vers +x, face vers le haut : un squelette entier avec poumons, cœur, foie et boyaux à l’intérieur. Origine au milieu du corps.',
  motsCles: ['squelette', 'os', 'ossements', 'crâne', 'côtes', 'organes', 'cœur', 'poumons', 'boyaux', 'entrailles', 'anatomie', 'corps incomplet', 'inachevé', 'mort', 'dormeur'],
  keywords: ['skeleton', 'bones', 'skull', 'ribs', 'organs', 'heart', 'lungs', 'guts', 'entrails', 'anatomy', 'incomplete body', 'unfinished', 'death'],
  dimensions: { l: 1.8, h: 0.34, p: 0.56 },
  vue: { az: 0.35, el: 0.55 },
  fond: ['#c4ccd0', '#8e9aa6'],
  params: {
    os: { defaut: '#e6d9b8', role: 'Couleur des os' },
    organes: { defaut: true, role: 'Organes visibles entre les côtes et le bassin' },
  },
  ancres: { crane: [0.8, 0, 0], thorax: [0.38, 0.02, 0] },
};
