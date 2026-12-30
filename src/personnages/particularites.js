/**
 * Particularités : ce qu'un corps a de plus, ou de moins, que les autres. Tout se règle dans l'ADN et rien n'est actif par défaut.
 *
 *   glabre: true                 ni cheveux, ni sourcils, ni barbe
 *   marques: { veines: 1, cicatrices: 60, sueur: 1, muscles: 1 }
 *   ecorche: ['avantBrasD']      ou ['visage'] : la peau manque
 *   espece: 'monat'              reprise du dormeur à la lumière du jour, p. 15
 *   espece: 'quatreDoigts'       humain à première vue : museau de cuir noir, quatre doigts, quatre orteils
 *
 * Les positions sont celles du corps d'atelier (voir couture.js).
 */
import * as THREE from 'three';
import { creerAlea } from '../moteur/alea.js';
import { bruit } from '../moteur/bruit.js';
import { lisse, mix } from '../moteur/geo.js';
import { modelerMonat, peauMonat, traitsMonat } from './monat.js';
import { Nappe } from '../styles/peinture/nappe.js';

const C = (x) => new THREE.Color(x);

/* ---------- Formes ---------- */

/** Change la forme du corps ; p : sommets de ce corps, modifiés sur place. */
export function deformerEspece(corps, p, adn) {
  if (adn.espece !== 'quatreDoigts' && adn.espece !== 'monat') return p;
  const r = corps.sommets;
  const noms = corps.os.map((o) => o.nom);
  if (adn.espece === 'monat') modelerMonat(corps, p);
  // Rentrer l’auriculaire dans la paume après l’avoir adaptée, sans supprimer ses os.
  for (const cote of ['l', 'r']) {
    const petit = new Set(noms.map((n, i) => (n.startsWith('pinky_') && n.endsWith(`_${cote}`) ? i : -1)));
    const centre = [0, 0, 0];
    const base = corps.joints[`pinky_01_${cote}`];
    for (const i of base) for (let k = 0; k < 3; k++) centre[k] += p[i * 3 + k] / base.length;
    for (let i = 0; i < corps.n; i++) {
      let w = 0;
      for (let k = 0; k < 4; k++) if (petit.has(corps.peau.os[i * 4 + k])) w += corps.peau.poids[i * 4 + k] / 255;
      if (w) for (let k = 0; k < 3; k++) p[i * 3 + k] = mix(p[i * 3 + k], centre[k], w * 0.97);
    }
  }
  if (adn.espece === 'monat') return p;
  const pied = (s) => {
    let k = 0;
    let mieux = Infinity;
    for (let i = 0; i < corps.n; i++) {
      const d = Math.hypot(r[i * 3] - 0.252 * s, r[i * 3 + 1] + 0.8, r[i * 3 + 2] - 0.122);
      if (d < mieux) {
        mieux = d;
        k = i;
      }
    }
    return [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]];
  };
  for (const s of [1, -1]) {
    const base = pied(s);
    for (let i = 0; i < corps.n; i++) {
      const [x, y, z] = [r[i * 3] * s, r[i * 3 + 1], r[i * 3 + 2]];
      if (y > -0.755 || z < 0.1 || x < 0.15) continue;
      const w = lisse(0.249, 0.2525, x + Math.max(0, 0.137 - z) * 0.25) * lisse(0.122, 0.131, z);
      if (w) for (let k = 0; k < 3; k++) p[i * 3 + k] = mix(p[i * 3 + k], base[k], w * 0.94);
      else p[i * 3] += (x - 0.19) * 0.16 * s * lisse(0.105, 0.135, z);
    }
  }
  // Museau : le nez et les lèvres avancent ensemble.
  for (let i = 0; i < corps.n; i++) {
    const [x, y, z] = [r[i * 3], r[i * 3 + 1], r[i * 3 + 2]];
    if (y < 0.6 || y > 0.76 || z < 0.07) continue;
    const a = Math.exp(-((x / 0.034) ** 2) - ((y - 0.673) / 0.032) ** 2) * lisse(0.07, 0.115, z);
    p[i * 3 + 2] += 0.03 * a;
    p[i * 3] += x * 0.28 * Math.exp(-((x / 0.03) ** 2) - ((y - 0.688) / 0.014) ** 2);
    p[i * 3 + 1] += 0.004 * Math.exp(-((x / 0.026) ** 2) - ((y - 0.69) / 0.014) ** 2);
  }
  return p;
}

