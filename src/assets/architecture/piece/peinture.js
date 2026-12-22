import * as THREE from 'three';
import { bruit } from '../../../moteur/bruit.js';
import { ton as nuance } from '../../../moteur/couleurs.js';
import { boite, mix, placer } from '../../../moteur/geo.js';

/** Pièce peinte : murs brossés large, plus sombres vers les coins ; plancher peint lame par lame. */
export default function piecePeinture(k, { largeur: L, profondeur: P, hauteur: H, murs, plafond, mur, soubassement, bois, ouverture, nuances }) {
  const A = k.alea;
  // Des écarts francs font vibrer un mur clair, mais tombent au noir sur une couleur sombre.
  const teinte = nuances === 'douces' ? nuance : (couleur, dl, ds = 0, dh = 0) => new THREE.Color(couleur).offsetHSL(dh, ds, dl);

  // Plancher : lames de 14 cm, chacune dans son bois, peintes dans leur longueur.
  k.fond(placer(boite(L, 0.06, P, 0.01, { coin: 1 }), [0, -0.034, 0]), bois, { force: 0.5 });
  const lame = 0.14;
  const n = Math.round(P / lame);
  for (let i = 0; i < n; i++) {
    const z = -P / 2 + ((i + 0.5) * P) / n;
    const c = teinte(bois, A.entre(-0.055, 0.05), A.entre(-0.05, 0.05), A.entre(-0.012, 0.012));
    k.couvrir((u, v, p) => p.set((u - 0.5) * L, 0, z + (v - 0.5) * (P / n)), c, {
      largeur: lame * 0.62,
      longueur: 0.75,
      deborde: 0.01,
      inverser: true,
      poils: 6,
      penche: 0.12,
      varie: 0.6,
    });
    k.coup(
      [
        [-L / 2, 0.001, z + P / n / 2],
        [0, 0.001, z + P / n / 2 + A.entre(-0.004, 0.004)],
        [L / 2, 0.001, z + P / n / 2],
      ],
      [0, 1, 0],
      0.011,
      teinte(bois, -0.24, 0.05),
      { poils: 2, leve: 0.009, varie: 0.4 },
    );
    // Abouts de lames et veines claires.
    for (let j = 0; j < 3; j++) {
      const x = A.entre(-L / 2, L / 2);
      if (j === 0)
        k.coup(
          [
            [x, 0.001, z - lame * 0.46],
            [x, 0.001, z],
            [x, 0.001, z + lame * 0.46],
          ],
          [0, 1, 0],
          0.01,
          teinte(bois, -0.22),
          { poils: 2, leve: 0.009 },
        );
      else
        k.coup(
          [
            [x, 0.001, z],
            [x + 0.16, 0.001, z + A.entre(-0.012, 0.012)],
            [x + A.entre(0.25, 0.45), 0.001, z],
          ],
          [0, 1, 0],
          A.entre(0.012, 0.026),
          teinte(bois, A.entre(0.08, 0.15), 0.04),
          { poils: 3, leve: 0.005 },
        );
    }
  }

  if (plafond) {
    // Il déborde sur l'épaisseur des murs : aucun jour ne doit filer par les angles.
    k.fond(placer(boite(L + 0.3, 0.08, P + 0.3, 0.01, { coin: 1 }), [0, H + 0.038, 0]), '#e8dcc2', { force: 0.6 });
    k.couvrir((u, v, p) => p.set((u - 0.5) * L, H, (v - 0.5) * P), '#e8dcc2', { largeur: 0.2, longueur: 0.8, deborde: 0, poils: 8, penche: 0.5, varie: 0.6 });
  }

  const cotes = {
    fond: { longueur: L, place: (a, y, p) => p.set(a, y, -P / 2), n: [0, 0, 1], rot: 0 },
    gauche: { longueur: P, place: (a, y, p) => p.set(-L / 2, y, -a), n: [1, 0, 0], rot: Math.PI / 2 },
    droite: { longueur: P, place: (a, y, p) => p.set(L / 2, y, a), n: [-1, 0, 0], rot: -Math.PI / 2 },
  };
  for (const nom of murs) {
    const { longueur: W, place, rot } = cotes[nom];
    // Un mur percé se découpe en quatre panneaux autour du trou.
    const o = ouverture?.mur === nom ? ouverture : null;
    const panneaux = o
      ? [
          [-W / 2, o.a - o.l / 2, 0, H],
          [o.a + o.l / 2, W / 2, 0, H],
          [o.a - o.l / 2, o.a + o.l / 2, 0, o.y],
          [o.a - o.l / 2, o.a + o.l / 2, o.y + o.h, H],
        ]
      : [[-W / 2, W / 2, 0, H]];
    const e = 0.12;
    for (const [a0, a1, y0, y1] of panneaux) {
      if (a1 - a0 < 0.02 || y1 - y0 < 0.02) continue;
      const [f0, f1] = [a0 - (a0 === -W / 2 ? e : 0), a1 + (a1 === W / 2 ? e : 0)];
      const c = place((f0 + f1) / 2, (y0 + y1) / 2, new THREE.Vector3());
      const g = boite(f1 - f0, y1 - y0 + 0.01, e, 0.004, { coin: 1 });
      g.translate(0, 0, -e / 2 - 0.004);
      placer(g, c.toArray(), [0, rot, 0]);
      k.fond(g, mur, { force: 0.6, voile: 0.25 });
      const bas = Math.min(y1, 0.92);
      const zones = [];
      if (y0 < 0.92) zones.push([y0, bas, soubassement, 0.13, 0.5]);
      if (y1 > 0.92) zones.push([Math.max(y0, 0.92), y1, mur, 0.19, 0.72]);
      for (const [b0, b1, couleur, brosse, longueur] of zones) {
        // Grandes touches verticales serrées, puis quelques reprises ton sur ton qui font vibrer la surface.
        const ton = (a, y) => {
          const coin = Math.min(1, Math.min(a + W / 2, W / 2 - a) / 0.9);
          const nuage = bruit(a * 1.3 + 7, y * 1.6);
          return teinte(couleur, mix(-0.06, 0.01, coin) + 0.03 * (y / H) + 0.05 * nuage + A.entre(-0.014, 0.014), 0.03 * nuage, 0.012 * nuage);
        };
        k.couvrir((u, v, p) => place(mix(a0, a1, v), mix(b0, b1, u), p), couleur, {
          largeur: brosse,
          longueur,
          serre: 0.56,
          deborde: 0.006,
          poils: 8,
          penche: 0.9,
          varie: 0.45,
          inverser: true,
          couleurPar: (u, v) => ton(mix(a0, a1, v), mix(b0, b1, u)),
        });
        const reprises = Math.round(((a1 - a0) * (b1 - b0)) / 0.2);
        for (let i = 0; i < reprises; i++) {
          const [a, y] = [A.entre(a0 + 0.12, a1 - 0.12), A.entre(b0 + 0.1, b1 - 0.1)];
          const [l, pente] = [A.entre(0.1, 0.26), A.entre(0.9, 2.4) * A.signe()];
          const pts = [-1, 0, 1].map((s) =>
            place(Math.min(a1, Math.max(a0, a + (s * l) / 2)), Math.min(b1, Math.max(b0, y + (s * l * pente) / 2 + (s ? 0 : 0.012))), new THREE.Vector3()),
          );
          k.coup(pts, cotes[nom].n, A.entre(0.07, 0.15), ton(a, y).offsetHSL(0, 0, A.entre(-0.012, 0.022)), { poils: 7, leve: A.entre(0.002, 0.005), varie: 0.4 });
        }
      }
      // Cimaise et plinthe : les filets passent franchement devant la grande touche qu'ils soulignent.
      const moulure = (y, l, couleur, leve) =>
        k.coup(
          Array.from({ length: 7 }, (_, i) => place(mix(a0, a1, i / 6), y, new THREE.Vector3())),
          cotes[nom].n,
          l,
          couleur,
          { poils: 4, leve, varie: 0.5, franc: 0.8 },
        );
      if (y0 < 0.92 && y1 > 0.92) {
        moulure(0.935, 0.06, teinte(mur, 0.16), 0.022);
        moulure(0.9, 0.022, teinte(soubassement, -0.12), 0.01);
      }
      if (y0 === 0) {
        moulure(0.055, 0.11, teinte(mur, 0.12), 0.01);
        moulure(0.118, 0.018, teinte(mur, 0.24), 0.022);
        moulure(0.006, 0.02, teinte(bois, -0.26), 0.022);
      }
    }
  }
}
