/**
 * Patron du corps : des mesures et des fonctions de surface, sans aucun mesh.
 * Chaque style lit ces mêmes surfaces et les construit avec son propre vocabulaire
 * (boudins, feuilles roulées, prismes, touches...). C'est ce qui garde une personne
 * reconnaissable d'un style à l'autre.
 *
 * Repère : mètres, Y vers le haut, la personne regarde vers +Z, sa gauche est du côté +X.
 */
import { borne, lisse, mix, V } from '../moteur/geo.js';
import { creerAlea } from '../moteur/alea.js';

/** Interpolation douce et sans dépassement entre des niveaux [y, a, b, c...]. */
export function niveaux(table) {
  const n = table.length;
  const m = table[0].length;
  const pentes = table.map(() => new Array(m).fill(0));
  for (let k = 1; k < m; k++) {
    const d = [];
    for (let i = 0; i < n - 1; i++) d.push((table[i + 1][k] - table[i][k]) / (table[i + 1][0] - table[i][0]));
    for (let i = 0; i < n; i++) {
      const a = d[i - 1] ?? d[i];
      const b = d[i] ?? d[i - 1];
      pentes[i][k] = a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    }
  }
  return (y) => {
    y = borne(y, table[0][0], table[n - 1][0]);
    let i = 0;
    while (i < n - 2 && y > table[i + 1][0]) i++;
    const [A, B] = [table[i], table[i + 1]];
    const h = B[0] - A[0];
    const t = (y - A[0]) / h;
    const r = [];
    for (let k = 1; k < m; k++) {
      const t2 = t * t;
      const t3 = t2 * t;
      r.push((2 * t3 - 3 * t2 + 1) * A[k] + (t3 - 2 * t2 + t) * h * pentes[i][k] + (-2 * t3 + 3 * t2) * B[k] + (t3 - t2) * h * pentes[i + 1][k]);
    }
    return r;
  };
}

/**
 * Volume en tranches horizontales : table de [y, demi-largeur, centre z, demi-profondeur].
 * dome, fond : hauteurs à partir desquelles le volume se referme en calotte.
 */
export function empile(table, { dome = null, fond = null, carre = 0.88 } = {}) {
  const lire = niveaux(table);
  const bas = table[0][0];
  const haut = table[table.length - 1][0];
  const tranche = (y, enfle = 0) => {
    const [w, zc, d] = lire(borne(y, bas, haut));
    let k = 1;
    const B = bas - (fond == null ? 0 : enfle);
    const H = haut + (dome == null ? 0 : enfle);
    if (dome != null && y > dome) k = Math.sqrt(Math.max(0, 1 - ((y - dome) / (H - dome)) ** 2));
    if (fond != null && y < fond) k = Math.sqrt(Math.max(0, 1 - ((fond - y) / (fond - B)) ** 2));
    return { w: (w + enfle) * k, zc, d: (d + enfle) * k };
  };
  const p2 = (x) => Math.sign(x) * Math.abs(x) ** carre;
  return {
    bas,
    haut,
    tranche,
    /** a : angle autour de Y, 0 devant, positif vers la gauche de la personne. */
    point(a, y, p = V(), enfle = 0) {
      const { w, zc, d } = tranche(y, enfle);
      return p.set(p2(Math.sin(a)) * w, y, zc + p2(Math.cos(a)) * d);
    },
    /** Point de la face avant à l'aplomb de (x, y). */
    sur(x, y, enfle = 0, p = V()) {
      const { w, zc, d } = tranche(y, enfle);
      const s = borne(Math.abs(x) / Math.max(1e-5, w), 0, 0.999) ** (1 / carre);
      return p.set(x, y, zc + Math.sqrt(1 - s * s) ** carre * d);
    },
    angleDe(x, y) {
      const { w } = tranche(y);
      return Math.sign(x) * Math.asin(borne(Math.abs(x) / Math.max(1e-5, w), 0, 0.999) ** (1 / carre));
    },
    normale(a, y, enfle = 0) {
      const e = 0.02;
      const h = (haut - bas) * 0.01;
      const du = this.point(a + e, y, V(), enfle).sub(this.point(a - e, y, V(), enfle));
      const dv = this.point(a, y + h, V(), enfle).sub(this.point(a, y - h, V(), enfle));
      return du.cross(dv).normalize();
    },
  };
}