/* ---------- Couleurs ---------- */

/** Chair à vif, du dessous du coude au bout des doigts : muscles en longs faisceaux, tendons pâles au poignet. */
function avantBrasEcorche([x, y, z], c) {
  // Au-dessous des doigts commence la jambe : elle garde sa peau.
  if (x > -0.25 || y < -0.05) return;
  const t = ((-x - 0.313) * 0.118 - (y - 0.349) * 0.104 + (z - 0.013) * 0.163) / 0.0513;
  const bord = lisse(0.12, 0.16, t + 0.03 * bruit(x * 60, y * 60, z * 60));
  if (!bord) return;
  const fil = bruit(x * 70 + y * 44, y * 70 - z * 20, 3);
  const vif = C('#c3161a').lerp(C(fil > 0 ? '#e8372c' : '#7c0a14'), Math.min(1, Math.abs(fil) * 1.7));
  if (t > 0.72 && fil > 0.16) vif.lerp(C('#e9c3a8'), 0.55);
  c.lerp(vif, bord);
}

/** Visage sans peau ni muscles : l'os, ses creux, et un liseré rouge là où la peau reprend. */
function visageNu([x, y, z], c) {
  const ax = Math.abs(x);
  const d = Math.max((y - 0.795) / 0.02, (0.612 - y) / 0.02, (0.062 - z) / 0.018, (ax - 0.066 - Math.max(0, y - 0.66) * 0.1) / 0.014);
  if (d > 1) return;
  const os = C('#dccba4').lerp(C('#b79a6c'), 0.5 + 0.5 * bruit(x * 40, y * 40, 5));
  const creux = Math.max(
    lisse(0.021, 0.0135, Math.hypot(ax - 0.031, (y - 0.727) * 0.95)),
    lisse(0.004, -0.004, Math.max(ax * 1.6 - (0.722 - y) * 0.75, 0.689 - y)) * lisse(0.725, 0.716, y),
    0.75 * lisse(0.012, 0.004, Math.hypot((ax - 0.053) * 0.6, (y - 0.672) * 0.35)),
  );
  os.lerp(C('#2a1518'), creux);
  if (d > 0.1) os.lerp(C('#a3201f'), lisse(0.1, 0.55, d));
  c.lerp(os, lisse(1, 0.85, d));
}

/** Truffe, sillon et lèvres de cuir noir : inférieur à 1 dedans. */
const dansMuseau = ([x, y, z]) =>
  z < 0.1 ? 9 : Math.min(Math.hypot(x / 0.0235, (y - 0.6925) / 0.0145), Math.hypot(x / 0.036, (y - 0.661) / 0.0155), Math.hypot(x / 0.0075, (y - 0.677) / 0.014));
function museau(lieu, c) {
  c.lerp(C('#2b2223'), lisse(1.05, 0.9, dansMuseau(lieu)));
}

/** Fonction (lieu, couleur) qui repeint la peau de ce corps, ou null s'il n'a rien de particulier. */
export function repeindre(adn) {
  const l = [];
  if (adn.espece === 'monat') l.push(peauMonat);
  if (adn.ecorche?.includes('avantBrasD')) l.push(avantBrasEcorche);
  if (adn.ecorche?.includes('visage')) l.push(visageNu);
  if (adn.espece === 'quatreDoigts') l.push(museau);
  return l.length ? (lieu, c) => l.forEach((f) => f(lieu, c)) : null;
}

/**
 * Ce qui se greffe sur la tête : les oreilles de l'être aux quatre doigts.
 * neutre : sommets de ce corps. Renvoie [{ cote, sens, pos, peau }] : où l'attacher, et le point de peau dont elle prend la couleur.
 */
