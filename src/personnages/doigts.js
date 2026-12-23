/**
 * Des doigts qui se referment sur ce qu'ils tiennent : chacun plie, phalange après phalange, jusqu'à toucher ; le pouce vient en face.
 *
 * On travaille dans la main « bras en croix, paume vers le sol », origine au poignet :
 *   x : vers le bout des doigts (x négatif à droite), y : le dos de la main, z : le pouce. Mètres, à la taille du corps moyen.
 */
import * as THREE from 'three';
import { MAINS } from './poses.js';

const V = (...a) => new THREE.Vector3(...a);
const Q = () => new THREE.Quaternion();
const RAD = Math.PI / 180;
/** Peau de la paume, sous l'axe de la main ; et le creux où vient se loger ce que l'on serre. */
export const PAUME = 0.026;
export const CREUX = 0.086;

const DOIGTS = ['index', 'middle', 'ring', 'pinky'];
/** Chair des doigts du côté de la paume, au début et à la fin de chaque phalange. */
const CHAIR = {
  index: [0.016, 0.0145, 0.0125, 0.0085],
  middle: [0.017, 0.0145, 0.0125, 0.0085],
  ring: [0.016, 0.0135, 0.0115, 0.008],
  pinky: [0.0135, 0.0115, 0.0095, 0.007],
  thumb: [0.017, 0.012, 0.0115, 0.0095],
};
/** Pli le plus fort de chaque articulation. */
const PLIS = { index: [86, 104, 72], middle: [88, 106, 74], ring: [88, 104, 72], pinky: [88, 100, 72] };
/** Pouce : écart sous la paume, retour vers les doigts, tour sur lui-même, puis ses deux plis. Du moins au plus, en degrés. */
const POUCE = {
  bornes: [
    [-60, 30],
    [-36, 26],
    [-10, 62],
    [-6, 56],
    [-8, 74],
  ],
  // Attitudes de repos, et points de départ de la recherche.
  serre: [-14, 0, 24, 18, 22],
  ouvert: [6, -14, 6, 6, 8],
  departs: [
    [-14, 0, 24, 18, 22],
    [-32, 6, 52, 24, 40],
    [-38, -10, 40, 8, 14],
    [-24, 14, 34, 40, 50],
    [-54, -4, 50, 6, 20],
    [16, -16, 0, 6, 6],
  ],
};

/** Squelette d'un doigt : départ, puis longueur de chaque phalange, doigts tendus, dans les axes de la main. */
function phalanges(perso, c, d) {
  perso.phalanges ??= new Map();
  const cle = `${d}_${c}`;
  if (!perso.phalanges.has(cle)) {
    const pas = [1, 2, 3].map((i) =>
      perso.os
        .get(`${d}_0${i}_${c}`)
        .userData.repos.p.clone()
        .applyQuaternion(perso.repos(i === 1 ? `hand_${c}` : `${d}_0${i - 1}_${c}`)),
    );
    const { joints: j } = perso.sq;
    pas.push(
      pas[2]
        .clone()
        .normalize()
        .multiplyScalar(j[`${d}_03_${c}`].distanceTo(j[`${d}_04_leaf_${c}`])),
    );
    perso.phalanges.set(cle, pas);
  }
  return perso.phalanges.get(cle);
}

/** Déplie un doigt : place des trois articulations et du bout (p), et rotation de chaque phalange depuis le doigt tendu (r). */
function deplier(pas, tours, lieu) {
  lieu.p[0].copy(pas[0]);
  for (let i = 0; i < 3; i++) {
    if (i) lieu.r[i].copy(lieu.r[i - 1]).multiply(tours[i]);
    else lieu.r[0].copy(tours[0]);
    lieu.p[i + 1]
      .copy(pas[i + 1])
      .applyQuaternion(lieu.r[i])
      .add(lieu.p[i]);
  }
  return lieu;
}
const creerLieu = () => ({ p: [V(), V(), V(), V()], r: [Q(), Q(), Q()] });

