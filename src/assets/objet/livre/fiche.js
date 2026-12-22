export default {
  nom: 'Livre ouvert',
  description: 'Grand livre ancien ouvert à plat, relié de cuir. Chaque page porte du texte ou une enluminure : paradis, enfer. Origine sous le dos du livre, lisible depuis +Z.',
  motsCles: ['livre', 'ouvrage', 'page', 'pages', 'lecture', 'lire', 'manuscrit', 'enluminure', 'miniature', 'paradis', 'enfer', 'religion', 'savoir', 'bibliothèque', 'grimoire'],
  keywords: ['book', 'open book', 'page', 'reading', 'manuscript', 'illumination', 'miniature', 'paradise', 'heaven', 'hell', 'religion', 'knowledge', 'library', 'tome'],
  dimensions: { l: 0.58, h: 0.06, p: 0.38 },
  vue: { az: 0.12, el: 0.95 },
  fond: ['#8d6b52', '#4c3536'],
  params: {
    gauche: { defaut: 'paradis', role: 'Page de gauche : texte, paradis ou enfer' },
    droite: { defaut: 'enfer', role: 'Page de droite : texte, paradis ou enfer' },
    cuir: { defaut: '#6b3326', role: 'Couleur de la reliure' },
  },
  ancres: { pageGauche: [-0.14, 0.05, 0], pageDroite: [0.14, 0.05, 0] },
};