export function greffes(corps, neutre, adn) {
  if (adn.espece !== 'quatreDoigts' && adn.espece !== 'monat') return [];
  const r = corps.sommets;
  const S = corps.surface;
  return [1, -1].map((s) => {
    const m = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < corps.n; i++) {
      const [x, y, z] = [r[i * 3] * s, r[i * 3 + 1], r[i * 3 + 2]];
      if (x < 0.075 || Math.hypot((y - 0.7095) / 0.0265, (z - 0.0445) / 0.0125) > 1) continue;
      n++;
      for (let k = 0; k < 3; k++) m[k] += neutre[i * 3 + k];
    }
    const pres = S.zones.tete.find((t) => {
      const [x, y, z] = centre(S, t);
      return x * s > 0.066 && Math.abs(y - 0.705) < 0.012 && Math.abs(z - 0.072) < 0.01;
    });
    return { cote: s > 0 ? 'gauche' : 'droite', sens: s, pos: m.map((v) => v / n), peau: { t: pres, a: 1 / 3, b: 1 / 3, c: 1 / 3 } };
  });
}

/* ---------- Touches ajoutées ---------- */

const plan = (corps, nom, faire) => {
  corps.nappes ??= {};
  if (!corps.nappes[nom]) {
    const nappe = new Nappe(corps.surface, creerAlea(`peau/${nom}`));
    faire(nappe, corps.surface);
    corps.nappes[nom] = nappe.figer(
      corps.peau.os,
      Float32Array.from(corps.peau.poids, (x) => x / 255),
    );
  }
  return corps.nappes[nom];
};

/** Hauteur des touches de la peau, par zone : ce qu'on ajoute se pose au-dessus. */
const PEAU = { tete: 0.0002, mains: 0.0014, bras: 0.0028, torse: 0.0032, jambes: 0.0036, pieds: 0.0024 };

const centre = (S, t) => [0, 1, 2].map((k) => (S.p[S.tri[t * 3] * 3 + k] + S.p[S.tri[t * 3 + 1] * 3 + k] + S.p[S.tri[t * 3 + 2] * 3 + k]) / 3);

/** Veines du dos de la main, en relief comme des galeries de taupes. */
const nappeVeines = (corps) =>
  plan(corps, 'veines', (nappe, S) => {
    const A = nappe.alea;
    const os = (n) => centreOs(corps, n);
    for (const c of ['l', 'r']) {
      const [m, i, p, g] = [os(`hand_${c}`), os(`index_01_${c}`), os(`pinky_01_${c}`), os(`middle_01_${c}`)];
      const f = g.clone().sub(m).normalize();
      const x = i.clone().sub(p).normalize();
      const n = x.clone().cross(f).normalize();
      if (n.x * (c === 'l' ? 1 : -1) < 0) n.negate();
      const dos = S.zones.mains.filter((t) => S.normale[t * 3] * n.x + S.normale[t * 3 + 1] * n.y + S.normale[t * 3 + 2] * n.z > 0.45);
      const proche = (q) => {
        let mieux = Infinity;
        let k = -1;
        for (const t of dos) {
          const [a, b, e] = centre(S, t);
          const d = (a - q.x) ** 2 + (b - q.y) ** 2 + (e - q.z) ** 2;
          if (d < mieux) {
            mieux = d;
            k = t;
          }
        }
        return { t: k, a: 1 / 3, b: 1 / 3, c: 1 / 3 };
      };
      // [avance vers les doigts, travers, biais, longueur, largeur]
      for (const [u, v, biais, longueur, largeur] of [
        [0.02, 0.012, 0.25, 0.062, 0.0042],
        [0.03, -0.006, -0.12, 0.066, 0.0046],
        [0.026, -0.02, -0.3, 0.052, 0.0036],
        [0.05, 0.004, 0.55, 0.036, 0.0032],
        [0.056, -0.013, -0.5, 0.034, 0.0032],
        [0.066, 0.017, 0.1, 0.03, 0.003],
        [0.07, -0.004, 0.3, 0.028, 0.0028],
        [0.008, 0.002, 0.7, 0.04, 0.0036],
      ]) {
        const q = m.clone().addScaledVector(f, u).addScaledVector(x, v).addScaledVector(n, 0.014);
        const phase = A() * 6;
        const depart = centre(S, proche(q).t);
        const champ = (pos, sens, d) => {
          const l = S.lire(S.p, 3, pos);
          const s = Math.hypot(l[0] - depart[0], l[1] - depart[1], l[2] - depart[2]);
          const a = biais + 0.75 * Math.sin(s * 210 + phase);
          const e = f.clone().addScaledVector(x, a);
          if (e.x * sens[0] + e.y * sens[1] + e.z * sens[2] < 0) e.negate();
          const k = pos.t * 3;
          const h = e.x * S.normale[k] + e.y * S.normale[k + 1] + e.z * S.normale[k + 2];
          e.x -= h * S.normale[k];
          e.y -= h * S.normale[k + 1];
          e.z -= h * S.normale[k + 2];
          e.normalize().toArray(d);
          return true;
        };
        const d = [f.x, f.y, f.z];
        const o = { champ, longueur, poils: 2, virage: 0.1, couche: 4, franc: 0.6 };
        nappe.coup(proche(q), d, { ...o, largeur: largeur * 1.8, leve: PEAU.mains + 0.0006, role: 'ombre' });
        nappe.coup(proche(q), d, { ...o, largeur, leve: PEAU.mains + 0.0018, role: 'veine' });
        nappe.coup(proche(q), d, { ...o, largeur: largeur * 0.38, longueur: longueur * 0.8, leve: PEAU.mains + 0.0026, role: 'eclat' });
      }
    }
  });