/**
 * Toutes les mesures d'une personne.
 * silhouette : exagérations propres au style (grosse tête de marionnette, membres épais...).
 */
export function mesurer(adn, silhouette = {}) {
  const s = { tete: 1, membres: 1, mains: 1, pieds: 1, tronc: 1, yeux: 1, ...silhouette };
  const H = adn.taille;
  const jeune = borne((17 - adn.age) / 13);
  const vieux = borne((adn.age - 58) / 26);
  const f = adn.genre === 'f' ? borne((adn.age - 9) / 7) : adn.genre === 'm' ? 0 : 0.5;
  const c = adn.corpulence;
  const gras = c > 0 ? 1 + 0.34 * c : 1 + 0.2 * c;
  const hT = H * (0.129 + 0.052 * jeune) * s.tete ** (1 - 0.3 * jeune);
  const C = H - hT;
  const e = s.membres;
  const m = { H, hT, C, jeune, vieux, f, c, gras, silhouette: s };

  m.yHanche = C * (0.6 - 0.05 * jeune);
  m.yGenou = m.yHanche * 0.535;
  m.yCheville = C * 0.052;
  m.yEntrejambe = m.yHanche - C * 0.055;
  m.yTaille = mix(m.yHanche, C, 0.27);
  m.yPoitrine = mix(m.yHanche, C, 0.58);
  m.yEpaule = C * 0.893;
  m.yCou = C * 0.958;
  m.lEpaule = C * (0.112 - 0.013 * f - 0.006 * jeune) * (1 + 0.15 * adn.carrure) * (1 + (gras - 1) * 0.35);
  m.lHanche = C * 0.052 * (1 + 0.1 * f) * (1 + (gras - 1) * 0.5);

  m.r = {
    bras: C * 0.0275 * gras * e, coude: C * 0.0228 * gras * e, poignet: C * 0.0172 * (1 + (gras - 1) * 0.5) * e,
    cuisse: C * 0.0485 * gras * e, genou: C * 0.0325 * gras * e, cheville: C * 0.0225 * (1 + (gras - 1) * 0.5) * e,
    cou: C * 0.0315 * (1 - 0.12 * f) * (1 + (gras - 1) * 0.6) * (0.7 + 0.3 * s.tete),
  };
  m.lBras = C * 0.198;
  m.lAvant = C * 0.17;
  m.main = C * 0.112 * s.mains;
  m.pied = C * 0.165 * s.pieds;

  const ecart = 0.13 + (gras - 1) * 0.25;
  const bras = (cote) => {
    const a = V(cote * m.lEpaule, m.yEpaule - C * 0.012, -C * 0.006);
    const b = a.clone().add(V(cote * Math.sin(ecart) * m.lBras, -Math.cos(ecart) * m.lBras, -C * 0.006));
    return [a, b, b.clone().add(V(cote * Math.sin(ecart * 0.6) * m.lAvant, -Math.cos(ecart * 0.6) * m.lAvant, C * 0.022))];
  };
  const jambe = (cote) => [
    V(cote * m.lHanche, m.yHanche, 0),
    V(cote * m.lHanche * 1.06, m.yGenou, C * 0.006),
    V(cote * m.lHanche * 1.1, m.yCheville, -C * 0.014),
  ];
  m.bras = { G: bras(1), D: bras(-1) };
  m.jambe = { G: jambe(1), D: jambe(-1) };

  // Tronc : du bassin à la base du cou.
  const ventre = Math.max(0, c) * 0.05 + vieux * 0.008;
  const t = s.tronc;
  const T = (y, w, av, ar) => [y, C * w * t, (C * (av - ar)) / 2, (C * (av + ar) * t) / 2];
  m.torse = empile(
    [
      T(m.yEntrejambe, 0.079 * gras, 0.056, 0.07),
      T(m.yHanche, 0.094 * (1 + 0.12 * f) * gras, 0.064 + ventre * 0.4, 0.082 * gras),
      T(mix(m.yHanche, m.yTaille, 0.55), 0.088 * (1 + 0.03 * f) * gras, 0.065 + ventre, 0.067 * gras),
      T(m.yTaille, 0.081 * (1 - 0.1 * f) * gras, 0.061 + ventre, 0.057 * gras),
      T(m.yPoitrine, 0.097 * (1 - 0.06 * f) * (1 + 0.1 * adn.carrure) * mix(1, gras, 0.7), 0.069 + f * 0.012 + ventre * 0.35, 0.069 * mix(1, gras, 0.6)),
      [m.yEpaule - C * 0.014, m.lEpaule * 1.0, -C * 0.006, C * 0.06 * t],
      [mix(m.yEpaule, m.yCou, 0.3), m.lEpaule * 0.86, -C * 0.007, C * 0.054 * t],
      [mix(m.yEpaule, m.yCou, 0.66), m.lEpaule * 0.58, -C * 0.008, C * 0.047 * t],
      [m.yCou, m.r.cou * 1.22, -C * 0.008, m.r.cou * 1.22],
    ],
    { carre: 0.86 },
  );

  // Tête, dans son propre repère : y = 0 sous le menton, y = hT au sommet du crâne.
  const v = adn.visage;
  const L = 1 + 0.055 * v.longueur - 0.055 * jeune;
  const larg = (0.965 + 0.05 * (gras - 1) * 2) / L;
  const mach = 1 + 0.12 * v.machoire + 0.02 * jeune - 0.045 * f * (1 - jeune);
  const joue = 1 + 0.05 * v.joues + 0.07 * jeune + 0.12 * (gras - 1);
  const ment = 1 + 0.16 * v.menton - 0.1 * f * (1 - jeune) + 0.08 * jeune;
  const front = 1 + 0.035 * v.front + 0.03 * jeune;
  const N = (y, w, av, ar) => [y * hT, w * larg * hT, ((av - ar) / 2) * hT, ((av + ar) / 2) * hT];
  m.tete = empile(
    [
      N(0, 0.165 * ment, 0.305 + 0.012 * v.menton, -0.05),
      N(0.1, 0.22 * mix(ment, mach, 0.5), 0.335 + 0.01 * v.menton, 0.07),
      N(0.2, 0.272 * mach, 0.338, 0.185),
      N(0.32, 0.318 * mix(mach, joue, 0.7), 0.343, 0.31),
      N(0.45, 0.342 * joue, 0.342, 0.385),
      N(0.6, 0.352 * front, 0.35, 0.425),
      N(0.76, 0.356 * front, 0.352, 0.435),
      N(1, 0.35 * front, 0.34, 0.43),
    ],
    { dome: 0.56 * hT, fond: 0.13 * hT, carre: 0.93 },
  );
  m.teteY = C;
  m.teteZ = C * 0.012;
  m.pivotTete = V(0, C + hT * 0.12, m.teteZ - hT * 0.1);

  // Emplacement des traits du visage, en fractions de la hauteur de tête.
  const bas = -0.035 * jeune;
  m.face = {
    oeilY: 0.445 + bas, oeilX: (0.148 + 0.03 * (s.yeux - 1)) * (1 + 0.1 * adn.yeux.ecart), oeilR: 0.07 * s.yeux * (1 + 0.16 * adn.yeux.taille + 0.22 * jeune * (s.yeux > 1.1 ? 0.5 : 1)),
    inclinaison: 0.11 * adn.yeux.inclinaison,
    sourcilY: 0.585 + bas * 0.8 + 0.03 * (s.yeux - 1), sourcilL: 0.088 * (1 + 0.1 * adn.yeux.ecart), nezHaut: 0.44 + bas, nezBas: 0.292 - 0.024 * adn.nez.longueur + bas * 0.5,
    nezS: 0.085 * (1 + 0.42 * adn.nez.saillie) * (1 - 0.32 * jeune), nezL: 0.062 * (1 + 0.3 * adn.nez.largeur) * (1 + 0.1 * vieux),
    boucheY: 0.184 + bas * 0.35, boucheL: 0.115 * (1 + 0.2 * adn.bouche.largeur) * (1 - 0.14 * jeune),
    oreilleY: 0.42 + bas, oreilleH: 0.1 * (1 + 0.2 * adn.oreilles.taille + 0.15 * vieux),
  };
  return m;
}

