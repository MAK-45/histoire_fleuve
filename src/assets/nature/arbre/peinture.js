import * as THREE from 'three';
import { bruit } from '../../../moteur/bruit.js';
import { borne, ellipsoide, lisse, mix, placer, tournage, tube } from '../../../moteur/geo.js';

const ESPECES = {
  pin: { H: 62, R: 0.62, haut: 0.94, ecorce: ['#a95a3c', '#bd6f4c', '#8e4732', '#cb8562', '#7a3c2c'], feuilles: ['#2f6a45', '#3c7d4d', '#27573d', '#4f9058', '#5fa060'] },
  inconnu: { H: 100, R: 2.1, haut: 0.95, ecorce: ['#2c2829', '#3b3434', '#221f22', '#4a4242', '#574b49'], feuilles: ['#3f9a4a', '#53ad54', '#33863f', '#6bbd5f'] },
  chene: { H: 24, R: 0.6, haut: 0.7, ecorce: ['#6d5a48', '#7f6a53', '#584838', '#91795f'], feuilles: ['#4f8f3f', '#63a34a', '#417c37', '#7bb557', '#8dc265'] },
  sapin: { H: 38, R: 0.45, haut: 0.98, ecorce: ['#64503f', '#77604b', '#4f3f33'], feuilles: ['#1f5648', '#2a6853', '#184840', '#377a5f'] },
  araucaria: { H: 34, R: 0.5, haut: 0.97, ecorce: ['#756458', '#88766a', '#5f5047'], feuilles: ['#2f7345', '#3f8650', '#255f3b', '#55985a'] },
};