function centreOs(corps, nom) {
  const v = new THREE.Vector3();
  for (const i of corps.joints[nom]) v.add({ x: corps.sommets[i * 3], y: corps.sommets[i * 3 + 1], z: corps.sommets[i * 3 + 2] });
  return v.divideScalar(corps.joints[nom].length);
}

/** Vieilles cicatrices : une balafre sur chaque joue, puis des traits pâles semés sur le visage, le buste, les bras et les mains. */
const nappeCicatrices = (corps) =>
  plan(corps, 'cicatrices', (nappe, S) => {
    const A = nappe.alea;
    const poser = (zone, q, angle, longueur, largeur, des) => {
      if (!q) return;
      const k = q.t * 3;
      const n = [S.normale[k], S.normale[k + 1], S.normale[k + 2]];
      const u = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [1, 0, 0];
      const l = Math.hypot(...u) || 1;
      const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]].map((e) => e / l);
      const d = [0, 1, 2].map((e) => (u[e] / l) * Math.cos(angle) + v[e] * Math.sin(angle));
      const o = { poils: 2, virage: 0.45, des, franc: 0.2 };
      nappe.coup(q, d, { ...o, longueur, largeur: largeur * 2.1, leve: PEAU[zone] + 0.0005, couche: 3, role: 'bord' });
      nappe.coup(q, d, { ...o, longueur: longueur * 0.92, largeur, leve: PEAU[zone] + 0.0012, couche: 4, role: 'trait' });
    };
    poser('tete', S.viser(S.zones.tete, 0.047, 0.684), 1.05, 0.036, 0.0022, 0);
    poser('tete', S.viser(S.zones.tete, -0.051, 0.672), 2.25, 0.03, 0.002, 0);
    const zones = [
      ['tete', 9, 0.013, 0.0014],
      ['torse', 46, 0.052, 0.0036],
      ['bras', 30, 0.042, 0.003],
      ['mains', 13, 0.015, 0.0015],
    ];
    const total = zones.reduce((a, z) => a + z[1], 0);
    let i = 0;
    for (const [zone, n, longueur, largeur] of zones)
      for (let k = 0; k < n; k++) {
        const t = A.choix(S.zones[zone]);
        poser(zone, { t, a: 1 / 3, b: 1 / 3, c: 1 / 3 }, A.entre(0, Math.PI), longueur * A.entre(0.5, 1.6), largeur * A.entre(0.7, 1.4), (i++ + 1) / total);
      }
  });