/** Formes d'un œil ouvert à k (0 fermé, 1 ouvert, 1,3 écarquillé). Renvoie le contour et les paupières. */
export function dessinOeil(m, k = 1, n = 18) {
  const { oeilR: r, inclinaison: inc } = m.face;
  const haut = [];
  const bas = [];
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * 2 - 1; // -1 côté nez, 1 côté tempe
    const arc = (1 - x * x) ** 0.62;
    const pente = inc * x * 0.5;
    haut.push([x * r * 1.12, (arc * 1.02 * k - (1 - k) * 0.28 * arc + pente) * r]);
    bas.push([x * r * 1.12, (-arc * 0.74 * Math.min(1.05, 0.62 + 0.4 * k) + pente) * r]);
  }
  return { haut, bas, contour: [...haut, ...bas.slice(1, -1).reverse()], r };
}

/**
 * Bouches de remplacement, comme en animation image par image.
 * ligne : bouche fermée ; contour : bouche ouverte. Coordonnées en fractions de hT, centrées.
 */
export const BOUCHES = {
  neutre: { ligne: [[-0.92, 0.06], [-0.45, -0.02], [0, -0.012], [0.45, -0.02], [0.92, 0.06]] },
  sourire: { ligne: [[-1.12, 0.21], [-0.72, -0.02], [0, -0.16], [0.72, -0.02], [1.12, 0.21]], fossettes: true },
  rire: { contour: [[-1.12, 0.2], [-0.5, 0.13], [0, 0.11], [0.5, 0.13], [1.12, 0.2], [0.86, -0.32], [0.42, -0.62], [0, -0.7], [-0.42, -0.62], [-0.86, -0.32]], dents: true, langue: true },
  triste: { ligne: [[-0.9, -0.2], [-0.45, 0.01], [0, 0.07], [0.45, 0.01], [0.9, -0.2]] },
  serree: { ligne: [[-0.8, -0.1], [-0.4, 0.03], [0, 0.02], [0.4, 0.05], [0.8, -0.05]], epais: 1.35 },
  ronde: { contour: [[-0.42, 0.02], [-0.28, 0.32], [0, 0.42], [0.28, 0.32], [0.42, 0.02], [0.3, -0.38], [0, -0.52], [-0.3, -0.38]] },
  crispee: { contour: [[-0.95, 0.14], [-0.4, 0.2], [0, 0.17], [0.4, 0.2], [0.95, 0.14], [0.9, -0.24], [0.4, -0.32], [0, -0.29], [-0.4, -0.32], [-0.9, -0.24]], dents: true },
  parle: { contour: [[-0.7, 0.06], [-0.3, 0.17], [0, 0.14], [0.3, 0.17], [0.7, 0.06], [0.42, -0.28], [0, -0.38], [-0.42, -0.28]], langue: true },
};