/** Un arbre : le tronc d'abord, par tronçons de plus en plus larges de touche, puis ses branches et son feuillage. */
export default function arbrePeinture(k, { espece, finesse: f }) {
  const A = k.alea;
  const E = ESPECES[espece];
  const { H, R } = E;
  const noueux = espece === 'inconnu' ? 1 : 0;
  const cime = H * E.haut;
  const rayon = (y) => R * (0.12 + 0.88 * (1 - borne(y / cime)) ** (espece === 'sapin' ? 1.5 : 0.8)) * (1 + (noueux ? 0.55 : 0.4) * Math.exp(-y / (R * 1.6)));
  const ecart = (y, a) => rayon(y) * (1 + (noueux ? 0.2 : 0.05) * bruit(Math.cos(a) * 1.7 + 3, Math.sin(a) * 1.7 + y * (noueux ? 0.35 : 0.8)));
  const tronc = (y, a) => [Math.cos(a) * ecart(y, a), y, Math.sin(a) * ecart(y, a)];

  const etages = [0, 0.5, 1.2, 2.2, 3.6, 5.5, 8, 11, 15, 20, 26, 33, 41, 50, 60, 70, 80, 90].filter((y) => y < cime);
  etages.push(cime);
  k.fond(tournage([[0, -0.3], ...etages.map((y) => [rayon(y) * (noueux ? 0.8 : 0.88), y]), [0, cime + 0.2]], 20), E.ecorce[2]);
  for (const [y0, y1, large, long] of [
    [-0.1, 4.5, 0.075, 0.5],
    [4.5, 13, 0.17, 1.3],
    [13, cime, 0.42, 3.4],
  ])
    k.couvrir((u, v, p) => p.set(...tronc(mix(y0, Math.min(y1, cime), u), v * Math.PI * 2)), E.ecorce[0], {
      largeur: large * f * (noueux ? 1.7 : 1),
      longueur: long * f,
      deborde: long * 0.45,
      pas: long / 3,
      poils: 3,
      varie: 0.8,
      charge: noueux ? 4 : 2,
      couleurPar: () => A.choix(E.ecorce),
    });
  // Plaques et crevasses, là où l'on s'approche.
  if (f < 2)
    for (let i = 0; i < 260; i++) {
      const [a, y] = [A() * Math.PI * 2, A() ** 1.5 * 6];
      const l = A.entre(0.08, 0.26) * (noueux ? 1.8 : 1);
      const pts = [-1, 0, 1].map((s) => tronc(Math.max(0, y + s * l), a + s * 0.02));
      k.coup(pts, [Math.cos(a), 0, Math.sin(a)], A.entre(0.02, 0.05), A.chance(0.6) ? E.ecorce[2] : E.ecorce[3], { poils: 2, leve: 0.02, valeur: A.chance(0.6) ? -0.25 : 0.12 });
    }

  const branche = (y, a, L, monte, r) => {
    const pts = [0, 0.35, 0.7, 1].map((s) => {
      const d = ecart(y, a) * 0.6 + L * s;
      return [Math.cos(a + 0.12 * s) * d, y + monte * L * (s - 0.35 * s * s) + (noueux ? 0.5 * Math.sin(s * 5 + a) : 0), Math.sin(a + 0.12 * s) * d];
    });
    k.fond(
      tube(pts, (t) => r * (1 - 0.75 * t), { segL: 6, segR: 5, boutK: 1 }),
      E.ecorce[2],
      { force: 0.85 },
    );
    for (let i = 0; i < 2; i++)
      k.coup(
        pts.map(([x, h, z], j) => [x, h + (i ? r * (1 - 0.2 * j) : 0), z]),
        i ? [0, 1, 0] : [Math.sin(a), 0, -Math.cos(a)],
        r * 1.3,
        A.choix(E.ecorce),
        { poils: 2 },
      );
    return pts;
  };
  /** Un bouquet de feuillage : un volume sombre, puis des touches tout autour, claires sur le dessus. */
  const bouquet = (x, y, z, r, plat, n) => {
    k.fond(placer(ellipsoide(r * 0.82, r * 0.82 * plat, r * 0.82, { nu: 10, nv: 7 }), [x, y, z]), E.feuilles[2], { voile: 0.08 });
    for (let i = 0; i < (n * 1.9) / Math.sqrt(f); i++) {
      const v = A.entre(-1, 1);
      const a = A() * Math.PI * 2;
      const c = Math.sqrt(1 - v * v);
      const d = [Math.cos(a) * c, v, Math.sin(a) * c];
      const l = r * A.entre(0.22, 0.42);
      const t = [-Math.sin(a), A.entre(-0.5, 0.3), Math.cos(a)];
      const m = r * A.entre(0.86, 1.06);
      k.coup(
        [-1, 0, 1].map((s) => [x + d[0] * m + t[0] * s * l, y + d[1] * m * plat + t[1] * s * l * plat, z + d[2] * m + t[2] * s * l]),
        d,
        r * A.entre(0.26, 0.42) * f ** 0.3,
        new THREE.Color(A.choix(E.feuilles)).offsetHSL(0, 0, 0.05 * v),
        { poils: 3, leve: 0.01, valeur: 0.12 * v },
      );
    }
  };

  if (espece === 'pin') {
    for (let i = 0; i < 46; i++) {
      const s = i / 45;
      const [y, a] = [mix(H * 0.5, H * 0.95, s), i * 2.4 + A.entre(-0.3, 0.3)];
      const L = mix(8.4, 1.4, s ** 1.3) * A.entre(0.75, 1.05);
      const p = branche(y, a, L, 0.22, 0.2 * (1 - 0.6 * s)).at(-1);
      bouquet(p[0], p[1] + 0.4, p[2], mix(2.5, 1.4, s), 0.55, 26);
    }
    bouquet(0, H * 0.97, 0, 1.6, 0.9, 24);
  } else if (espece === 'chene') {
    for (let i = 0; i < 26; i++) {
      const [a, s] = [i * 2.4, (i + 0.5) / 26];
      const L = 7.4 * Math.sqrt(Math.sin(Math.PI * mix(0.2, 0.95, s)));
      const p = branche(mix(H * 0.3, H * 0.66, s), a, L * 0.75, 0.55, 0.22).at(-1);
      bouquet(p[0], p[1] + 0.8, p[2], A.entre(2.4, 3.2), 0.8, 40);
    }
    bouquet(0, H * 0.84, 0, 3.8, 0.85, 60);
  } else if (espece === 'sapin' || espece === 'araucaria') {
    const ara = espece === 'araucaria';
    const rangs = ara ? 13 : 27;
    for (let i = 0; i < rangs; i++) {
      const s = i / (rangs - 1);
      const y = mix(H * (ara ? 0.3 : 0.08), H * 0.95, s);
      const L = mix(ara ? 7 : 6.4, ara ? 0.7 : 1.1, s ** (ara ? 1.6 : 1));
      const n = Math.round(mix(ara ? 9 : 13, 6, s));
      for (let j = 0; j < n; j++) {
        const a = ((j + (i % 2) / 2) / n) * Math.PI * 2 + A.entre(-0.12, 0.12);
        const bout = ara ? 0.24 : -0.36;
        const pts = [0.05, 0.4, 0.75, 1].map((q) => [Math.cos(a) * L * q, y + bout * L * (ara ? q * q : q), Math.sin(a) * L * q]);
        for (let m = 0; m < (ara ? 3 : 4); m++)
          k.coup(
            pts.map(([x, h, z], q) => [x + Math.sin(a) * (m - 1.5) * 0.3 * L * 0.16 * q, h + 0.12 * m, z - Math.cos(a) * (m - 1.5) * 0.3 * L * 0.16 * q]),
            [Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5],
            L * (ara ? 0.17 : 0.24) + 0.2,
            A.choix(E.feuilles),
            { poils: 4, valeur: 0.06 * m - 0.1 },
          );
      }
    }
  } else {
    // Des branches épaisses, partout ; de chacune pendent de longues feuilles en triangle, la pointe en bas, veinées de rouge.
    for (let i = 0; i < 104; i++) {
      const s = i / 103;
      const [y, a] = [mix(5.4, H * 0.95, s ** 0.95), i * 2.4 + A.entre(-0.4, 0.4)];
      const L = mix(15, 4, s ** 1.5) * A.entre(0.75, 1.1) * mix(0.62, 1, lisse(0, 0.2, s));
      const pts = branche(y, a, L, 0.12, mix(0.5, 0.2, s));
      const pres = s < 0.12 && f < 2;
      for (let j = 0; j < 17; j++) {
        const x = borne(0.16 + (j / 16) * 0.86) * 2.999;
        const [p, q] = [pts[Math.floor(x)], pts[Math.floor(x) + 1]];
        const [px, py, pz] = [0, 1, 2].map((c) => mix(p[c], q[c], x % 1));
        feuille(px + A.entre(-0.3, 0.3), py - 0.1, pz + A.entre(-0.3, 0.3), a + A.entre(-1.3, 1.3), A.entre(1.7, 2) * (pres ? 1 : A.entre(1.1, 1.5)), pres);
      }
    }
  }

  function feuille(x, y, z, a, L, pres) {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const n = [-s, 0.25, c];
    const lieu = (t, w) => [x + c * w * L - s * 0.22 * t * L, y - t * L, z + s * w * L + c * 0.22 * t * L];
    const large = (t) => 0.42 * (1 - t);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...lieu(0, -0.4), ...lieu(0, 0.4), ...lieu(1, 0)], 3));
    g.setIndex([0, 2, 1]);
    g.computeVertexNormals();
    k.fond(g, E.feuilles[2], { force: 0.85, voile: 0.05 });
    const ton = new THREE.Color(A.choix(E.feuilles));
    const bandes = pres ? 7 : 2;
    for (let i = 0; i < bandes; i++) {
      const w = ((i + 0.5) / bandes) * 2 - 1;
      const bas = 1 - Math.abs(w) * 0.92;
      k.coup(
        [0, 0.5, 1].map((t) => lieu(t * bas, w * 0.4 * (1 - t * 0.55 * bas))),
        n,
        (0.8 / bandes) * L * 0.72,
        ton.clone().offsetHSL(0, 0, A.entre(-0.04, 0.05)),
        { poils: pres ? 3 : 2, leve: 0.006, varie: 0.5 },
      );
    }
    // Les veines, des deux côtés.
    for (const cote of pres ? [1, -1] : [1]) {
      const m = n.map((v) => v * cote);
      const o = { poils: 1, leve: 0.024, varie: 0.3, franc: 0.6 };
      k.coup(
        [0, 0.5, 0.96].map((t) => lieu(t, 0)),
        m,
        0.02 * L,
        '#b3302f',
        o,
      );
      for (const t of pres ? [0.08, 0.24, 0.4, 0.56] : []) for (const b of [-1, 1]) k.coup([lieu(t + 0.12, 0), lieu(t, b * large(t) * 0.85)], m, 0.012 * L, '#c23d38', o);
    }
  }
}
