/** Pagaie taillée : hampe hexagonale, pale en losange allongé. */
export default function pagaieFacettes(k) {
  k.prisme([0, 0.38, 0], [0, 1.44, 0], [0.016, 0.0145, 0.016], '#cf9258', { n: 6 });
  k.gemme(0.1, 0.25, 0.022, [0, 0.24, 0], '#d9a068', { detail: 1, jeu: 0.003 });
  k.gemme(0.088, 0.09, 0.026, [0, 0.08, 0], '#3f8fa0', { detail: 1, jeu: 0.002 });
  k.prisme([-0.06, 1.455, 0], [0.06, 1.455, 0], [0.016, 0.022, 0.016], '#a86840', { n: 6 });
}
