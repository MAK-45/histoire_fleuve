/**
 * Poses et expressions, en données pures.
 * Angles en degrés [x, y, z] par articulation, dans le repère de la pose de construction :
 *   x négatif = lever vers l'avant (bras, cuisse) ou plier le coude ; x positif = plier le genou
 *   z positif = écarter vers la gauche. Le côté droit se déduit du gauche si seul G est donné.
 * bassin : { y } hauteur des hanches (fraction de leur hauteur debout, ou 'siege'), x/z en mètres.
 */
export const POSES = {
  debout: (t, g) => {
    // Appui sur une jambe : hanches et épaules se répondent, un genou se relâche.
    const d = g < 0.5 ? 1 : -1;
    const r = Math.sin(t * 1.5);
    const appui = { cuisse: [0, 0, 0], genou: [0, 0, 0], pied: [0, 7, 0] };
    const libre = { cuisse: [-11, 10, 5], genou: [17, 0, 0], pied: [-6, 14, -2] };
    const [G, D] = d > 0 ? [libre, appui] : [appui, libre];
    return {
      bassin: [0, 2 * d, -3 * d], dos: [1, -2 * d, 3.5 * d], poitrine: [-1 + 0.6 * r, -3 * d, 2 * d], cou: [3, 2 * d, -1 * d], tete: [-3, 5 * d * (0.4 + g), -2.5 * d],
      brasG: [4 - 7 * g, 0, -1 + 0.5 * r], coudeG: [-16 - 10 * g, 0, 4], brasD: [-3 + 6 * g, 0, 1 - 0.5 * r], coudeD: [-22 + 8 * g, 0, -4],
      mainG: [0, 12, -4], mainD: [0, -12, 4],
      cuisseG: [G.cuisse[0], G.cuisse[1], G.cuisse[2] + 3 * d], genouG: G.genou, piedG: [G.pied[0], G.pied[1], G.pied[2]],
      cuisseD: [D.cuisse[0], -D.cuisse[1], -D.cuisse[2] + 3 * d], genouD: D.genou, piedD: [D.pied[0], -D.pied[1], -D.pied[2]],
      hanches: { y: 0.996 },
    };
  },
  marche: (t) => {
    const p = t * 5.2;
    const s = Math.sin(p);
    const pas = (q) => ({ cuisse: -26 * Math.sin(q) + 3, genou: 8 + 46 * Math.max(0, Math.cos(q)) ** 1.6, pied: 12 * Math.sin(q) - 4 });
    const a = pas(p);
    const b = pas(p + Math.PI);
    return {
      bassin: [0, 5 * s, 1.5 * Math.cos(p)], dos: [4, -4 * s, 0], poitrine: [2, -6 * s, 0], tete: [-4, 5 * s, 0],
      brasG: [24 * s, 0, -3], coudeG: [-18 - 12 * Math.max(0, -s), 0, 0], brasD: [-24 * s, 0, 3], coudeD: [-18 - 12 * Math.max(0, s), 0, 0],
      cuisseG: [a.cuisse, 0, 1], genouG: [a.genou, 0, 0], piedG: [a.pied, 0, 0], cuisseD: [b.cuisse, 0, -1], genouD: [b.genou, 0, 0], piedD: [b.pied, 0, 0],
      hanches: { y: 0.985 + 0.014 * Math.abs(Math.cos(p)) },
    };
  },
  course: (t) => {
    const p = t * 9;
    const s = Math.sin(p);
    const pas = (q) => ({ cuisse: -48 * Math.sin(q) - 10, genou: 24 + 78 * Math.max(0, Math.cos(q)) ** 1.3, pied: 18 * Math.sin(q) });
    const a = pas(p);
    const b = pas(p + Math.PI);
    return {
      bassin: [10, 9 * s, 0], dos: [8, -6 * s, 0], poitrine: [4, -10 * s, 0], cou: [-6, 0, 0], tete: [-10, 8 * s, 0],
      brasG: [46 * s, 0, 2], coudeG: [-88, 0, 0], brasD: [-46 * s, 0, -2], coudeD: [-88, 0, 0],
      cuisseG: [a.cuisse, 0, 0], genouG: [a.genou, 0, 0], piedG: [a.pied, 0, 0], cuisseD: [b.cuisse, 0, 0], genouD: [b.genou, 0, 0], piedD: [b.pied, 0, 0],
      hanches: { y: 0.95 + 0.05 * Math.abs(Math.cos(p)) }, mains: 'fermee',
    };
  },
  assis: (t) => ({
    bassin: [-4, 0, 0], dos: [4, 0, 0], poitrine: [2 + 0.7 * Math.sin(t * 1.4), 0, 0], cou: [4, 0, 0], tete: [-4, 0, 0],
    brasG: [-24, 0, 1], coudeG: [-52, 0, -14], brasD: [-24, 0, -1], coudeD: [-52, 0, 14],
    cuisseG: [-86, 6, 0], genouG: [88, 0, 0], cuisseD: [-86, -6, 0], genouD: [88, 0, 0], hanches: { siege: 0.46 },
  }),
  pagaie: (t) => {
    // Un coup de pagaie toutes les 2,4 secondes : attaque devant, tirage, dégagé.
    const p = (t / 2.4) * Math.PI * 2;
    const s = Math.sin(p);
    return {
      bassin: [-4, 4 * s, 0], dos: [8 + 5 * Math.cos(p), 8 * s, 3], poitrine: [5 + 4 * Math.cos(p), 10 * s, 3], cou: [-4, -8 * s, 0], tete: [-6, -8 * s, -4],
      cuisseG: [-80, 10, 0], genouG: [70, 0, 0], piedG: [12, 0, 0], cuisseD: [-80, -10, 0], genouD: [70, 0, 0], piedD: [12, 0, 0],
      hanches: { siege: 0.3 }, mains: 'fermee', pagaie: { phase: p },
    };
  },
  allonge: (t) => ({
    hanches: { couche: true }, poitrine: [0.8 * Math.sin(t * 1.1), 0, 0], cou: [8, 0, 0], tete: [6, 12, 0],
    brasG: [-8, 0, 10], coudeG: [-62, 0, -30], brasD: [4, 0, -12], coudeD: [-16, 0, 0], cuisseG: [-6, 0, 4], genouG: [10, 0, 0], cuisseD: [-2, 0, -4], piedG: [28, 10, 0], piedD: [28, -10, 0],
  }),
  salue: (t) => ({
    dos: [0, 0, -2], poitrine: [-2, 0, -3], tete: [0, 6, 5], brasG: [-12, 0, 128], coudeG: [-14, 0, 32 + 18 * Math.sin(t * 7)], brasD: [0, 0, 2], coudeD: [-16, 0, 0],
    cuisseG: [0, 0, 3], cuisseD: [0, 0, -2], piedG: [0, 8, -3], piedD: [0, -8, 2], mains: 'ouverte',
  }),
  pense: (t) => ({
    dos: [3, 0, 0], poitrine: [2 + 0.6 * Math.sin(t * 1.4), -5, 0], cou: [5, 0, 0], tete: [7, 8, 5],
    brasG: [-34, 0, -10], coudeG: [-128, 0, -18], brasD: [-30, 0, -4], coudeD: [-88, 0, 54], cuisseG: [0, 0, 2], cuisseD: [-4, 0, -4], piedG: [0, 8, 0], piedD: [2, -14, 3],
  }),
};

/** sourcil : [hauteur, inclinaison] ; inclinaison positive = froncé. oeil : état de paupière. */
export const EXPRESSIONS = {
  neutre: { bouche: 'neutre', oeil: 'ouvert', sourcil: [0, 0] },
  sourire: { bouche: 'sourire', oeil: 'ouvert', sourcil: [0.012, -0.05] },
  rire: { bouche: 'rire', oeil: 'plisse', sourcil: [0.022, -0.08] },
  triste: { bouche: 'triste', oeil: 'mi', sourcil: [0.012, -0.36] },
  colere: { bouche: 'serree', oeil: 'mi', sourcil: [-0.03, 0.4] },
  surprise: { bouche: 'ronde', oeil: 'large', sourcil: [0.045, -0.04] },
  peur: { bouche: 'crispee', oeil: 'large', sourcil: [0.034, -0.3] },
  fatigue: { bouche: 'neutre', oeil: 'mi', sourcil: [-0.004, -0.12] },
};
export const OUVERTURES = { ouvert: 1, mi: 0.5, large: 1.28, ferme: 0, plisse: -1 };