/** Direction et place, dans la main, d'un objet tenu du bout des doigts. */
export function dansLaMain(nom, rayon, s, k) {
  const { lieu, axe } = FINES[nom];
  return [V(s * axe[0], axe[1], axe[2]).normalize(), V(s * lieu[0] * k, lieu[1] * k, lieu[2] * k + (nom === 'clef' ? rayon : 0))];
}

/**
 * Ce qu'on tient, vu de la main : distance signée d'un point à sa surface (négative dedans).
 * barre : cylindre de ce rayon ; axe : sa direction dans la main. boule, galbe : surface bombée sous la paume.
 * plat : une surface plane. bord : le haut d'une paroi de cette épaisseur, que les doigts enjambent. debout : un objet rond posé sur la paume.
 * pince, clef, plume : un petit objet de ce rayon, du bout des doigts (FINES).
 */
function surface(forme, s, k) {
  const { barre, boule, galbe, plat, bord, debout, axe = [0, 0, 1], creux = CREUX } = forme;
  const x0 = s * creux * k;
  const fine = fineDe(forme);
  if (fine) {
    const [a, c] = dansLaMain(...fine, s, k);
    const w = V();
    return (p) => {
      w.copy(p).sub(c);
      return w.addScaledVector(a, -w.dot(a)).length() - fine[1];
    };
  }
  if (barre !== undefined) {
    const a = V(...axe).normalize();
    const c = V(x0, -PAUME * k - barre, 0);
    const w = V();
    return (p) => {
      w.copy(p).sub(c);
      return w.addScaledVector(a, -w.dot(a)).length() - barre;
    };
  }
  if (boule !== undefined || galbe !== undefined) {
    const r = boule ?? galbe;
    const c = V(x0, -PAUME * k - r, 0);
    return (p) => p.distanceTo(c) - r;
  }
  if (bord !== undefined) {
    // La face que descendent les doigts est juste avant leur première articulation.
    const milieu = s * (LISIERE * k - bord / 2);
    return (p) => {
      const [x, y] = [Math.abs(p.x - milieu) - bord / 2, p.y + PAUME * k];
      return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(0, Math.max(x, y));
    };
  }
  if (debout !== undefined)
    return (p) => {
      const [r, y] = [Math.hypot(p.x - x0, p.z) - debout, p.y + PAUME * k];
      return Math.hypot(Math.max(r, 0), Math.max(y, 0)) + Math.min(0, Math.max(r, y));
    };
  if (plat) return (p) => p.y + PAUME * k;
  throw new Error(
    `Forme inconnue : ${JSON.stringify(forme)}. Choix : barre, boule, galbe, plat, bord, debout, pince, clef, plume, ou une main de poses.js (${Object.keys(MAINS).join(', ')})`,
  );
}
/**
 * Prises du bout des doigts. lieu : où est l'objet dans la main ; axe : sa direction ; face : de quel côté le pouce appuie ;
 * plis : jusqu'où plie chaque doigt, moins fermé qu'un poing.
 */
export const FINES = {
  // Entre la pulpe du pouce et celles de l'index et du majeur : cigarette, aiguille, bague, pièce.
  pince: {
    lieu: [0.109, -0.079, 0.014],
    axe: [0, 0, 1],
    face: [-0.95, -0.3, 0],
    plis: { index: [56, 62, 34], middle: [58, 64, 34], ring: [64, 64, 34], pinky: [66, 62, 34] },
  },
  // Couché sur le côté de l'index replié, le pouce dessus : clef, stylet, baguette, télécommande.
  clef: {
    lieu: [0.108, -0.026, 0.031],
    axe: [0.97, -0.24, 0],
    face: [0, 0.2, 0.98],
    plis: { index: [50, 82, 44], middle: [64, 88, 48], ring: [68, 88, 48], pinky: [70, 84, 48] },
  },
  // Pincé entre le pouce et l'index, couché dans le creux qui les sépare : crayon, stylo, pinceau.
  plume: {
    lieu: [0.124, -0.07, 0.03],
    axe: [0.6, -0.77, -0.2],
    face: [-0.6, -0.4, 0.7],
    plis: { index: [52, 50, 22], middle: [62, 62, 30], ring: [68, 72, 36], pinky: [70, 74, 38] },
  },
};
/** Celle qu'une forme demande, s'il y en a une : [nom, rayon de l'objet]. */
export const fineDe = (forme) =>
  (typeof forme === 'object' &&
    Object.keys(FINES)
      .map((n) => [n, forme[n]])
      .find(([, r]) => r !== undefined)) ||
  null;