/**
 * Relief du visage, en fractions de hT, à ajouter vers l'avant au point (x, y) : nez, orbites,
 * pommettes, arcade, lèvres et menton. Sert aux styles qui sculptent la peau d'un seul tenant.
 */
export function relief(m, adn, x, y, { force = 1 } = {}) {
  const f = m.face;
  const g = (dx, dy, a, b) => Math.exp(-((dx / a) ** 2) - (dy / b) ** 2);
  const X = Math.abs(x);
  let e = 0;
  e -= 0.03 * g(X - f.oeilX * 0.96, y - f.oeilY - 0.012, f.oeilR * 1.25, f.oeilR * 0.95);
  e += (0.01 + 0.006 * (adn.genre === 'm' ? 1 : 0)) * g(X - f.oeilX * 0.8, y - f.sourcilY + 0.02, 0.12, 0.035);
  e += (0.014 + 0.008 * adn.visage.joues) * g(X - 0.185, y - f.nezBas - 0.02, 0.09, 0.075);
  e += 0.012 * g(x, y - f.boucheY, 0.12, 0.065);
  e -= 0.007 * g(x, y - f.boucheY + 0.062, 0.1, 0.02);
  e += (0.014 + 0.012 * adn.visage.menton) * g(x, y - 0.055, 0.1, 0.05);
  // Nez : arête, pointe ronde et ailes.
  const t = borne((f.nezHaut + 0.03 - y) / (f.nezHaut + 0.03 - f.nezBas));
  const dessous = lisse(f.nezBas - 0.026, f.nezBas + 0.014, y);
  const largeur = f.nezL * (0.24 + 0.34 * t ** 1.8);
  const arete = f.nezS * (0.12 + 0.88 * t ** 1.25) * dessous * lisse(-0.02, 0.12, t);
  let nez = arete * Math.exp(-(Math.abs(x / largeur) ** 2.3));
  nez += f.nezS * 0.3 * g(X - f.nezL * 0.62, y - f.nezBas - 0.016, f.nezL * 0.34, 0.022) * dessous;
  nez += f.nezS * 0.12 * g(x, y - f.nezBas - 0.02 - 0.012 * adn.nez.retrousse, 0.034, 0.028);
  return (e + nez) * force;
}

