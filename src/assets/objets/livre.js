// Livre animé : un grand volume ouvert d'où se dressent des décors de papier
// découpé. Un thème par vision de l'au-delà. Ouvert dans le plan xz, tranche
// le long de z, lecteur du côté +z.

import { BoxGeometry, ExtrudeGeometry, Group, Mesh, Path, Shape } from "three";
import { encre } from "../../moteur/matieres.js";
import { souder } from "../../moteur/formes.js";
import { lisse } from "../../moteur/outils.js";

const TAU = Math.PI * 2;

// ——— Découpages : chaque fonction renvoie une ou plusieurs formes plates ———
function festons(points) {
  const s = new Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}
const disque = (x, y, r) => {
  const s = new Shape();
  s.absarc(x, y, r, 0, TAU);
  return s;
};
const rect = (x, y, l, h) =>
  festons([
    [x, y],
    [x + l, y],
    [x + l, y + h],
    [x, y + h],
  ]);
function nuagePlat(l, h) {
  const s = new Shape();
  s.moveTo(-l / 2, 0);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = -l / 2 + (l * i) / n;
    const b = -l / 2 + (l * (i + 1)) / n;
    const m = h * (0.65 + 0.5 * Math.sin((Math.PI * (i + 0.5)) / n));
    s.bezierCurveTo(a - 0.02, m * 1.15, b + 0.02, m * 1.15, b, i === n - 1 ? 0 : m * 0.62);
  }
  s.closePath();
  return s;
}
function flammePlate(l, h, n = 5) {
  const s = new Shape();
  s.moveTo(-l / 2, 0);
  for (let i = 0; i < n; i++) {
    const a = -l / 2 + (l * i) / n;
    const p = l / n;
    const k = h * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.4 + 1)));
    s.quadraticCurveTo(a - p * 0.15, k * 0.55, a + p * 0.62, k);
    s.quadraticCurveTo(a + p * 0.55, k * 0.5, a + p, i === n - 1 ? 0 : h * 0.22);
  }
  s.closePath();
  return s;
}
function rayonsPlats(r1, r2, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * (i + 0.5)) / n;
    // Rayon évasé vers l'extérieur
    const d = (Math.PI / n) * 0.3;
    return festons([
      [Math.cos(a - d) * r1, Math.sin(a - d) * r1],
      [Math.cos(a - d) * r2, Math.sin(a - d) * r2],
      [Math.cos(a) * r2 * 1.06, Math.sin(a) * r2 * 1.06],
      [Math.cos(a + d) * r2, Math.sin(a + d) * r2],
      [Math.cos(a + d) * r1, Math.sin(a + d) * r1],
    ]);
  });
}
function portail() {
  const formes = [rect(-0.17, 0, 0.035, 0.34), rect(0.135, 0, 0.035, 0.34)];
  const arc = new Shape();
  arc.absarc(0, 0.33, 0.17, 0, Math.PI);
  arc.absarc(0, 0.33, 0.135, Math.PI, 0, true);
  formes.push(arc);
  for (let i = -2; i <= 2; i++) formes.push(rect(i * 0.05 - 0.007, 0, 0.014, 0.33 + 0.13 * Math.cos(i * 0.6)));
  formes.push(rect(-0.14, 0.15, 0.28, 0.014), disque(-0.152, 0.36, 0.024), disque(0.152, 0.36, 0.024));
  return formes;
}
function cypres(h) {
  const s = new Shape();
  s.moveTo(-0.012, 0);
  s.lineTo(-0.012, h * 0.12);
  s.bezierCurveTo(-0.06, h * 0.25, -0.045, h * 0.7, 0, h);
  s.bezierCurveTo(0.045, h * 0.7, 0.06, h * 0.25, 0.012, h * 0.12);
  s.lineTo(0.012, 0);
  s.closePath();
  return s;
}
const pics = (l, h, n) => {
  const p = [[-l / 2, 0]];
  for (let i = 0; i < n; i++) {
    const a = -l / 2 + (l * i) / n;
    const k = h * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.9 + 0.6)));
    p.push(
      [a + (l / n) * 0.35, k],
      [a + (l / n) * 0.55, k * 0.8],
      [a + (l / n) * 0.7, k * 0.86],
      [a + l / n, i === n - 1 ? 0 : h * 0.18],
    );
  }
  return festons(p);
};
function balance() {
  const f = [
    rect(-0.012, 0, 0.024, 0.42),
    festons([
      [-0.09, 0],
      [0.09, 0],
      [0.05, 0.035],
      [-0.05, 0.035],
    ]),
    rect(-0.24, 0.392, 0.48, 0.02),
    disque(0, 0.43, 0.026),
  ];
  for (const c of [-1, 1]) {
    f.push(
      festons([
        [c * 0.225, 0.395],
        [c * 0.3, 0.2],
        [c * 0.29, 0.2],
      ]),
      festons([
        [c * 0.225, 0.395],
        [c * 0.15, 0.2],
        [c * 0.16, 0.2],
      ]),
    );
    const plat = new Shape();
    plat.absarc(c * 0.225, 0.205, 0.085, Math.PI, 0, false);
    plat.closePath();
    f.push(plat);
  }
  return f;
}
function coeurPlat(x, y, r) {
  const s = new Shape();
  s.moveTo(x, y - r);
  s.bezierCurveTo(x - r * 1.7, y + r * 0.1, x - r * 0.9, y + r * 1.3, x, y + r * 0.45);
  s.bezierCurveTo(x + r * 0.9, y + r * 1.3, x + r * 1.7, y + r * 0.1, x, y - r);
  return s;
}
function plume(x, y, h) {
  const s = new Shape();
  s.moveTo(x, y);
  s.bezierCurveTo(x - h * 0.42, y + h * 0.35, x - h * 0.2, y + h * 0.9, x + h * 0.12, y + h);
  s.bezierCurveTo(x + h * 0.3, y + h * 0.7, x + h * 0.2, y + h * 0.3, x, y);
  return s;
}
function barque() {
  const s = new Shape();
  s.moveTo(-0.27, 0.19);
  s.quadraticCurveTo(-0.2, 0.06, 0, 0.06);
  s.quadraticCurveTo(0.2, 0.06, 0.27, 0.19);
  s.quadraticCurveTo(0.17, 0.12, 0, 0.12);
  s.quadraticCurveTo(-0.17, 0.12, -0.27, 0.19);
  return s;
}
function passeur() {
  const s = new Shape();
  s.moveTo(-0.055, 0.1);
  s.bezierCurveTo(-0.075, 0.25, -0.05, 0.33, 0, 0.385);
  s.bezierCurveTo(0.045, 0.34, 0.06, 0.25, 0.055, 0.1);
  s.closePath();
  return s;
}
const vagues = (l, h, n, d = 0) => {
  const s = new Shape();
  s.moveTo(-l / 2, 0);
  s.lineTo(-l / 2, h);
  for (let i = 0; i < n; i++) {
    const a = -l / 2 + (l * i) / n;
    const p = l / n;
    s.bezierCurveTo(a + p * 0.3, h * (1.5 + d), a + p * 0.55, h * 1.6, a + p * 0.7, h * 1.15);
    s.quadraticCurveTo(a + p * 0.75, h * 0.8, a + p, h);
  }
  s.lineTo(l / 2, 0);
  s.closePath();
  return s;
};
function roue(r = 0.19, y = 0.25) {
  const j = new Shape();
  j.absarc(0, y, r, 0, TAU);
  const trou = new Path();
  trou.absarc(0, y, r * 0.84, 0, TAU, true);
  j.holes.push(trou);
  const f = [j, disque(0, y, r * 0.24)];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const e = 0.0085;
    f.push(
      festons([
        [c * r * 0.2 - s * e, y + s * r * 0.2 + c * e],
        [c * r * 0.9 - s * e, y + s * r * 0.9 + c * e],
        [c * r * 0.9 + s * e, y + s * r * 0.9 - c * e],
        [c * r * 0.2 + s * e, y + s * r * 0.2 - c * e],
      ]),
    );
  }
  return f;
}
function lotus() {
  return [-1.05, -0.55, 0, 0.55, 1.05].map((a, i) => {
    const s = new Shape();
    const h = 0.12 - Math.abs(i - 2) * 0.014;
    const c = Math.cos(a);
    const n = Math.sin(a);
    const P = (x, y) => [x * c + y * n, -x * n + y * c];
    s.moveTo(...P(0, 0));
    s.quadraticCurveTo(...P(-0.045, h * 0.55), ...P(0, h));
    s.quadraticCurveTo(...P(0.045, h * 0.55), ...P(0, 0));
    return s;
  });
}

