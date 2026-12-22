// Mains et pieds. Chaque geste est une « main de rechange » sculptée.
// Main droite : origine au poignet, doigts vers -y, paume vers +z, pouce vers -x.
// La main gauche en est le miroir (corps.js).

import { teinte } from "../../moteur/matieres.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { memoriser } from "../../moteur/memoire.js";
import { rad } from "../../moteur/outils.js";

/** Gestes : flexion des doigts en degrés [base, milieu, bout], écart, pouce. */
export const GESTES = {
  detendue: { plis: [16, 22, 14], ecart: 2, pouce: [24, 18, 14] },
  tendue: { plis: [3, 5, 3], ecart: 7, pouce: [38, 8, 4] },
  tension: { plis: [-8, 26, 22], ecart: 14, pouce: [46, 14, 26] },
  prise: { plis: [58, 72, 44], ecart: 1, pouce: [30, 40, 38], oppose: 1 },
  poing: { plis: [78, 88, 55], ecart: 0, pouce: [18, 46, 42], oppose: 1 },
  pointe: { plis: [6, 8, 5], ecart: 3, pouce: [26, 26, 20], index: 1 },
};

/**
 *   doigts  nombre de doigts, pouce compris (5 pour un humain)
 *   age     0 à 1 : veines et articulations saillantes
 *   finesse 0.85 main fine, 1 normale, 1.15 large
 */
export function sculpterMain({
  peau = "#e8b896",
  geste = "detendue",
  doigts = 5,
  age = 0,
  finesse = 1,
  ongles = true,
  pas = 0.003,
} = {}) {
  return memoriser("main", [peau, geste, doigts, age, finesse, ongles, pas], () =>
    modelerMain(peau, geste, doigts, age, finesse, ongles, pas),
  );
}

function modelerMain(peau, geste, doigts, age, finesse, ongles, pas) {
  const c = teinte(peau);
  const rose = [c[0] * 0.98, c[1] * 0.88, c[2] * 0.86];
  const g = GESTES[geste];
  const F = finesse;
  const s = new Sculpture();

  // Poignet et paume
  s.capsule([0, 0.03, 0], [0, -0.012, 0], 0.0255 * F, 0.024 * F, { fondu: 0 });
  s.boite([0.001, -0.052, 0.0005], [0.037 * F, 0.04, 0.0125], 0.012, {
    fondu: 0.018,
  });
  // Talon et base du pouce
  s.ellipsoide([-0.021 * F, -0.034, 0.009], [0.017 * F, 0.03, 0.014], {
    fondu: 0.012,
  });
  s.ellipsoide([0.022 * F, -0.038, 0.008], [0.013 * F, 0.03, 0.011], {
    fondu: 0.012,
  });

  const n = doigts - 1;
  const longs = n === 4 ? [0.072, 0.08, 0.074, 0.058] : [0.078, 0.084, 0.07];
  const xs = n === 4 ? [-0.0285, -0.0095, 0.0095, 0.0275] : [-0.026, 0, 0.026];
  const ys = n === 4 ? [-0.088, -0.092, -0.089, -0.081] : [-0.088, -0.092, -0.086];
  const gros = (n === 4 ? 1 : 1.18) * F;
  const milieu = (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    const ec = rad((i - milieu) * g.ecart * (n === 4 ? 1 : 1.4));
    let plis = g.plis;
    if (g.index && i > 0) plis = [62, 78, 40];
    let y = ys[i];
    let z = 0;
    let x = xs[i] * F;
    let a = 0;
    const seg = [longs[i] * 0.47, longs[i] * 0.3, longs[i] * 0.23];
    const ray = [0.0092, 0.0083, 0.0076, 0.0066].map((r) => r * gros * (i === 3 && n === 4 ? 0.88 : 1));
    // Articulation de la main
    s.boule([x, y + 0.004, -0.0035], 0.0088 * gros * (1 + age * 0.12), {
      fondu: 0.008,
      teinte: age > 0.3 ? rose : null,
    });
    for (let k = 0; k < 3; k++) {
      a += rad(plis[k] + i * (geste === "detendue" ? 2.5 : 0));
      const L = seg[k];
      const nx = x + Math.sin(ec) * Math.cos(a) * L;
      const ny = y - Math.cos(ec) * Math.cos(a) * L;
      const nz = z + Math.sin(a) * L;
      s.capsule([x, y, z], [nx, ny, nz], ray[k], ray[k + 1], {
        fondu: k ? 0.0035 : 0.007,
        teinte: k === 2 ? rose : null,
      });
      if (age > 0.3 && k < 2)
        s.boule([nx, ny, nz - Math.cos(a) * 0.0015], ray[k + 1] * 1.16, {
          fondu: 0.004,
        });
      if (k === 2 && ongles) {
        // Ongle : petite plaque claire au dos du bout du doigt
        const mx = x + (nx - x) * 0.78;
        const my = y + (ny - y) * 0.78;
        const mz = z + (nz - z) * 0.78;
        s.ellipsoide(
          [mx, my + Math.sin(a) * -ray[3] * 0.62, mz - Math.cos(a) * ray[3] * 0.72],
          [0.0052 * gros, 0.0068, 0.0032],
          {
            rot: [-a, 0, 0],
            fondu: 0.0008,
            teinte: [Math.min(1, c[0] * 1.12 + 0.05), Math.min(1, c[1] * 1.12 + 0.05), Math.min(1, c[2] * 1.12 + 0.06)],
          },
        );
      }
      x = nx;
      y = ny;
      z = nz;
    }
  }

  // Pouce
  {
    const [e1, p2, p3] = g.pouce.map(rad);
    const op = g.oppose ? 1 : 0.35;
    let x = -0.024 * F;
    let y = -0.026;
    let z = 0.006;
    const seg = [0.04, 0.032, 0.026];
    const ray = [0.0125, 0.0105, 0.0098, 0.0078].map((r) => r * F * (n === 4 ? 1 : 1.12));
    let a = e1;
    let av = op * 0.55;
    for (let k = 0; k < 3; k++) {
      const L = seg[k];
      const nx = x - Math.sin(a) * Math.cos(av) * L;
      const ny = y - Math.cos(a) * Math.cos(av) * L;
      const nz = z + Math.sin(av) * L;
      s.capsule([x, y, z], [nx, ny, nz], ray[k], ray[k + 1], {
        fondu: k ? 0.004 : 0.012,
        teinte: k === 2 ? rose : null,
      });
      x = nx;
      y = ny;
      z = nz;
      a -= (k ? p3 : p2) * (g.oppose ? 0.95 : 0.5);
      av += op * (k ? 0.25 : 0.4);
    }
  }

  if (age > 0.3) {
    // Veines saillantes et tendons
    const veine = [c[0] * 0.72, c[1] * 0.74, c[2] * 0.86];
    const trace = (pts, r) =>
      s.cordon(
        pts.map(([x, y, k = 1]) => [x * F, y, -0.0118, r * k]),
        { fondu: 0.003, teinte: veine },
      );
    const r = 0.0031 * age;
    trace(
      [
        [0.004, 0.02],
        [0.0, -0.012],
        [-0.012, -0.034],
        [-0.017, -0.06],
        [-0.021, -0.082, 0.7],
      ],
      r,
    );
    trace(
      [
        [0.0, -0.012],
        [0.009, -0.03],
        [0.004, -0.052],
        [0.001, -0.08, 0.7],
      ],
      r,
    );
    trace(
      [
        [0.009, -0.03],
        [0.022, -0.046],
        [0.02, -0.074, 0.7],
      ],
      r * 0.9,
    );
    trace(
      [
        [-0.012, -0.034],
        [0.004, -0.052],
      ],
      r * 0.8,
    );
  }

  return s.mailler({ pas, teinte: c, nettete: 0.0022, lissage: 0.004 });
}