/** Hauteur de la naissance des cheveux selon la longitude (0 devant, π derrière). */
export function lisiere(a, coupe = 'court') {
  const x = Math.abs(a);
  const recul = coupe === 'degarni' ? 0.17 : 0;
  const pts = [[0, 0.79 + recul], [0.42, 0.8 + recul], [0.8, 0.735 + recul * 0.9], [1.12, 0.6 + recul * 0.5], [1.36, 0.42], [1.72, 0.43], [2.05, 0.28], [2.6, 0.19], [Math.PI, 0.17]];
  let i = 0;
  while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
  return mix(pts[i][1], pts[i + 1][1], lisse(pts[i][0], pts[i + 1][0], x));
}

const COUPE = {
  //        longueur devant / côté / derrière (en hauteur de tête, 0 = menton), volume, ondulation, évasement
  court: { fin: [0.77, 0.47, 0.26], vol: 0.05, onde: 0, bout: 0.012 },
  raie: { fin: [0.74, 0.5, 0.28], vol: 0.06, onde: 0, bout: 0.008, peigne: 1 },
  brosse: { fin: [0.8, 0.5, 0.3], vol: 0.03, onde: 0, bout: 0.01, dresse: 0.13 },
  degarni: { fin: [0.95, 0.42, 0.22], vol: 0.032, onde: 0, bout: 0.014 },
  afro: { fin: [0.78, 0.45, 0.25], vol: 0.24, onde: 0, bout: 0 },
  carre: { fin: [0.62, 0.075, 0.09], vol: 0.075, onde: 0, bout: -0.02 },
  milong: { fin: [0.6, -0.04, -0.12], vol: 0.07, onde: 0.008, tours: 1.4, bout: 0.03 },
  long: { fin: [0.55, -0.52, -0.72], vol: 0.065, onde: 0.006, tours: 1.2, bout: 0.0 },
  ondule: { fin: [0.55, -0.42, -0.6], vol: 0.09, onde: 0.026, tours: 3.2, bout: 0.03 },
};

/**
 * Chevelure en mèches guides. Chaque mèche est une ligne de points posée sur le crâne puis tombant
 * sous son poids ; chaque style la traduit en ruban, boudin, bande de papier, prisme ou touches.
 * @returns {{ calotte: Function|null, meches: {pts: THREE.Vector3[], l: number, e: number, zone: string}[], boules: {c: THREE.Vector3, r: number, genre: string}[] }}
 */