/** Où un bord passe sous la main, depuis le poignet. */
export const LISIERE = 0.099;

/** Distance à un segment. */
const versSegment = (() => {
  const [ab, ap] = [V(), V()];
  return (p, a, b) => {
    ab.copy(b).sub(a);
    ap.copy(p).sub(a);
    const t = Math.min(1, Math.max(0, ap.dot(ab) / ab.lengthSq()));
    return ap.addScaledVector(ab, -t).length();
  };
})();

/** Referme la main autour d'une forme : la rotation de chaque phalange, depuis le doigt tendu. sauf : doigts qui restent tendus. */
function refermer(perso, c, forme, distance = null) {
  const s = c === 'l' ? 1 : -1;
  const k = perso.sq.echelle;
  const plate = !!distance || forme.plat || forme.galbe !== undefined;
  // Sur une surface bombée vers eux, les doigts peuvent se relever.
  const depart = distance ? -26 : -12;
  distance ??= surface(forme, s, k);
  const plisMax = FINES[fineDe(forme)?.[0]]?.plis ?? PLIS;
  const main = {};
  const z = V(0, 0, 1);
  const y = V(0, 1, 0);
  const [point, sens] = [V(), V()];
  // Doigts à peine écartés, un peu plus sur une surface plate.
  const ecarts = plate ? { index: 3, middle: 0, ring: -3, pinky: -7 } : { index: 1, middle: 0, ring: -1, pinky: -3 };
  const places = [];
  for (const d of DOIGTS) {
    const pas = phalanges(perso, c, d);
    const lieu = creerLieu();
    const tours = [Q(), Q(), Q()];
    const plis = [depart, 6, 4];
    const poser = () => {
      tours.forEach((q, i) => q.setFromAxisAngle(z, -plis[i] * s * RAD));
      tours[0].premultiply(Q().setFromAxisAngle(y, -ecarts[d] * s * RAD));
      return deplier(pas, tours, lieu);
    };
    const touche = (de) => {
      poser();
      for (let i = de; i < 3; i++) {
        sens.set(0, -1, 0).applyQuaternion(lieu.r[i]);
        for (const t of [0.35, 0.65, 0.95]) {
          const chair = (CHAIR[d][i] + (CHAIR[d][i + 1] - CHAIR[d][i]) * t) * k;
          if (
            distance(
              point
                .copy(lieu.p[i])
                .lerp(lieu.p[i + 1], t)
                .addScaledVector(sens, chair),
            ) < 0
          )
            return true;
        }
      }
      return false;
    };
    // Le doigt descend souple, puis chaque phalange continue seule quand la précédente touche.
    if (forme.sauf?.includes(d)) plis.splice(0, 3, 6, 8, 5);
    else for (const [i, max] of plisMax[d].entries()) while (plis[i] < max && !touche(i)) plis[i] += 2;
    poser();
    places.push(lieu);
    tours.forEach((q, i) => (main[`${d}_0${i + 1}_${c}`] = q));
  }
  opposer(perso, c, forme, distance, places, plate || forme.debout !== undefined).forEach((q, i) => (main[`thumb_0${i + 1}_${c}`] = q));
  return main;
}