// ——— Thèmes : couches de papier [formes, couleur, x, z, échelle] ———
const THEMES = {
  "paradis-enfer": [
    [rayonsPlats(0.13, 0.46, 9), "#f0b93a", -0.33, -0.3, 1],
    [disque(0, 0.02, 0.13), "#ffe08a", -0.33, -0.28, 1],
    [nuagePlat(0.62, 0.17), "#f7f4ea", -0.33, -0.2, 1],
    [portail(), "#d99a2b", -0.33, -0.12, 0.95],
    [[cypres(0.3), cypres(0.22)].map((f) => f), "#4f8a5a", -0.55, -0.05, 1],
    [cypres(0.27), "#5f9c66", -0.1, -0.06, 1],
    [nuagePlat(0.42, 0.11), "#ffffff", -0.46, 0.06, 1],
    [nuagePlat(0.3, 0.09), "#eaf2f4", -0.17, 0.12, 1],
    [pics(0.64, 0.5, 5), "#2a2230", 0.34, -0.3, 1],
    [flammePlate(0.62, 0.42, 6), "#8e1c1c", 0.34, -0.2, 1],
    [pics(0.5, 0.26, 4), "#3a2a35", 0.36, -0.1, 1],
    [flammePlate(0.6, 0.27, 7), "#d8431c", 0.33, -0.02, 1],
    [flammePlate(0.56, 0.17, 8), "#f5a52a", 0.34, 0.08, 1],
  ],
  balance: [
    [rayonsPlats(0.2, 0.52, 11), "#e6b54a", 0, -0.3, 1],
    [pics(0.9, 0.2, 3), "#c98f4a", 0, -0.22, 1],
    [balance(), "#2f6a78", 0, -0.08, 1.12],
    [coeurPlat(-0.252, 0.262, 0.04), "#c8291f", 0, -0.055, 1],
    [plume(0.245, 0.235, 0.11), "#f5f1e4", 0, -0.055, 1],
    [vagues(0.86, 0.035, 9), "#dcb76a", 0, 0.08, 1],
  ],
  barque: [
    [pics(0.92, 0.48, 6), "#27364a", 0, -0.32, 1],
    [disque(0.2, 0.44, 0.07), "#d9dfd0", 0, -0.26, 1],
    [vagues(0.94, 0.075, 6), "#2f5d6d", 0, -0.18, 1],
    [passeur(), "#17191f", -0.07, -0.085, 1],
    [
      festons([
        [0.06, 0.02],
        [0.075, 0.02],
        [0.02, 0.44],
        [0.005, 0.44],
      ]),
      "#7b5a3a",
      -0.04,
      -0.08,
      1,
    ],
    [barque(), "#6b3d28", 0, -0.06, 1.05],
    [vagues(0.94, 0.06, 7, 0.2), "#3d7f8d", 0, 0.03, 1],
    [vagues(0.94, 0.035, 8), "#7fb8b8", 0, 0.12, 1],
  ],
  roue: [
    [disque(0, 0.27, 0.27), "#e58a3a", 0, -0.24, 1],
    [nuagePlat(0.86, 0.16), "#f3e4c8", 0, -0.18, 1],
    [roue(), "#a8332a", 0, -0.08, 1.1],
    [lotus(), "#e79bb0", -0.24, 0.05, 1.05],
    [lotus(), "#f0b3c0", 0.24, 0.05, 1.05],
    [vagues(0.9, 0.03, 9), "#4f8f86", 0, 0.12, 1],
  ],
};

