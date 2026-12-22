import * as THREE from 'three';
import { ton as nuance } from '../../../moteur/couleurs.js';
import { courbe, lisse, mix } from '../../../moteur/geo.js';
import { hasard } from '../../../moteur/mouvement.js';

const TETE = [0, 2.17, 2.0];
const INCLINE = [0.16, 0, 0];

/**
 * Dromadaire peint : de grosses masses brossées dans le sens du poil, une laine plus longue sur la bosse et l'encolure.
 * Une peinture ne devient jamais noire : la robe tourne du brun au bleu nuit.
 */
export default function dromadairePeinture(k, { robe, tapis, vent }) {
  const A = k.alea;
  const ton = (dl, dh = 0) => nuance(robe, dl, 0.03, dh);
  const poil = [ton(0), ton(0.035, 0.02), ton(-0.03), ton(0.07, -0.06), ton(0.02, 0.05)];
  const pelage = { largeur: 0.06, longueur: 0.26, poils: 5, couleurPar: () => A.choix(poil) };
  const masse = (rx, ry, rz, pos, o = {}) => k.rond(rx, ry, rz, pos, robe, { ...pelage, ...o });

  // Tronc : poitrail profond, ventre remonté, croupe.
  masse(0.36, 0.42, 0.56, [0, 1.5, 0.3]);
  masse(0.39, 0.4, 0.62, [0, 1.52, -0.28]);
  masse(0.33, 0.37, 0.42, [0, 1.5, -0.76]);
  masse(0.27, 0.36, 0.34, [0, 1.4, 0.72]);
  // Bosse, en dôme penché.
  k.couvrir(
    (u, v, p) => {
      const a = u * Math.PI * 2;
      const r = Math.cos((v * Math.PI) / 2) ** 0.8;
      p.set(0.24 * r * Math.sin(a), 1.76 + 0.46 * Math.sin((v * Math.PI) / 2), -0.22 + 0.43 * r * Math.cos(a) - 0.05 * v);
    },
    robe,
    { ...pelage, largeur: 0.08, longueur: 0.2, boucle: true, inverser: false },
  );
  k.rond(0.21, 0.4, 0.38, [0, 1.76, -0.23], robe, { ...pelage });

  // Encolure en col de cygne, tête portée haut.
  const epais = (t) => mix(0.27, 0.125, lisse(0, 0.7, t));
  const cou = [
    [0, 1.46, 0.76],
    [0, 1.2, 1.12],
    [0, 1.13, 1.48],
    [0, 1.38, 1.8],
    [0, 1.78, 1.9],
    [0, 2.1, 1.95],
  ];
  k.tige(cou, epais, robe, { tours: 15, longueur: 0.34, seg: 30, pas: 0.045, couleurPar: () => A.choix(poil) });
  k.en(TETE, INCLINE, 1.32, () => {
    k.rond(0.105, 0.115, 0.17, [0, 0.01, 0.02], robe, { ...pelage, largeur: 0.045, longueur: 0.11 });
    k.rond(0.078, 0.078, 0.19, [0, -0.045, 0.24], robe, { ...pelage, largeur: 0.036, longueur: 0.1 });
    // Museau fendu, lèvre pendante.
    k.rond(0.07, 0.05, 0.07, [0, -0.06, 0.4], ton(0.09, -0.05), { largeur: 0.028, longueur: 0.07 });
    k.rond(0.055, 0.035, 0.07, [0, -0.115, 0.34], ton(0.05, -0.04), { largeur: 0.026, longueur: 0.07 });
    for (const s of [-1, 1]) {
      k.coup(
        [
          [s * 0.03, -0.035, 0.462],
          [s * 0.05, -0.028, 0.445],
          [s * 0.062, -0.034, 0.42],
        ],
        [s * 0.6, 0.3, 0.7],
        0.012,
        '#0f0b12',
        { poils: 2, leve: 0.006 },
      );
      // Œil sombre sous une paupière lourde, une seule touche de lumière.
      k.rond(0.02, 0.026, 0.03, [s * 0.09, 0.035, 0.1], '#1a0f0c', { largeur: 0.012, longueur: 0.03, charge: 0.3 });
      k.coup(
        [
          [s * 0.108, 0.05, 0.085],
          [s * 0.112, 0.052, 0.097],
        ],
        [s, 0.3, 0.2],
        0.01,
        '#f6e7c6',
        { poils: 1, leve: 0.006, valeur: 0.4 },
      );
      k.tige(
        [
          [s * 0.085, 0.075, 0.06],
          [s * 0.112, 0.072, 0.105],
          [s * 0.098, 0.05, 0.145],
        ],
        0.014,
        ton(0.05),
        { tours: 4, longueur: 0.05 },
      );
      k.en([s * 0.088, 0.095, -0.06], [-0.5, 0, -s * 0.75], () => k.rond(0.026, 0.036, 0.014, [0, 0.026, 0], ton(0.04), { largeur: 0.022, longueur: 0.05 }));
    }
  });

  // Jambes longues, genoux et jarrets noueux, pieds larges.
  const jambe = (pts, r) => {
    k.tige(pts, (t) => r * mix(1.55, 0.72, lisse(0, 0.5, t)) * (1 + 0.42 * Math.exp(-(((t - 0.54) / 0.06) ** 2))), robe, {
      tours: 12,
      longueur: 0.46,
      seg: 28,
      pas: 0.05,
      penche: 0.5,
      couleurPar: () => A.choix(poil),
    });
    const [x, , z] = pts.at(-1);
    k.rond(0.1, 0.055, 0.14, [x, 0.05, z + 0.05], ton(0.03), { largeur: 0.04, longueur: 0.1, e1: 0.8 });
  };
  for (const s of [-1, 1]) {
    jambe(
      [
        [s * 0.2, 1.42, 0.62],
        [s * 0.22, 1.05, 0.6],
        [s * 0.21, 0.7, 0.63],
        [s * 0.21, 0.36, 0.58],
        [s * 0.21, 0.07, 0.6],
      ],
      0.085,
    );
    jambe(
      [
        [s * 0.2, 1.45, -0.78],
        [s * 0.23, 1.08, -0.62],
        [s * 0.22, 0.72, -0.86],
        [s * 0.21, 0.38, -0.84],
        [s * 0.21, 0.07, -0.8],
      ],
      0.095,
    );
    masse(0.14, 0.32, 0.24, [s * 0.2, 1.36, -0.72]);
    masse(0.13, 0.3, 0.2, [s * 0.2, 1.34, 0.56]);
  }

  // Laine : longues mèches sur la bosse, sous l'encolure et aux épaules.
  const meche = (x, y, z, n, l, large) =>
    k.coup(
      [
        [x, y, z],
        [x + n[0] * 0.02 + A.entre(-0.02, 0.02), y - l * 0.5, z + A.entre(-0.03, 0.02)],
        [x + n[0] * 0.03 + A.entre(-0.03, 0.03), y - l, z + A.entre(-0.05, 0.03)],
      ],
      n,
      large,
      A.choix(poil),
      { poils: 4, leve: A.entre(0.012, 0.03) },
    );
  for (let i = 0; i < 46; i++) {
    const a = A.entre(0, Math.PI * 2);
    const v = A.entre(0.1, 0.95);
    const r = Math.cos((v * Math.PI) / 2) ** 0.8;
    meche(
      0.25 * r * Math.sin(a),
      1.8 + 0.44 * Math.sin((v * Math.PI) / 2),
      -0.23 + 0.44 * r * Math.cos(a),
      [Math.sin(a), 0.4, Math.cos(a)],
      A.entre(0.1, 0.2),
      A.entre(0.04, 0.07),
    );
  }
  const ligne = courbe(cou);
  const q = new THREE.Vector3();
  const tan = new THREE.Vector3();
  for (let i = 0; i < 40; i++) {
    const t = A.entre(0.08, 0.86);
    ligne.getPointAt(t, q);
    ligne.getTangentAt(t, tan);
    const r = epais(t) * 0.96;
    const a = A.entre(-0.9, 0.9);
    // Dessous de l'encolure : à l'opposé de la nuque, dans le plan de la courbe.
    const n = [Math.sin(a), -tan.z * Math.cos(a), tan.y * Math.cos(a)];
    meche(q.x + n[0] * r, q.y + n[1] * r, q.z + n[2] * r, n, A.entre(0.12, 0.26), A.entre(0.035, 0.06));
  }

  // Tapis de selle drapé de part et d'autre de la bosse, bordé d'or et de franges.
  const or = '#dba43c';
  const pan = (u, v, p) => {
    const a = (v * 2 - 1) * 1.5;
    const z = mix(-0.86, 0.42, u);
    const surBosse = Math.exp(-(((z + 0.22) / 0.3) ** 2));
    const r = 0.44 + 0.012 * Math.sin(z * 14);
    p.set(Math.sin(a) * r * 1.02, 1.5 + Math.cos(a) * (0.42 + 0.02) + surBosse * 0.05 * Math.cos(a), z);
  };
  k.couvrir(pan, tapis, { largeur: 0.085, longueur: 0.3, poils: 6, pas: 0.04, charge: 3, v0: 0.02, v1: 0.33, couleurPar: () => A.choix([tapis, '#8c1c2c', '#b83232', '#9c2030']) });
  k.couvrir(pan, tapis, { largeur: 0.085, longueur: 0.3, poils: 6, pas: 0.04, charge: 3, v0: 0.67, v1: 0.98, couleurPar: () => A.choix([tapis, '#8c1c2c', '#b83232', '#9c2030']) });
  const lire = (u, v) => {
    const p = new THREE.Vector3();
    pan(u, v, p);
    return p;
  };
  for (const s of [0, 1]) {
    const n = [s ? 1 : -1, 0.1, 0];
    const filet = (v, large, c, leve) =>
      k.coup(
        Array.from({ length: 9 }, (_, i) => lire(i / 8, s ? v : 1 - v)),
        n,
        large,
        c,
        { poils: 3, leve, varie: 0.4 },
      );
    filet(0.95, 0.045, or, 0.022);
    filet(0.89, 0.018, '#f2d28a', 0.024);
    filet(0.8, 0.03, '#1f4c6b', 0.02);
    for (let i = 0; i < 26; i++) {
      const p = lire((i + 0.5) / 26, s ? 0.985 : 0.015);
      k.coup(
        [p.clone(), p.clone().add({ x: 0, y: -0.06, z: A.entre(-0.008, 0.008) }), p.clone().add({ x: (s ? 1 : -1) * 0.006, y: -A.entre(0.1, 0.14), z: A.entre(-0.015, 0.015) })],
        n,
        0.022,
        i % 4 ? or : '#8c1c2c',
        {
          poils: 2,
          leve: 0.018,
        },
      );
    }
  }
  // Selle de bois et de cuir devant la bosse.
  k.en([0, 1.93, 0.2], [-0.12, 0, 0], () => {
    k.rond(0.17, 0.06, 0.16, [0, 0.02, 0], '#7b4526', { largeur: 0.05, longueur: 0.14 });
    k.tige(
      [
        [0, 0.02, 0.14],
        [0, 0.16, 0.17],
        [0, 0.25, 0.14],
      ],
      (t) => 0.028 - 0.012 * t,
      '#a8662f',
      { tours: 5, longueur: 0.1 },
    );
  });

  // Sangles : poitrail, sous-ventrière, têtière. Des bandes rouges rehaussées d'or.
  const sangle = (pts, large, normale) => {
    k.coup(pts, normale, large, tapis, { poils: 5, leve: 0.02, varie: 0.4, franc: 1 });
    k.coup(pts, normale, large * 0.34, or, { poils: 2, leve: 0.03, varie: 0.4, franc: 1 });
  };
  const anneau = (t, r, large, a0 = 0, a1 = Math.PI * 2) => {
    ligne.getPointAt(t, q);
    ligne.getTangentAt(t, tan);
    const b = new THREE.Vector3(0, -tan.z, tan.y);
    const pts = [];
    const nor = [];
    for (let i = 0; i <= 14; i++) {
      const a = mix(a0, a1, i / 14);
      const n = new THREE.Vector3(Math.sin(a), 0, 0).addScaledVector(b, Math.cos(a));
      nor.push(n);
      pts.push(q.clone().addScaledVector(n, r));
    }
    sangle(pts, large, nor);
    return { pts, nor };
  };
  const collier = anneau(0.3, 0.215, 0.07);
  anneau(0.52, 0.165, 0.045);
  for (const s of [-1, 1])
    sangle(
      [
        [s * 0.385, 1.64, 0.42],
        [s * 0.365, 1.52, 0.68],
        [s * 0.3, 1.33, 0.92],
        [s * 0.17, 1.12, 1.1],
      ],
      0.05,
      [s * 0.8, 0.1, 0.55],
    );
  k.en(TETE, INCLINE, 1.32, () => {
    for (const [z, r] of [
      [0.27, 0.088],
      [0.02, 0.122],
    ]) {
      const pts = [];
      const nor = [];
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        nor.push([Math.sin(a), Math.cos(a), 0]);
        pts.push([Math.sin(a) * r, Math.cos(a) * r * 0.98 - (z > 0.1 ? 0.045 : 0), z]);
      }
      k.coup(pts, nor, 0.026, tapis, { poils: 3, leve: 0.012, franc: 1 });
    }
    for (const s of [-1, 1])
      k.coup(
        [
          [s * 0.12, 0, 0.02],
          [s * 0.108, -0.03, 0.15],
          [s * 0.088, -0.045, 0.27],
        ],
        [s, 0, 0],
        0.024,
        tapis,
        { poils: 3, leve: 0.012, franc: 1 },
      );
  });

  // Ce que le vent agite : grelots pendus au collier et au poitrail, pompons rouges, queue.
  const pendus = [];
  const pendre = (nom, pos, fn, force = 1) => pendus.push({ g: k.groupe(nom, fn, { pos }), force });
  const grelot = (r) => (g) => {
    g.coup(
      [
        [0, 0, 0.004],
        [0, -0.03, 0.004],
        [0, -0.055, 0.004],
      ],
      [0, 0, 1],
      0.014,
      tapis,
      { poils: 2, leve: 0 },
    );
    g.rond(r, r, r, [0, -0.055 - r, 0], '#e3ae3f', { largeur: r * 0.62, longueur: r * 1.7, charge: 0.4 });
    g.coup(
      [-1, 0, 1].map((x) => [x * r * 0.72, -0.055 - r * 1.35 - Math.abs(x) * -0.004, r * Math.cos(x * 0.8) * 0.93]),
      [0, -0.3, 1],
      r * 0.28,
      '#5c3413',
      { poils: 2, leve: 0.006 },
    );
    g.coup(
      [
        [-r * 0.45, -0.055 - r * 0.42, r * 0.76],
        [-r * 0.15, -0.055 - r * 0.3, r * 0.86],
      ],
      [-0.3, 0.5, 0.8],
      r * 0.32,
      '#fff0c0',
      { poils: 1, leve: 0.006, valeur: 0.35 },
    );
  };
  collier.pts.forEach((p, i) => {
    if (i === 14 || collier.nor[i].y > 0.75) return;
    const n = collier.nor[i];
    pendre(`grelot${i}`, [p.x + n.x * 0.035, p.y + n.y * 0.035 - 0.02, p.z + n.z * 0.035], grelot(0.036 + 0.008 * (i % 2)));
  });
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) / 4;
      pendre(`grelot${s}${i}`, [s * mix(0.4, 0.22, t), mix(1.6, 1.16, t), mix(0.5, 1.08, t)], grelot(0.034));
    }
  const pompon = (l) => (g) => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      g.coup(
        [
          [0, 0, 0],
          [Math.sin(a) * 0.016, -l * 0.5, Math.cos(a) * 0.016],
          [Math.sin(a) * 0.024, -l, Math.cos(a) * 0.024],
        ],
        [Math.sin(a), 0, Math.cos(a)],
        0.02,
        i % 3 ? '#b02a30' : '#dba43c',
        { poils: 2, leve: 0.004 },
      );
    }
  };
  for (const s of [-1, 1]) {
    pendre(`pompon${s}`, [s * 0.125, 2.06, 2.36], pompon(0.18));
    pendre(`gland${s}`, [s * 0.43, 1.42, 0.38], pompon(0.24));
  }
  pendre(
    'queue',
    [0, 1.56, -1.14],
    (g) => {
      g.tige(
        [
          [0, 0, 0],
          [0, -0.2, -0.07],
          [0, -0.52, -0.05],
        ],
        (t) => 0.034 - 0.014 * t,
        robe,
        { tours: 4, longueur: 0.16 },
      );
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        g.coup(
          [
            [Math.sin(a) * 0.014, -0.46, -0.05 + Math.cos(a) * 0.014],
            [Math.sin(a) * 0.036, -0.6, -0.05 + Math.cos(a) * 0.036],
            [Math.sin(a) * 0.016, -0.8, -0.05 + Math.cos(a) * 0.016],
          ],
          [Math.sin(a), 0, Math.cos(a)],
          0.03,
          g.alea.choix(poil),
          { poils: 3, leve: 0.004 },
        );
      }
    },
    0.35,
  );
  if (!vent) return null;
  // Le vent souffle en rafales : les grelots penchent, reviennent et tintent chacun à son rythme.
  return (t) => {
    const rafale = 0.55 + 0.45 * Math.sin(t * 0.9);
    pendus.forEach(({ g, force }, i) => {
      const f = 5.2 + 2.4 * hasard(i);
      const a = vent * force * rafale;
      g.rotation.z = a * (0.22 + 0.3 * Math.sin(t * f + i * 1.7));
      g.rotation.x = a * 0.24 * Math.sin(t * f * 0.83 + i * 2.9);
    });
  };
}