export function coiffer(adn, m, { densite = 1, volume = 1 } = {}) {
  const { coupe, raie, volume: v, frange } = adn.cheveux;
  const h = m.hT;
  const T = m.tete;
  const A = creerAlea(`${adn.graine}/${coupe}/${adn.relances?.cheveux || 0}/meches`);
  const meches = [];
  const boules = [];
  if (coupe === 'chauve') return { calotte: null, meches, boules, lisiere: (a) => lisiere(a, coupe) * h };
  const vol = (1 + 0.45 * v) * volume;
  const sur = (a, y, e = 0) => T.point(a, y * h, V(), e * h);
  const bord = (a) => lisiere(a, coupe);
  const epaisseur = coupe === 'rase' ? 0.008 : coupe === 'afro' ? COUPE.afro.vol * (1 + 0.4 * v) : coupe === 'boucle' ? 0.05 : 0.018;
  const calotte = { epaisseur: epaisseur * h, bord: (a) => bord(a) * h };
  if (coupe === 'rase' || coupe === 'afro') return { calotte, meches, boules, lisiere: (a) => bord(a) * h };

  if (coupe === 'boucle') {
    // Boucles réparties en spirale régulière sur le cuir chevelu, plus lâches vers les pointes.
    const nb = Math.round(118 * densite);
    for (let i = 0; i < nb; i++) {
      const a = ((i * 2.39996) % (Math.PI * 2)) - Math.PI;
      const y = 1 - 0.99 * ((i + 0.5) / nb) ** 0.92;
      const y0 = bord(a) - 0.05 - 0.1 * lisse(1.2, 1.7, Math.abs(a));
      if (y < y0) continue;
      const e = (0.045 + 0.06 * Math.sin(Math.min(1, (y - y0) / 0.42) * Math.PI * 0.5)) * vol;
      const p = sur(a, Math.min(0.985, y), e * A.entre(0.8, 1.15));
      p.y += 0.035 * h * lisse(0.72, 1, y);
      boules.push({ c: p, r: h * A.entre(0.066, 0.092) * (0.85 + 0.15 * vol), genre: 'boucle', a, sens: A.signe() });
    }
    if (frange) {
      for (let i = 0; i < 6; i++) {
        const a = mix(-0.75, 0.75, i / 5);
        boules.push({ c: sur(a, 0.725 + A.entre(-0.02, 0.02), 0.05), r: h * A.entre(0.06, 0.078), genre: 'boucle', a, sens: A.signe() });
      }
    }
    return { calotte, meches, boules, lisiere: (a) => bord(a) * h };
  }

  const relevee = coupe === 'chignon' || coupe === 'queue' || coupe === 'tresses';
  if (relevee) {
    const noeuds =
      coupe === 'tresses' ? [1, -1].map((s) => sur(s * 1.95, 0.26, 0.05)) : [sur(Math.PI, coupe === 'chignon' ? 0.8 : 0.66, coupe === 'chignon' ? 0.05 : 0.03)];
    const n = Math.round(24 * densite);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2 - Math.PI;
      const cote = coupe === 'tresses' ? Math.sign(a - raie * 0.12 || 1) : 1;
      const K = noeuds[coupe === 'tresses' ? (cote > 0 ? 0 : 1) : 0];
      const b0 = bord(a) + 0.012;
      const aK = coupe === 'tresses' ? cote * 1.95 : Math.sign(a || 1) * Math.PI;
      const pts = [sur(a, b0, 0.012)];
      const yK = K.y / h;
      for (const t of [0.3, 0.6, 0.85]) {
        const aa = mix(a, aK, t ** 1.05);
        const bosse = Math.sin(t * Math.PI) * (0.09 + 0.22 * Math.max(0, Math.cos(a)));
        pts.push(sur(aa, Math.min(0.985, mix(b0, yK, t) + bosse * (coupe === 'tresses' ? 0.9 : 1)), 0.03 * vol + 0.012));
      }
      pts.push(K.clone());
      meches.push({ pts, l: 0.16 * h, e: 0.036 * h, zone: 'tiree' });
    }
    if (coupe === 'chignon') boules.push({ c: noeuds[0].clone().add(V(0, 0.05 * h, -0.09 * h)), r: 0.155 * h * (1 + 0.15 * v), genre: 'chignon' });
    if (coupe === 'queue') {
      const K = noeuds[0];
      for (let i = 0; i < Math.round(7 * densite); i++) {
        const q = (i / 6 - 0.5) * 2;
        const L = (0.95 + 0.2 * v) * h * A.entre(0.85, 1.05);
        meches.push({ pts: [K.clone(), K.clone().add(V(q * 0.05 * h, 0.02 * h, -0.15 * h)), K.clone().add(V(q * 0.1 * h, -0.3 * h, -0.24 * h + Math.abs(q) * 0.03 * h)), K.clone().add(V(q * 0.08 * h, -0.65 * h, -0.17 * h)), K.clone().add(V(q * 0.035 * h, -L, -0.13 * h))], l: 0.12 * h, e: 0.05 * h, zone: 'queue' });
      }
      boules.push({ c: K.clone().add(V(0, 0, -0.03 * h)), r: 0.055 * h, genre: 'lien' });
    }
    if (coupe === 'tresses') {
      noeuds.forEach((K, i) => {
        const s = i ? -1 : 1;
        const L = (0.78 + 0.16 * v) * h;
        const pts = [K.clone()];
        for (const t of [0.25, 0.5, 0.75, 1]) pts.push(K.clone().add(V(s * (0.05 + 0.05 * Math.sin(t * 3)) * h, -t * L, (0.05 + 0.2 * t) * h)));
        meches.push({ pts, l: 0.13 * h, e: 0.12 * h, zone: 'tresse' });
        boules.push({ c: pts[4].clone(), r: 0.05 * h, genre: 'lien' });
      });
    }
  } else {
    const P = COUPE[coupe];
    const n = Math.round(26 * densite);
    const longue = P.fin[1] < 0.2;
    const etages = longue ? [1, 0.8] : [1, 0.62];
    etages.forEach((etage, rang) => {
      const nb = rang ? Math.round(n * 0.62) : n;
      for (let i = 0; i < nb; i++) {
        const a = ((i + 0.5 + A.entre(-0.22, 0.22)) / nb) * Math.PI * 2 - Math.PI;
        const x = Math.abs(a);
        if (longue && x < 0.82) continue;
        // Longueur : devant, côtés, derrière.
        let fin = x < 1.2 ? mix(P.fin[0], P.fin[1], lisse(0.5, 1.25, x)) : mix(P.fin[1], P.fin[2], lisse(1.5, 2.6, x));
        if (longue && x < 1.35) fin = mix(0.3, P.fin[1], lisse(0.8, 1.15, x));
        if (!longue) fin = Math.max(fin, bord(a) - 0.05);
        if (coupe === 'degarni' && x < 1.05) continue;
        fin = mix(0.86, fin, etage) + A.entre(-0.025, 0.025);
        // Départ : la raie devant, l'épi derrière.
        const dz = x < 1.7 ? mix(0.16, -0.06, x / 1.7) : -0.12;
        const xr = raie * 0.24 * (x < 1.9 ? 1 : 0.3);
        const depart = V(xr * h, 0, dz * h);
        depart.y = hauteurCrane(T, depart.x, depart.z, h) + 0.02 * h;
        const pts = [depart];
        const e0 = P.vol * vol + rang * 0.022;
        const balaie = (P.peigne ? 0.5 : 0.16) * -Math.sign(raie || 1) * Math.max(0, Math.cos(a));
        const ySurf = Math.max(fin, longue ? 0.46 : fin);
        const etapes = P.dresse ? [0.3, 0.65, 1] : [0.18, 0.4, 0.66, 0.86, 1];
        for (const t of etapes) {
          const y = mix(0.965, ySurf, t ** 0.92);
          const aa = a + balaie * t * (x < 1.4 ? 1 : 0);
          const p = sur(aa, y, e0 * (0.55 + 0.75 * Math.sin(Math.min(1, t * 0.85 + 0.12) * Math.PI)) + (t === 1 ? P.bout : 0) + 0.012);
          if (P.dresse) p.add(sur(aa, y, 0.3).sub(sur(aa, y, 0)).multiplyScalar(0.6 * t).add(V(0, P.dresse * h * t * (0.6 + 0.5 * Math.cos(a)), 0)));
          pts.push(p);
        }
        if (longue) {
          const d = pts[pts.length - 1].clone();
          const dos = lisse(1.5, 2.3, x);
          const reste = (ySurf - fin) * h;
          for (const t of [0.35, 0.7, 1]) {
            const q = d.clone();
            q.y -= reste * t;
            const sort = P.bout * h * t * t;
            q.x += Math.sign(d.x) * sort - d.x * 0.12 * t;
            // Devant l'épaule ou dans le dos, jamais au travers.
            q.z += dos > 0.5 ? -0.05 * h * t : lisse(0.35, 1, (reste * t) / h) * 0.2 * h * (x < 1.45 ? 1 : -1.1);
            pts.push(q);
          }
        }
        if (P.onde) {
          const ph = A.entre(0, 6.28);
          for (let k = 1; k < pts.length; k++) {
            const t = k / (pts.length - 1);
            const dir = V(Math.cos(a), 0, -Math.sin(a));
            pts[k].addScaledVector(dir, Math.sin(t * P.tours * 6.283 + ph) * P.onde * h).add(V(0, 0, 0));
          }
        }
        meches.push({ pts, l: (longue ? 0.15 : 0.17) * h, e: (longue ? 0.055 : 0.048) * h, zone: x < 0.75 ? 'front' : x < 1.9 ? 'cote' : 'dos', rang });
      }
    });
  }
  if (frange && !relevee) {
    const nb = Math.round(8 * densite);
    for (let i = 0; i < nb; i++) {
      const a = mix(-0.88, 0.88, (i + 0.5) / nb);
      const d = -Math.sign(raie || 1) * 0.14;
      meches.push({ pts: [sur(a * 0.55, 0.955, 0.035), sur(a * 0.85, 0.85, 0.055 * vol + 0.02), sur(a + d * 0.5, 0.74, 0.045 * vol + 0.02), sur(a + d, 0.632 + A.entre(-0.015, 0.02) + 0.03 * a * a, 0.03)], l: 0.13 * h, e: 0.04 * h, zone: 'frange', rang: 0 });
    }
  }
  return { calotte, meches, boules, lisiere: (a) => bord(a) * h };
}

