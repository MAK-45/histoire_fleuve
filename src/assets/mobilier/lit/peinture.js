import { drape, LIT } from './gabarit.js';
import { ton } from '../../../moteur/couleurs.js';
import { lisse, V } from '../../../moteur/geo.js';

/** Lit peint : grande couverture brossée en travers dans une dizaine de bleus, oreillers en touches de blanc cassé. */
export default function litPeinture(k, { bois, clair, couverture, etoiles, corps }) {
  const A = k.alea;
  // Trois tons de planche ; ceux du lit d'origine sont donnés, les autres se déduisent du bois clair.
  const planches = clair === '#cf8f4c' ? ['#cf8f4c', '#c07f42', '#d99c57'] : [0, -0.045, 0.04].map((l) => ton(clair, l));
  const { p } = LIT;
  const zT = -p / 2 - 0.02;
  const zP = p / 2 + 0.05;
  for (const s of [-1, 1]) {
    k.barre([s * 0.75, 0, zT], [s * 0.75, 1.02, zT], 0.078, 0.074, bois, { longueur: 0.45, largeur: 0.04 });
    k.barre([s * 0.75, 0, zP], [s * 0.75, 0.6, zP], 0.074, 0.07, bois, { longueur: 0.42, largeur: 0.04 });
    k.rond(0.052, 0.05, 0.052, [s * 0.75, 1.06, zT], '#e9b84c', { largeur: 0.034, longueur: 0.1 });
    k.rond(0.05, 0.048, 0.05, [s * 0.75, 0.635, zP], '#e9b84c', { largeur: 0.034, longueur: 0.1 });
    k.bloc(0.045, 0.16, p + 0.02, [s * 0.735, 0.28, 0], bois, { largeur: 0.06, longueur: 0.6 });
  }
  // Tête de lit : panneau bombé, planches verticales suggérées par trois tons.
  for (const s of [1, -1]) {
    k.couvrir(
      (u, v, q) => {
        const x = (v * 2 - 1) * 0.72;
        const haut = 0.9 + 0.13 * (1 - (x / 0.72) ** 2);
        q.set(x, 0.34 + (haut - 0.34) * u, zT + s * 0.02);
      },
      clair,
      { largeur: 0.085, longueur: 0.4, inverser: s > 0, poils: 7, couleurPar: (u, v) => planches[Math.floor(v * 6) % 3] },
    );
  }
  k.tige(
    [
      [-0.76, 0.905, zT],
      [-0.38, 1.0, zT],
      [0, 1.035, zT],
      [0.38, 1.0, zT],
      [0.76, 0.905, zT],
    ],
    0.036,
    clair === '#cf8f4c' ? '#dba055' : planches[2],
    { tours: 6, longueur: 0.4 },
  );
  k.bloc(1.46, 0.24, 0.05, [0, 0.4, zP], clair, { largeur: 0.075, longueur: 0.55 });
  k.bloc(1.36, 0.2, p - 0.04, [0, 0.42, 0], '#efe3cc', { largeur: 0.09, longueur: 0.5, cachees: ['y-'] });
  for (const s of [-1, 1]) {
    k.rond(0.315, 0.1, 0.215, [s * 0.34, 0.645, -0.69], '#f8f0de', { rot: [0.3, s * -0.08, s * 0.04], e1: 0.75, e2: 0.5, largeur: 0.075, longueur: 0.26 });
    for (let i = 0; i < 7; i++) {
      const x = s * 0.34 + A.entre(-0.2, 0.16);
      const z = -0.72 + A.entre(-0.08, 0.1);
      k.coup(
        [
          [x, 0.742 - (z + 0.69) * 0.3, z],
          [x + 0.06, 0.75 - (z + 0.69) * 0.3, z + 0.012],
          [x + 0.13, 0.742 - (z + 0.69) * 0.3, z + 0.03],
        ],
        [0, 0.95, 0.3],
        A.entre(0.02, 0.04),
        A.choix(['#ffffff', '#c9cfe4', '#fff6dd']),
        { leve: 0.006, varie: 0.4 },
      );
    }
  }
  // Quelqu'un est couché : le tissu monte par-dessus ses jambes, puis sur la pointe de ses pieds.
  const relief = (z0) => (s, m) => {
    if (!corps) return 0;
    const { x = 0, large = 0.3, haut = 0.13, fin = 0.62, pieds = 0.05 } = corps;
    const z = z0 + m;
    return haut * Math.exp(-(((s - x) / large) ** 4)) * (1 - lisse(fin - 0.06, fin + 0.14, z)) + pieds * Math.exp(-(((z - fin) / 0.09) ** 2) - ((s - x) / (large * 0.6)) ** 2);
  };
  // Tissus : la même coupe que les autres styles, relue point par point par la brosse.
  const tissu = (o, couleurs, brosse) => {
    const g = drape({ nu: 48, nv: 36, ...o, bruit: relief(o.z0) });
    k.fond(g.clone(), couleurs[0], { force: 0.6 });
    const pos = g.attributes.position;
    const a = V();
    const lire = (u, v, q) => {
      const x = Math.min(47.999, Math.max(0, u * 48));
      const y = Math.min(35.999, Math.max(0, v * 36));
      const i = Math.floor(x);
      const j = Math.floor(y);
      const l = (ii, jj, w) => q.addScaledVector(a.fromBufferAttribute(pos, jj * 49 + ii), w);
      q.set(0, 0, 0);
      const f = x - i;
      const h = y - j;
      l(i, j, (1 - f) * (1 - h));
      l(i + 1, j, f * (1 - h));
      l(i, j + 1, (1 - f) * h);
      l(i + 1, j + 1, f * h);
    };
    k.couvrir(lire, couleurs[0], { largeur: brosse, longueur: 0.4, deborde: 0.004, inverser: true, poils: 7, penche: 0.6, couleurPar: () => A.choix(couleurs) });
  };
  tissu({ l: 1.54, y: 0.55, z0: -0.34, z1: p / 2 + 0.012, tombe: 0.26, tombePied: 0.1, gonfle: 0.035, onde: 0.014, plis: 4 }, couverture, 0.085);
  tissu({ l: 1.58, y: 0.572, z0: -0.46, z1: -0.2, tombe: 0.22, gonfle: 0.03, onde: 0.012, plis: 4, pied: false }, ['#f8f0de', '#ede2cf', '#fffaf0', '#d9d9e4'], 0.06);
  if (!etoiles) return;
  // Semis d'étoiles jaunes, chacune en trois coups croisés.
  for (let i = 0; i < 17; i++) {
    const x = -0.58 + ((i * 0.379) % 1.16);
    const z = -0.06 + ((i * 0.233) % 0.92);
    const y = 0.592 - 0.03 * (x / 0.77) ** 4;
    const r = A.entre(0.022, 0.036);
    for (let j = 0; j < 3; j++) {
      const b = (j * Math.PI) / 3 + A();
      k.coup(
        [
          [x - Math.cos(b) * r, y, z - Math.sin(b) * r],
          [x, y + 0.002, z],
          [x + Math.cos(b) * r, y, z + Math.sin(b) * r],
        ],
        [0, 1, 0],
        0.014,
        '#f4cf62',
        { poils: 3, leve: 0.007 + j * 0.0006, varie: 0.5 },
      );
    }
  }
}