/** Le pouce : il vient toucher l'objet, ou les doigts qui l'entourent, sans entrer dedans, en restant le plus à l'aise possible. */
function opposer(perso, c, forme, distance, places, ouvert) {
  const s = c === 'l' ? 1 : -1;
  const k = perso.sq.echelle;
  const pas = phalanges(perso, c, 'thumb');
  const d0 = pas[1].clone().normalize();
  // Charnière de ses plis, perpendiculaire à lui ; et la face de sa pulpe.
  const h0 = V(0.45, 0.85 * s, 0.25 * s);
  h0.addScaledVector(d0, -h0.dot(d0)).normalize();
  const f0 = V().crossVectors(h0, d0);
  const [z, y] = [V(0, 0, s), V(0, s, 0)];
  const [point, sens, bout] = [V(), V(), V()];
  const essai = Q();
  const tours = [Q(), Q(), Q()];
  const lieu = creerLieu();
  // Il se referme en face de la paume, pas du côté des doigts : c'est lui qui verrouille la prise.
  const fine = fineDe(forme);
  let [axe, coeur, face] = [null, null, V(-0.35 * s, -0.94, 0)];
  if (fine) {
    [axe, coeur] = dansLaMain(...fine, s, k);
    const [x, y, z] = FINES[fine[0]].face;
    face = V(s * x, y, z);
  } else if (forme.barre !== undefined) [axe, coeur] = [V(...(forme.axe ?? [0, 0, 1])).normalize(), V(s * (forme.creux ?? CREUX) * k, -PAUME * k - forme.barre, 0)];
  const repos = ouvert ? POUCE.ouvert : POUCE.serre;
  const poser = (x) => {
    tours[0].setFromAxisAngle(y, x[1] * RAD).multiply(essai.setFromAxisAngle(z, x[0] * RAD));
    tours[0].multiply(essai.setFromAxisAngle(d0, x[2] * RAD));
    tours[1].setFromAxisAngle(h0, x[3] * RAD);
    tours[2].setFromAxisAngle(h0, x[4] * RAD);
    return deplier(pas, tours, lieu);
  };
  // Distance d'un point du pouce, d'épaisseur `rayon`, à tout ce qui l'entoure.
  const autour = (p, rayon) => {
    let m = distance(p) - rayon;
    for (const [n, l] of places.entries())
      if (n < 3)
        for (let i = 0; i < 3; i++) {
          const fin = 0.0085 * k;
          m = Math.min(m, versSegment(p, l.p[i], l.p[i + 1]) - fin - rayon);
        }
    return m;
  };
  const juger = (x) => {
    poser(x);
    let cout = 0;
    for (const [i, t] of [
      [0, 0.75],
      [1, 0.3],
      [1, 0.7],
      [2, 0.2],
      [2, 0.6],
      [2, 0.95],
    ]) {
      const chair = (CHAIR.thumb[i] + (CHAIR.thumb[i + 1] - CHAIR.thumb[i]) * t) * k * 0.9;
      const creve = -autour(point.copy(lieu.p[i]).lerp(lieu.p[i + 1], t), chair);
      if (creve > 0) cout += (creve / 0.0018) ** 2;
    }
    // La pulpe appuie sur ce qu'elle trouve en face.
    sens.copy(f0).applyQuaternion(lieu.r[2]);
    point
      .copy(lieu.p[2])
      .lerp(lieu.p[3], 0.6)
      .addScaledVector(sens, CHAIR.thumb[2] * k);
    const vide = Math.abs(autour(point, 0)) / 0.006;
    cout += (3 * vide * vide) / (1 + (vide * vide) / 12);
    if (axe) {
      if (!fine) cout += 5 * bout.copy(lieu.p[3]).sub(lieu.p[2]).normalize().dot(axe) ** 2;
      point.copy(lieu.p[2]).lerp(lieu.p[3], 0.6).sub(coeur);
      // Du bout des doigts, il appuie là où est l'objet, pas plus loin.
      if (fine) cout += (point.dot(axe) / 0.012) ** 2;
      point.addScaledVector(axe, -point.dot(axe)).normalize();
      cout += (fine ? 6 : 3) * (1 - point.dot(face)) ** 2;
    }
    x.forEach((v, i) => {
      const [bas, haut] = POUCE.bornes[i];
      cout += 1.2 * ((v - repos[i]) / (haut - bas)) ** 2 + (Math.max(0, bas - v, v - haut) / 3) ** 2;
    });
    return cout;
  };
  let mieux = null;
  for (const depart of POUCE.departs) {
    const x = [...depart];
    let c0 = juger(x);
    for (const pas of [12, 9, 6, 4, 3, 2, 1])
      for (let i = 0; i < 5; i++)
        for (const sens of [pas, -pas]) {
          x[i] += sens;
          const c1 = juger(x);
          if (c1 < c0) {
            c0 = c1;
            break;
          }
          x[i] -= sens;
        }
    if (!mieux || c0 < mieux[0]) mieux = [c0, x];
  }
  poser(mieux[1]);
  return tours;
}