/** Hauteur du crâne à l'aplomb de (x, z). */
function hauteurCrane(T, x, z, h) {
  let lo = 0.6 * h;
  let hi = h;
  for (let i = 0; i < 18; i++) {
    const y = (lo + hi) / 2;
    const { w, zc, d } = T.tranche(y);
    const dedans = (x / Math.max(1e-6, w)) ** 2 + ((z - zc) / Math.max(1e-6, d)) ** 2 < 1;
    if (dedans) lo = y;
    else hi = y;
  }
  return lo;
}

/** Chaussure en tranches, posée au sol, pointe vers +Z, cheville à l'origine en x et z. */
export function chaussure(m, type) {
  const L = m.pied;
  const w = L * 0.2;
  const hautes = { bottines: 0.42, bottes: 1.15, baskets: 0.32, souliers: 0.26 };
  const h = L * hautes[type];
  const s = L * (type === 'bottes' || type === 'bottines' ? 0.11 : 0.1);
  const r = m.r.cheville * 1.3;
  const N = (y, ww, av, ar) => [y, ww, (av - ar) / 2, (av + ar) / 2];
  const cou = Math.min(h * 0.75, L * 0.3);
  const table = [N(0, w, L * 0.7, L * 0.26), N(s, w * 1.02, L * 0.715, L * 0.27), N(s + (cou - s) * 0.45, w * 0.98, L * 0.6, L * 0.262), N(cou, Math.max(r * 1.12, w * 0.7), Math.max(r * 1.45, L * 0.2), Math.max(r * 1.3, L * 0.19))];
  if (type === 'bottes') {
    // La tige suit l'axe du tibia, légèrement en avant de la cheville.
    const axe = (y) => ((y - m.yCheville) / (m.yGenou - m.yCheville)) * m.C * 0.02;
    const tige = (y, R) => [y, R, axe(y), R];
    table.push(tige(mix(cou, h, 0.45), m.r.genou * 1.14), tige(h, m.r.genou * 1.3 + 0.008));
  } else if (h > cou * 1.15) table.push(N(h, r * 1.2, r * 1.2, r * 1.2));
  return { vol: empile(table, { carre: 0.8 }), semelle: s, haut: table[table.length - 1][0], L, w, cou };
}