/** Pied gauche : origine à la cheville, semelle vers -y, orteils vers +z. */
export function sculpterPied({
  peau = "#e8b896",
  orteils = 5,
  finesse = 1,
  pas = orteils === 5 ? 0.0036 : 0.0026,
} = {}) {
  return memoriser("pied", [peau, orteils, finesse, pas], () => modelerPied(peau, orteils, finesse, pas));
}

function modelerPied(peau, orteils, finesse, pas) {
  const c = teinte(peau);
  const rose = [c[0] * 0.98, c[1] * 0.88, c[2] * 0.86];
  const F = finesse;
  const s = new Sculpture();
  s.capsule([0, 0.045, -0.002], [0, -0.005, 0], 0.031 * F, 0.034 * F, { fondu: 0 });
  s.ellipsoide([0, -0.05, -0.032], [0.031 * F, 0.03, 0.034], { fondu: 0.025 });
  s.capsule([0, -0.018, 0.012], [0.002, -0.058, 0.115], 0.033 * F, 0.021, { fondu: 0.028 });
  s.ellipsoide([0.004, -0.064, 0.106], [0.044 * F, 0.016, 0.034], { fondu: 0.02 });
  s.ellipsoide([-0.024 * F, -0.052, 0.045], [0.013, 0.014, 0.035], { fondu: 0.018, creux: true });
  s.boule([0.031 * F, -0.004, -0.004], 0.011, { fondu: 0.012 });
  s.boule([-0.032 * F, 0.002, 0.002], 0.0115, { fondu: 0.012 });
  for (let i = 0; i < orteils; i++) {
    const u = i / (orteils - 1);
    const gros = i === 0 ? 0.0132 : 0.0092 - 0.0016 * u;
    const humain = orteils === 5;
    const e = humain ? 1 : 1.12;
    const x = (humain ? -0.031 + 0.066 * Math.pow(u, 0.82) : -0.037 + 0.078 * u) * F;
    const z = 0.138 - 0.026 * u * u - 0.004 * u;
    const L = (i === 0 ? 0.03 : 0.022 - 0.006 * u) * (humain ? 1 : 1.35);
    s.capsule([x, -0.066, z - 0.014], [x * 1.04, -0.0695, z + L], gros * 0.92 * e, gros * 0.86 * e, {
      fondu: humain ? 0.006 : 0.0025,
      teinte: rose,
    });
  }
  return s.mailler({ pas, teinte: c, nettete: 0.003, lissage: orteils === 5 ? 0.004 : 0.002 });
}