/** Muscles dessinés : le creux entre deux muscles, puis la lumière sur leur dos. [zone, points (x, y) de face, largeur, rôle], repris de chaque côté. */
const MUSCLES = [
  ...[0.176, 0.236, 0.298].flatMap((y) => [
    [
      'torse',
      [
        [0.007, y],
        [0.034, y + 0.003],
        [0.057, y + 0.011],
      ],
      0.0085,
      'creux',
    ],
  ]),
  [
    'torse',
    [
      [0.066, 0.345],
      [0.071, 0.29],
      [0.07, 0.23],
      [0.062, 0.175],
      [0.05, 0.13],
    ],
    0.01,
    'creux',
  ],
  [
    'torse',
    [
      [0.012, 0.372],
      [0.05, 0.36],
      [0.093, 0.364],
      [0.128, 0.39],
    ],
    0.011,
    'creux',
  ],
  ...[0.31, 0.275, 0.24].map((y) => [
    'torse',
    [
      [0.098, y - 0.012],
      [0.122, y + 0.012],
    ],
    0.008,
    'creux',
  ]),
  ...[0.15, 0.206, 0.267, 0.33].map((y) => [
    'torse',
    [
      [0.031, y - 0.02],
      [0.033, y + 0.018],
    ],
    0.026,
    'bosse',
  ]),
  [
    'torse',
    [
      [0.04, 0.405],
      [0.075, 0.41],
      [0.108, 0.425],
    ],
    0.03,
    'bosse',
  ],
  [
    'jambes',
    [
      [0.136, -0.02],
      [0.136, -0.1],
      [0.131, -0.19],
      [0.122, -0.27],
    ],
    0.009,
    'creux',
  ],
  [
    'jambes',
    [
      [0.098, -0.06],
      [0.1, -0.15],
      [0.104, -0.24],
      [0.112, -0.3],
    ],
    0.0085,
    'creux',
  ],
  [
    'jambes',
    [
      [0.08, -0.25],
      [0.077, -0.3],
      [0.09, -0.335],
    ],
    0.008,
    'creux',
  ],
  [
    'jambes',
    [
      [0.118, -0.05],
      [0.118, -0.24],
    ],
    0.021,
    'bosse',
  ],
  [
    'jambes',
    [
      [0.155, -0.07],
      [0.147, -0.25],
    ],
    0.02,
    'bosse',
  ],
  [
    'jambes',
    [
      [0.09, -0.25],
      [0.092, -0.315],
    ],
    0.019,
    'bosse',
  ],
];
const nappeMuscles = (corps) =>
  plan(corps, 'muscles', (nappe, S) => {
    const ligne = (zone, pts, largeur, role) => {
      for (let i = 1; i < pts.length; i++) {
        const [[a, b], [c, d]] = [pts[i - 1], pts[i]];
        const q = S.viser(S.zones[zone], (a + c) / 2, (b + d) / 2);
        const longueur = Math.hypot(c - a, d - b);
        const creux = role === 'creux';
        if (q)
          nappe.coup(q, [(c - a) / longueur, (d - b) / longueur, 0], {
            largeur,
            longueur: longueur * (creux ? 1.3 : 1.1),
            poils: creux ? 3 : 5,
            leve: PEAU[zone] + (creux ? 0.0012 : 0.0005),
            virage: 0.4,
            couche: creux ? 4 : 3,
            role,
          });
      }
    };
    for (const s of [1, -1])
      for (const [zone, pts, l, role] of MUSCLES)
        ligne(
          zone,
          pts.map(([x, y]) => [x * s, y]),
          l,
          role,
        );
    ligne(
      'torse',
      [
        [0, 0.13],
        [0, 0.2],
        [0, 0.27],
        [0, 0.35],
      ],
      0.0075,
      'creux',
    );
    ligne(
      'torse',
      [
        [0, 0.375],
        [0, 0.44],
        [0, 0.49],
      ],
      0.009,
      'creux',
    );
  });