const papier = (couleur) => encre({ couleur, hachure: 0.4, double: true, paliers: [-0.3, 0.2, 0.75] });
const TRANCHE = { depth: 0.006, bevelEnabled: false, curveSegments: 14 };

/** themes : "paradis-enfer", "balance", "barque", "roue". .deplier(0 à 1) */
export function livreAnime({ theme = "paradis-enfer", reliure = "#1f3a4d" } = {}) {
  const g = new Group();
  const L = 0.72;
  const P = 0.86;
  const page = encre({ couleur: "#f3ecd9", hachure: 0.7 });
  const cuir = encre({ couleur: reliure });
  for (const c of [1, -1]) {
    const cote = new Group();
    cote.rotation.z = c * 0.055;
    const plat = new Mesh(new BoxGeometry(L + 0.04, 0.02, P + 0.06), cuir);
    plat.position.set((c * (L + 0.04)) / 2, -0.035, 0);
    const bloc = new Mesh(
      souder(
        Array.from({ length: 5 }, (_, i) => ({
          geo: new BoxGeometry(L - i * 0.006, 0.0085, P - i * 0.004),
          p: [(c * (L - i * 0.006)) / 2, -0.02 + i * 0.0092, 0],
        })),
      ),
      page,
    );
    for (const m of [plat, bloc]) m.castShadow = m.receiveShadow = true;
    cote.add(plat, bloc);
    // Lignes de texte simulées
    const lignes = new Mesh(
      souder(
        Array.from({ length: 7 }, (_, i) => ({
          geo: new BoxGeometry(L * (i % 3 === 2 ? 0.5 : 0.72), 0.0012, 0.009),
          p: [c * L * 0.5 - (i % 3 === 2 ? L * 0.11 : 0), 0.0225, 0.2 + i * 0.03],
        })),
      ),
      encre({ couleur: "#8b8478", hachure: 0 }),
    );
    cote.add(lignes);
    g.add(cote);
  }
  const couches = [];
  for (const [formes, couleur, x, z, e] of THEMES[theme]) {
    const liste = [].concat(formes);
    const pivot = new Group();
    pivot.position.set(x, 0.026 + Math.abs(x) * 0.055, z);
    pivot.scale.setScalar(e);
    const m = new Mesh(new ExtrudeGeometry(liste, TRANCHE), papier(couleur));
    m.castShadow = m.receiveShadow = true;
    pivot.add(m);
    g.add(pivot);
    couches.push(pivot);
  }
  /** x de 0 (à plat) à 1 (dressé) ; t en secondes : léger balancement du papier. */
  g.deplier = (x, t = null) => {
    couches.forEach((p, i) => {
      const u = lisse(i * 0.06, 0.4 + i * 0.06, x * (0.4 + couches.length * 0.06));
      // Léger dépassement, comme un ressort de carton
      p.rotation.x = (-Math.PI / 2) * (1 - u) + Math.sin(u * Math.PI) * 0.12;
      if (t !== null) p.rotation.x += Math.sin(t * 1.1 + i * 0.9) * 0.014 * u;
      p.visible = u > 0.01;
    });
  };
  g.animer = (t) => g.deplier(1, t);
  g.couches = couches;
  g.animer(0);
  return g;
}
