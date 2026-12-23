export default {
  nom: 'Drapeau',
  description: 'Drapeau à bandes horizontales qui flotte au bout de sa hampe. Origine au pied de la hampe, l’étoffe part vers +X.',
  motsCles: ['drapeau', 'pavillon', 'bannière', 'étendard', 'hampe', 'mât', 'empire', 'pays', 'nation', 'port', 'navire', 'vent', 'flotter', 'ville'],
  keywords: ['flag', 'banner', 'ensign', 'standard', 'pole', 'empire', 'country', 'nation', 'harbour', 'ship', 'wind', 'waving', 'city'],
  dimensions: { l: 1.6, h: 2.6, p: 0.2 },
  vue: { az: 0.2, el: 0.05 },
  fond: ['#c4d5da', '#8aa6b4'],
  params: {
    bandes: { defaut: ['#231f22', '#e2b13c'], role: 'Couleurs des bandes, de haut en bas' },
    largeur: { defaut: 1.5, role: 'Longueur de l’étoffe, en mètres' },
    hauteur: { defaut: 1, role: 'Hauteur de l’étoffe' },
    hampe: { defaut: 2.6, role: 'Hauteur de la hampe' },
    vent: { defaut: 1, role: 'Force du vent' },
  },
  prises: { hampe: { par: 'barre', p: [0, 1.2, 0], rayon: 0.032, pour: 'changer p pour la hauteur de la main' } },
};