/** Sueur : des perles serrées sur le front et les tempes, plus rares ailleurs, et quelques coulées. */
const nappeSueur = (corps) =>
  plan(corps, 'sueur', (nappe, S) => {
    const A = nappe.alea;
    /** Une perle : son ombre, son eau, son éclat. */
    const perle = (zone, q, l, des) => {
      const r = l * 0.5;
      const h = PEAU[zone];
      const etire = A.entre(1, 1.5);
      nappe.goutte(q, r * 1.3, { etire, leve: h + 0.001, decale: [0, -r * 0.3], des, role: 'creux' });
      nappe.goutte(q, r, { etire, leve: h + 0.0018, des, role: 'goutte' });
      nappe.goutte(q, r * 0.4, { leve: h + 0.0026, decale: [-r * 0.3, r * 0.4], cotes: 6, des, role: 'eclat' });
    };
    const semees = [];
    const essayer = (x, y, l) => {
      const q = S.viser(S.zones.tete, x, y);
      if (q) semees.push(['tete', q, l]);
    };
    for (let i = 0; i < 34; i++) essayer(A.entre(-0.05, 0.05), A.entre(0.752, 0.806), A.entre(0.0026, 0.0046));
    for (let i = 0; i < 20; i++) essayer(A.signe() * A.entre(0.042, 0.066), A.entre(0.66, 0.765), A.entre(0.0026, 0.0044));
    for (let i = 0; i < 9; i++) essayer(A.entre(-0.02, 0.02), A.entre(0.671, 0.679), A.entre(0.002, 0.0032));
    for (const [zone, n, l] of [
      ['tete', 70, 0.004],
      ['torse', 280, 0.0062],
      ['bras', 150, 0.0054],
      ['mains', 22, 0.0036],
      ['jambes', 120, 0.0062],
    ])
      for (let i = 0; i < n && S.zones[zone]?.length; i++) semees.push([zone, { t: A.choix(S.zones[zone]), a: 1 / 3, b: 1 / 3, c: 1 / 3 }, l * A.entre(0.6, 1.3)]);
    semees.forEach(([zone, q, l], i) => perle(zone, q, l, (((i * 7) % semees.length) + 1) / semees.length));
  });

const DENTS = [-0.0255, -0.0195, -0.0138, -0.0083, -0.0028, 0.0028, 0.0083, 0.0138, 0.0195, 0.0255];
/** Dents découvertes, une par une, et la ligne sombre entre les deux mâchoires. */
const nappeDents = (corps) =>
  plan(corps, 'dents', (nappe, S) => {
    for (const [y, l] of [
      [0.6695, 0.0125],
      [0.6545, 0.0105],
    ])
      for (const x of DENTS) {
        const q = S.viser(S.zones.tete, x, y);
        if (q) nappe.coup(q, [0, 1, 0], { longueur: l, largeur: 0.0048, poils: 2, leve: 0.0016, virage: 0.1, couche: 5, franc: 0.8, role: 'dent' });
      }
    const q = S.viser(S.zones.tete, 0, 0.6618);
    if (q) nappe.coup(q, [1, 0, 0], { longueur: 0.058, largeur: 0.0026, poils: 2, leve: 0.0022, virage: 0.1, couche: 6, franc: 0.6, role: 'fente' });
  });

/** Cuir du museau : petites touches serrées qui s'arrêtent net au bord. */
const nappeMuseau = (corps) =>
  plan(corps, 'museau', (nappe, S) => {
    const lieu = [0, 0, 0];
    const dehors = (pos) => dansMuseau(S.lire(S.p, 3, pos, lieu)) > 1;
    nappe.couvrir({
      triangles: S.zones.tete.filter((t) => dansMuseau(centre(S, t)) < 1),
      largeur: () => 0.0042,
      longueur: () => 0.013,
      champ: (pos, sens, d) => S.suivre(S.champ, pos, sens, d),
      leve: () => 0.0011,
      reprises: 0.5,
      poils: 3,
      virage: 0.5,
      arret: dehors,
    });
    nappe.coups = nappe.coups.filter((c) => !dehors(c.centre));
    // Le bord : des touches qui suivent le contour.
    const contour = (pos, sens, d) => {
      const [x, y, z] = S.lire(S.p, 3, pos, lieu);
      const e = 0.0006;
      const gx = dansMuseau([x + e, y, z]) - dansMuseau([x - e, y, z]);
      const gy = dansMuseau([x, y + e, z]) - dansMuseau([x, y - e, z]);
      const k = pos.t * 3;
      const N = [S.normale[k], S.normale[k + 1], S.normale[k + 2]];
      const h = -gy * N[0] + gx * N[1];
      const v = [-gy - h * N[0], gx - h * N[1], -h * N[2]];
      const l = Math.hypot(...v) || 1;
      const g = v[0] * sens[0] + v[1] * sens[1] + v[2] * sens[2] < 0 ? -1 : 1;
      for (let j = 0; j < 3; j++) d[j] = (v[j] / l) * g;
      return true;
    };
    nappe.couvrir({
      triangles: S.zones.tete.filter((t) => Math.abs(dansMuseau(centre(S, t)) - 0.94) < 0.13),
      largeur: () => 0.0036,
      longueur: () => 0.014,
      champ: contour,
      leve: () => 0.0015,
      reprises: 1,
      poils: 3,
      virage: 0.4,
      arret: (pos) => dansMuseau(S.lire(S.p, 3, pos, lieu)) > 1.12,
    });
    // Narines en virgule, fente de la bouche, reflets du cuir humide.
    for (const s of [1, -1]) {
      const q = S.viser(S.zones.tete, 0.0115 * s, 0.6885);
      if (q) nappe.coup(q, [0.8 * s, 0.55, 0], { longueur: 0.0125, largeur: 0.0058, poils: 2, leve: 0.002, virage: 0, couche: 4, role: 'trou' });
      const e = S.viser(S.zones.tete, 0.009 * s, 0.7);
      if (e) nappe.coup(e, [1, 0.2 * s, 0], { longueur: 0.011, largeur: 0.003, poils: 2, leve: 0.0022, virage: 0, couche: 5, role: 'reflet' });
      const l = S.viser(S.zones.tete, 0.013 * s, 0.6535);
      if (l) nappe.coup(l, [1, 0, 0], { longueur: 0.017, largeur: 0.0026, poils: 2, leve: 0.002, virage: 0, couche: 5, role: 'reflet' });
    }
    const f = S.viser(S.zones.tete, 0, 0.6785);
    if (f) nappe.coup(f, [0, 1, 0], { longueur: 0.017, largeur: 0.0024, poils: 2, leve: 0.0022, virage: 0, couche: 5, role: 'trou' });
  });

