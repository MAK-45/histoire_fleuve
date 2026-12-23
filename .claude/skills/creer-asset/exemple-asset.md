# Un asset complet, à adapter

Une lampe à huile : elle passe les tests, se reconnaît de loin et ne scintille pas. Elle montre les quatre façons de peindre : une surface à soi, des pièces toutes faites, des coups isolés, une partie qui bouge. Un test relit ce modèle à chaque `npm run verifier`.

`src/assets/<categorie>/<id>/fiche.js` :

```js
export default {
  nom: 'Lampe à huile',
  description: 'Lampe à huile en laiton, verre bombé, flamme qui vacille. Anse sur le dessus.',
  motsCles: ['lampe', 'lampe à huile', 'lanterne', 'flamme', 'lumière', 'éclairer', 'nuit', 'cabane'],
  keywords: ['oil lamp', 'lantern', 'lamp', 'flame', 'light', 'night'],
  dimensions: { l: 0.16, h: 0.34, p: 0.16 },
  vue: { az: 0.6, el: 0.2 },
  fond: ['#6b4a3a', '#2f1f2c'],
  ancres: { flamme: [0, 0.17, 0] },
  prises: { anse: { par: 'barre', p: [0, 0.335, 0], axe: [1, 0, 0], rayon: 0.005, pour: 'au bout du bras, ou levée pour éclairer' } },
  params: { allumee: { defaut: true, role: 'La flamme brûle et vacille' } },
};
```

`src/assets/<categorie>/<id>/peinture.js` :

```js
import { tournage } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

const LAITON = '#c8913b';

/** Lampe à huile peinte : réservoir de laiton, verre en quelques filets, flamme en trois enveloppes. */
export default function lanternePeinture(k, { allumee }) {
  const A = k.alea;
  const tour = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2));

  // 1. Un volume : sa sous-couche, puis les touches sur la même surface. profil : [rayon, hauteur], de bas en haut.
  const profil = [
    [0, 0],
    [0.078, 0],
    [0.08, 0.014],
    [0.05, 0.03],
    [0.064, 0.06],
    [0.05, 0.1],
    [0.034, 0.112],
    [0, 0.114],
  ];
  k.fond(tournage(profil, 20, { doux: false }), LAITON);
  k.couvrir(
    (u, v, p) => {
      const x = Math.min(0.999, Math.max(0, v)) * (profil.length - 1);
      const [[r0, y0], [r1, y1]] = profil.slice(Math.floor(x), Math.floor(x) + 2);
      const [r, y, a] = [r0 + (r1 - r0) * (x % 1), y0 + (y1 - y0) * (x % 1), u * Math.PI * 2];
      p.set(Math.cos(a) * r, y, Math.sin(a) * r);
    },
    LAITON,
    { largeur: 0.018, longueur: 0.08, boucle: true, inverser: true, charge: 0.8, pas: 0.012, couleurPar: () => A.choix([LAITON, '#e0b055', '#a8702c']) },
  );

  // 2. Des pièces toutes faites : le chapeau, les deux montants, l'anse.
  k.rond(0.042, 0.014, 0.042, [0, 0.26, 0], LAITON, { largeur: 0.014, longueur: 0.06 });
  for (const s of [-1, 1]) k.barre([s * 0.058, 0.06, 0], [s * 0.04, 0.26, 0], 0.007, 0.007, '#a8702c', { largeur: 0.008, longueur: 0.07 });
  k.tige(
    [
      [-0.04, 0.262, 0],
      [-0.045, 0.31, 0],
      [0, 0.335, 0],
      [0.045, 0.31, 0],
      [0.04, 0.262, 0],
    ],
    0.004,
    '#8a5c25',
    { tours: 3, longueur: 0.05 },
  );

  // 3. Des coups isolés : huit filets verticaux suffisent à dire le verre.
  const verre = (y) => 0.03 + 0.016 * Math.sin(((y - 0.112) / 0.14) * Math.PI);
  tour(8, (a) => {
    const n = [Math.cos(a), 0, Math.sin(a)];
    const points = [0, 0.25, 0.5, 0.75, 1].map((v) => [n[0] * verre(0.112 + v * 0.14), 0.112 + v * 0.14, n[2] * verre(0.112 + v * 0.14)]);
    k.coup(points, n, 0.004, '#f3e6c4', { poils: 1, leve: 0.001, valeur: 0.2, varie: 0.3 });
  });

  // 4. Ce qui bouge : un groupe, que la fonction renvoyée anime. valeur CIEL : la flamme n'est pas éclairée, elle éclaire.
  if (!allumee) return null;
  const flamme = k.groupe(
    'flamme',
    (g) => {
      for (const [r, h, couleur] of [
        [0.011, 0.07, '#ee7f24'],
        [0.012, 0.05, '#ffbf4a'],
        [0.013, 0.03, '#fff6d0'],
      ])
        tour(9, (a) => {
          const n = [Math.cos(a), 0, Math.sin(a)];
          const goutte = [0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => [n[0] * r * Math.sin(Math.PI * v ** 0.6), v * h, n[2] * r * Math.sin(Math.PI * v ** 0.6)]);
          g.coup(goutte, n, r * 0.8, couleur, { poils: 1, leve: 0, valeur: CIEL, varie: 0.2 });
        });
    },
    { pos: [0, 0.125, 0], ombre: false },
  );
  return (t) => {
    flamme.scale.y = 1 + 0.08 * Math.sin(t * 2.3) + 0.04 * Math.sin(t * 5.1);
    flamme.rotation.z = 0.06 * Math.sin(t * 1.7);
  };
}
```

Un objet qui ne bouge pas ne renvoie rien. Une étendue (sol, eau, mur) : `nature/dune` ; un bâtiment : `architecture/immeuble` ; une bête : `animal/dromadaire` ; un effet : `effet/feu`, `meteo/pluie`.