/** Rotations « bras en croix » d'une main, telles que les os les portent : [nom, orientation dans le parent]. */
const porter = (perso, c, tours) =>
  ['thumb', ...DOIGTS].flatMap((d) =>
    [1, 2, 3].map((i) => {
      const nom = `${d}_0${i}_${c}`;
      const parent = perso.repos(i === 1 ? `hand_${c}` : `${d}_0${i - 1}_${c}`).invert();
      return [nom, parent.multiply(tours[nom]).multiply(perso.repos(nom))];
    }),
  );

/** Rotations d'une main de poses.js, ou d'une forme à serrer. */
function toursDe(perso, c, forme) {
  if (typeof forme !== 'string') return refermer(perso, c, forme);
  if (!MAINS[forme]) throw new Error(`Main inconnue : ${forme}. Choix : ${Object.keys(MAINS).join(', ')}`);
  const e = new THREE.Euler();
  const tours = {};
  for (const d of ['thumb', ...DOIGTS])
    for (const i of [1, 2, 3]) {
      const nom = `${d}_0${i}_${c}`;
      const [x = 0, y = 0, z = 0] = MAINS[forme][nom] ?? [];
      tours[nom] = Q().setFromEuler(e.set(x * RAD, y * RAD, z * RAD, 'XYZ'));
    }
  return tours;
}

/** Orientations des phalanges pour une main : son nom dans poses.js, ou la forme à serrer. Calculées une fois, partagées par les doublures. */
function formerMain(perso, c, forme) {
  perso.formes ??= new Map();
  const cle = `${c}|${JSON.stringify(forme)}`;
  if (!perso.formes.has(cle)) perso.formes.set(cle, porter(perso, c, toursDe(perso, c, forme)));
  return perso.formes.get(cle);
}

/** Doigts posés sur un corps : distance(point de la main) donne le relief de sa peau. */
export const epouser = (perso, c, distance) => porter(perso, c, refermer(perso, c, {}, distance));

/** Où est la pulpe d'un doigt, dans la main, quand elle a cette forme : de quoi toucher du bout des doigts. */
export function pulpe(perso, c, forme, doigt) {
  const d = { pouce: 'thumb', index: 'index', majeur: 'middle', annulaire: 'ring', auriculaire: 'pinky' }[doigt];
  if (!d) throw new Error(`Doigt inconnu : ${doigt}. Choix : pouce, index, majeur, annulaire, auriculaire`);
  const tours = toursDe(perso, c, forme);
  const { p, r } = deplier(
    phalanges(perso, c, d),
    [1, 2, 3].map((i) => tours[`${d}_0${i}_${c}`]),
    creerLieu(),
  );
  return p[2]
    .clone()
    .lerp(p[3], 0.75)
    .addScaledVector(V(0, -1, 0).applyQuaternion(r[2]), CHAIR[d][3] * perso.sq.echelle)
    .toArray();
}

/** Donne leur place aux doigts. force : de 0 (telle que le geste les laisse) à 1. */
export function poserDoigts(perso, orientations, force = 1) {
  for (const [nom, q] of orientations) {
    const os = perso.os.get(nom);
    if (force < 1) os.quaternion.slerp(q, force);
    else os.quaternion.copy(q);
  }
}
export const appliquerMain = (perso, c, forme, force = 1) => poserDoigts(perso, formerMain(perso, c, forme), force);