/**
 * Touches ajoutées par les particularités : [nom, nappe, options de geometrie()].
 * teinte(pos, zone) : couleur de la peau en un point.
 */
export function touchesParticulieres(corps, adn, teinte) {
  const l = [];
  const chair = (c) => new THREE.Color().copy(teinte(c.centre));
  const { veines = 0, cicatrices = 0, sueur = 0, muscles = 0 } = adn.marques || {};
  if (muscles)
    l.push(['muscles', nappeMuscles(corps), { teinte: (c) => (c.role === 'creux' ? chair(c).lerp(C('#7c3a2c'), 0.24 * muscles) : chair(c).lerp(C('#fff0dc'), 0.26 * muscles)) }]);
  if (veines)
    l.push([
      'veines',
      nappeVeines(corps),
      {
        teinte: (c) => (c.role === 'ombre' ? chair(c).lerp(C('#8a4f3c'), 0.3) : c.role === 'veine' ? chair(c).lerp(C('#8f8fa8'), 0.36 * veines) : chair(c).lerp(C('#f0dccb'), 0.3)),
      },
    ]);
  if (cicatrices)
    l.push([
      'cicatrices',
      nappeCicatrices(corps),
      { garder: (c) => c.des <= cicatrices / 100, teinte: (c) => (c.role === 'bord' ? chair(c).lerp(C('#8c3f3c'), 0.42).multiplyScalar(0.86) : chair(c).lerp(C('#f3d9cc'), 0.62)) },
    ]);
  if (sueur)
    l.push([
      'sueur',
      nappeSueur(corps),
      {
        garder: (c) => c.des <= sueur,
        teinte: (c) => (c.role === 'creux' ? chair(c).multiplyScalar(0.7) : c.role === 'goutte' ? chair(c).lerp(C('#e9f0f3'), 0.36) : C('#ffffff')),
      },
    ]);
  if (adn.espece === 'monat') l.push(['monat', plan(corps, 'monat', traitsMonat), { teinte: (c) => C(c.role).multiplyScalar(0.8 + 0.4 * c.hasard) }]);
  if (adn.espece === 'quatreDoigts')
    l.push([
      'museau',
      nappeMuseau(corps),
      { teinte: (c) => (c.role === 'trou' ? C('#0d0809') : c.role === 'reflet' ? C('#8b8494') : C('#241c1e').lerp(C('#4d434b'), (c.hasard * 5.7) % 1)) },
    ]);
  if (adn.ecorche?.includes('visage')) l.push(['dents', nappeDents(corps), { teinte: (c) => C(c.role === 'dent' ? '#e9ddbd' : '#1d0f12') }]);
  return l;
}
