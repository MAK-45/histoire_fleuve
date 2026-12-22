import * as THREE from 'three';
import { mix } from '../../../moteur/geo.js';
import { hasard } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Fenêtre peinte : bois clair brossé dans sa longueur, vitres suggérées par quelques reflets en biais, rideaux en longues touches. */
export default function fenetrePeinture(k, { l, h, cadre, rideaux, tissu, pluie }) {
  const A = k.alea;
  const fonce = new THREE.Color(cadre).offsetHSL(0.02, 0.05, -0.16);
  const montant = (a, b, e, p = 0.06) => k.barre(a, b, e, p, cadre, { longueur: 0.4, largeur: 0.03, varie: 0.6 });
  // Dormant, puis battants et petits bois.
  for (const s of [-1, 1]) montant([s * (l / 2 - 0.02), 0, 0], [s * (l / 2 - 0.02), h, 0], 0.055, 0.13);
  for (const y of [0.022, h - 0.022]) montant([-l / 2, y, 0], [l / 2, y, 0], 0.055, 0.13);
  for (const s of [-1, 1]) {
    montant([s * 0.026, 0.04, 0.012], [s * 0.026, h - 0.04, 0.012], 0.042, 0.05);
    for (const t of [1 / 3, 2 / 3]) montant([s * 0.04, h * t, 0.006], [s * (l / 2 - 0.045), h * t, 0.006], 0.024, 0.03);
  }
  k.coup(
    [
      [0, 0.05, 0.04],
      [0.002, h / 2, 0.04],
      [0, h - 0.05, 0.04],
    ],
    [0, 0, 1],
    0.008,
    fonce,
    { poils: 2, leve: 0.002 },
  );
  k.rond(0.013, 0.03, 0.02, [0.03, h * 0.47, 0.05], '#c79a43', { largeur: 0.014, longueur: 0.04 });
  // Appui intérieur.
  k.bloc(l + 0.16, 0.035, 0.2, [0, -0.012, 0.09], cadre, { largeur: 0.05, longueur: 0.45 });
  // Reflets : la convention du peintre pour dire « verre ».
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const [x, y] = [s * A.entre(0.16, l / 2 - 0.2), h * A.entre(0.16, 0.84)];
      const t = A.entre(0.05, 0.11);
      k.coup(
        [
          [x - t * 0.5, y - t, 0],
          [x, y, 0.001],
          [x + t * 0.5, y + t, 0],
        ],
        [0, 0, 1],
        A.entre(0.014, 0.03),
        '#e4ecec',
        { poils: 3, leve: 0.001, valeur: CIEL, varie: 0.3 },
      );
    }

  const anims = [];
  if (rideaux) {
    k.barre([-l / 2 - 0.32, h + 0.13, 0.13], [l / 2 + 0.32, h + 0.13, 0.13], 0.026, 0.026, '#8a5a34', { largeur: 0.026, longueur: 0.4 });
    for (const s of [-1, 1]) {
      const pan = k.groupe(`rideau${s}`, (r) => {
        // Le tissu pend du haut et se resserre à l'embrasse.
        const fn = (u, v, p) => {
          const y = mix(h + 0.13, -0.32, u);
          const serre = 1 - 0.52 * Math.exp(-(((u - 0.62) / 0.2) ** 2));
          const large = 0.36 * serre;
          const x = s * (l / 2 + 0.27 - large * v);
          p.set(x, y, 0.13 + 0.032 * Math.sin(v * 26 + u * 1.5) * serre);
        };
        const pli = (u, v) => new THREE.Color(tissu).offsetHSL(A.entre(-0.01, 0.01), 0, 0.075 * Math.sin(v * 26 + u * 1.5 + 0.8) + A.entre(-0.03, 0.03));
        r.couvrir(fn, tissu, { largeur: 0.05, longueur: 0.42, serre: 0.55, deborde: 0.01, penche: 0.2, poils: 6, inverser: s > 0, couleurPar: pli });
        r.couvrir(
          (u, v, p) => {
            fn(u, v, p);
            p.z -= 0.012;
          },
          new THREE.Color(tissu).multiplyScalar(0.55),
          { largeur: 0.07, longueur: 0.5, serre: 0.6, deborde: 0, inverser: s < 0, poils: 4 },
        );
        r.coup(
          [
            [s * (l / 2 + 0.28), h * 0.34, 0.1],
            [s * (l / 2 + 0.17), h * 0.31, 0.185],
            [s * (l / 2 + 0.07), h * 0.34, 0.15],
          ],
          [0, 0.1, 1],
          0.045,
          new THREE.Color(tissu).offsetHSL(-0.02, 0.1, -0.12),
          { leve: 0.012 },
        );
      });
      anims.push((t) => (pan.rotation.x = Math.sin(t * 0.7 + s) * 0.006));
    }
  }
  if (pluie) {
    // Gouttes : elles hésitent, puis filent.
    const gouttes = Array.from({ length: 34 }, (_, i) =>
      k.groupe(
        `goutte${i}`,
        (g) => {
          const t = A.entre(0.014, 0.034);
          g.coup(
            [
              [0, t, 0],
              [A.entre(-0.0015, 0.0015), t * 0.4, 0],
              [0, 0, 0],
            ],
            [0, 0, 1],
            A.entre(0.003, 0.0055),
            i % 3 ? '#eaf2f4' : '#90a7b6',
            { poils: 2, leve: 0.0008, valeur: CIEL },
          );
        },
        { ombre: false },
      ),
    );
    anims.push((t) =>
      gouttes.forEach((g, i) => {
        const x = t / (3 + hasard(i) * 4) + hasard(i, 7);
        const c = Math.floor(x);
        const u = x - c;
        const cote = hasard(i, 3) > 0.5 ? 1 : -1;
        const chute = Math.max(0, u - 0.35) / 0.65;
        g.position.set(cote * mix(0.07, l / 2 - 0.08, hasard(i, c)), h * mix(0.55, 0.95, hasard(i + 40, c)) - chute * chute * h * 0.8, 0.004);
        g.visible = g.position.y > 0.07;
      }),
    );
  }
  return anims.length ? (t) => anims.forEach((f) => f(t)) : null;
}
