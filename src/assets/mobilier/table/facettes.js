import tasse from '../../cuisine/tasse/facettes.js';

/** Table taillée : plateau en trois dalles de tons voisins, pieds en X à pans coupés. */
export default function tableFacettes(k, { tasse: avecTasse }) {
  const bois = '#a86840';
  const tons = ['#cf9258', '#d9a068', '#c8884f'];
  for (let i = 0; i < 3; i++) {
    k.bloc(1.24 - (i === 1 ? 0 : 0.03), 0.055, 0.236, [i === 0 ? 0.008 : -0.006, 0.732, -0.24 + i * 0.24], tons[i], { chanfrein: 0.014, faces: 3, jeu: 0.003, varie: 0.04 });
  }
  for (const s of [-1, 1]) {
    // Pieds croisés : la structure se lit d'un coup d'œil.
    k.prisme([s * 0.47, 0, 0.31], [s * 0.47, 0.71, -0.22], [0.038, 0.032, 0.036], bois, { n: 4, phase: 0.785 });
    k.prisme([s * 0.5, 0, -0.31], [s * 0.5, 0.71, 0.22], [0.038, 0.032, 0.036], '#b87848', { n: 4, phase: 0.785 });
    k.bloc(0.06, 0.05, 0.58, [s * 0.485, 0.69, 0], bois, { chanfrein: 0.013, faces: 2 });
    k.gemme(0.03, 0.03, 0.03, [s * 0.525, 0.36, 0], '#e8bd5a', { detail: 0 });
  }
  k.prisme([-0.47, 0.36, 0], [0.47, 0.36, 0], [0.024, 0.03, 0.024], bois, { n: 5 });
  // Tiroir suspendu.
  k.bloc(0.42, 0.1, 0.42, [0, 0.655, 0.045], bois, { chanfrein: 0.012, faces: 2 });
  k.bloc(0.44, 0.105, 0.04, [0, 0.655, 0.275], tons[1], { chanfrein: 0.013, faces: 2 });
  k.gemme(0.024, 0.024, 0.02, [0, 0.655, 0.308], '#e8bd5a', { detail: 0 });
  if (avecTasse) k.en([0.32, 0.758, 0.04], [0, -0.6, 0], 1.12, () => tasse(k));
}
