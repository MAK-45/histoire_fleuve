/**
 * Ce qu'un bras humain sait faire, et comment lire l'état d'un bras dans un squelette posé.
 *
 * Tout se lit dans les axes du corps debout, bras en croix, paumes vers le sol, pouces devant :
 *   bras vers ±X, paume vers -Y, pouce vers +Z ; le coude plie en ramenant l'avant-bras vers l'avant.
 * Angles en degrés. s vaut 1 à gauche, -1 à droite.
 */
import * as THREE from 'three';

const DEG = 180 / Math.PI;
const V = (...a) => new THREE.Vector3(...a);
const Q = () => new THREE.Quaternion();

/** Au-delà, une articulation est cassée. « aise » : en deçà, le geste paraît naturel. */
export const LIMITES = {
  coude: { max: 146, aise: 130 },
  /** Rotation de l'avant-bras sur lui-même : 0, le pouce est dans le plan du coude (poignée de main) ; positif, la paume se tourne vers le sol. */
  avantBras: { min: -88, max: 88 },
  /** Poignet : la paume se rapproche de l'avant-bras (flexion) ou s'en éloigne (extension) ; la main part du côté du pouce ou du petit doigt. */
  poignet: { flexion: 74, extension: 66, pouce: 22, auriculaire: 34 },
  /** Rotation du bras sur lui-même, selon où il pointe : [vers l'extérieur, vers l'intérieur]. */
  epaule: { bas: [-80, 95], devant: [-95, 60], cote: [-95, 70], haut: [-160, 10], arriere: [-60, 98] },
};

const carre = (x) => x * x;

/** Rotations permises au bras quand il pointe vers (x, y, z), dans les axes du buste. Écrit [min, max] dans r. */
export function amplitudeEpaule(x, y, z, r) {
  const { bas, devant, cote, haut, arriere } = LIMITES.epaule;
  const [b, d, c, h, a] = [y < 0 ? y * y : 0, z > 0 ? z * z : 0, x * x, y > 0 ? y * y : 0, z < 0 ? z * z : 0];
  const n = b + d + c + h + a || 1;
  for (const i of [0, 1]) r[i] = (b * bas[i] + d * devant[i] + c * cote[i] + h * haut[i] + a * arriere[i]) / n;
  return r;
}

/** Tension d'un poignet : 0 au repos, 1 à la limite, davantage s'il est cassé. */
export function tensionPoignet(flexion, deviation) {
  const { flexion: f, extension: e, pouce: p, auriculaire: a } = LIMITES.poignet;
  return Math.sqrt(carre(flexion / (flexion > 0 ? f : e)) + carre(deviation / (deviation > 0 ? p : a)));
}

const orient = (o) => o.getWorldQuaternion(Q());
/** De combien un os a tourné depuis le corps debout bras en croix. */
export const rotationOs = (perso, nom) => orient(perso.os.get(nom)).multiply(perso.repos(nom).invert());

const repere = (x, y) => new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y));

/** Axes du bras et de l'avant-bras de la base, bras en croix, et charnière du coude pour chacun. */
export function axesBras(perso, c) {
  perso.axesBras ??= {};
  if (perso.axesBras[c]) return perso.axesBras[c];
  const s = c === 'l' ? 1 : -1;
  const lieu = (n) => perso.base.get(`${n}_${c}`).p;
  const axe = (a, b) => lieu(b).clone().sub(lieu(a)).normalize();
  const charniere = (a) =>
    V(0, -s, 0)
      .addScaledVector(a, s * a.y)
      .normalize();
  const [bras, avant] = [axe('upperarm', 'lowerarm'), axe('lowerarm', 'hand')];
  return (perso.axesBras[c] = { s, bras, avant, plisBras: charniere(bras), plisAvant: charniere(avant) });
}

/** Torsion de l'avant-bras, flexion et déviation du poignet, pour un pli de coude d'axe h. */
function lirePoignet({ s, avant, plisAvant }, f, h, main) {
  const coude = Q().setFromRotationMatrix(repere(f, h).multiply(repere(avant, plisAvant).transpose()));
  const rel = coude.invert().multiply(main);
  let torsion = 2 * Math.atan2(rel.x, rel.w);
  if (torsion > Math.PI) torsion -= 2 * Math.PI;
  if (torsion < -Math.PI) torsion += 2 * Math.PI;
  const g = V(s, 0, 0).applyQuaternion(
    Q()
      .setFromAxisAngle(V(1, 0, 0), -torsion)
      .multiply(rel),
  );
  return { torsion: torsion * DEG, flexion: Math.atan2(-g.y, s * g.x) * DEG, deviation: Math.atan2(g.z, s * g.x) * DEG };
}

/** Rotation du bras sur lui-même, comparée à la simple bascule qui l'amène là depuis les bras en croix. u et h dans les axes du buste. */
export function rotationEpaule(s, u, h) {
  const bascule = V(0, -s, 0).addScaledVector(V(s, 0, 0).add(u), (s * u.y) / (1 + s * u.x));
  return Math.atan2(V().crossVectors(bascule, h).dot(u), bascule.dot(h)) * DEG * s;
}

const depasse = (v, min, max) => Math.max(0, min - v, v - max);

/**
 * État d'un bras (c : 'l' ou 'r') dans la pose courante. Renvoie les angles, et « maux » : ce qu'un corps humain ne ferait pas,
 * chacun { ou, quoi, valeur, max }. Un bras presque tendu a le droit de répartir sa torsion entre l'épaule et l'avant-bras.
 */
export function lireBras(perso, c) {
  const axes = axesBras(perso, c);
  const { s } = axes;
  const buste = rotationOs(perso, 'spine_03');
  const haut = rotationOs(perso, `upperarm_${c}`);
  const main = rotationOs(perso, `hand_${c}`);
  const u = axes.bras.clone().applyQuaternion(haut);
  const f = axes.avant.clone().applyQuaternion(rotationOs(perso, `lowerarm_${c}`));
  const coude = u.angleTo(f) * DEG;
  const inverse = buste.clone().invert();
  const ub = u.clone().applyQuaternion(inverse);
  const plage = amplitudeEpaule(ub.x, ub.y, ub.z, [0, 0]);
  const juger = (h) => {
    const p = lirePoignet(axes, f, h.clone().addScaledVector(f, -h.dot(f)).normalize(), main);
    const epaule = rotationEpaule(s, ub, h.clone().applyQuaternion(inverse).addScaledVector(ub, -h.clone().applyQuaternion(inverse).dot(ub)).normalize());
    const exces = depasse(p.torsion, LIMITES.avantBras.min, LIMITES.avantBras.max) + depasse(epaule, ...plage) + 60 * Math.max(0, tensionPoignet(p.flexion, p.deviation) - 1);
    return { ...p, epaule, exces };
  };
  let r;
  if (coude > 15) r = juger(V().crossVectors(u, f).normalize());
  else {
    // Bras presque droit : le pli du coude n'a pas de direction visible, on retient la plus favorable.
    const depart = axes.plisBras.clone().applyQuaternion(haut);
    for (let k = 0; k < 24; k++) {
      const x = juger(depart.clone().applyAxisAngle(u, (k * Math.PI) / 12));
      if (!r || x.exces < r.exces - 1e-6) r = x;
    }
  }
  const tension = tensionPoignet(r.flexion, r.deviation);
  const maux = [];
  const mal = (ou, quoi, valeur, max) => maux.push({ ou: `${ou} ${c === 'l' ? 'gauche' : ou === 'épaule' ? 'droite' : 'droit'}`, quoi, valeur: Math.round(valeur), max });
  if (tension > 1.05) {
    const enFlexion =
      Math.abs(r.flexion) / LIMITES.poignet[r.flexion > 0 ? 'flexion' : 'extension'] >= Math.abs(r.deviation) / LIMITES.poignet[r.deviation > 0 ? 'pouce' : 'auriculaire'];
    const sens = enFlexion ? (r.flexion > 0 ? 'flexion' : 'extension') : r.deviation > 0 ? 'pouce' : 'auriculaire';
    const mots = { flexion: 'plié vers la paume', extension: 'plié vers le dos de la main', pouce: 'cassé du côté du pouce', auriculaire: 'cassé du côté du petit doigt' };
    mal('poignet', mots[sens], Math.abs(enFlexion ? r.flexion : r.deviation), LIMITES.poignet[sens]);
  }
  if (depasse(r.torsion, LIMITES.avantBras.min - 4, LIMITES.avantBras.max + 4)) mal('avant-bras', 'tordu sur lui-même', Math.abs(r.torsion), LIMITES.avantBras.max);
  if (depasse(r.epaule, plage[0] - 8, plage[1] + 8))
    mal(
      'épaule',
      r.epaule < 0 ? 'tournée trop loin vers l’extérieur' : 'tournée trop loin vers l’intérieur',
      Math.abs(r.epaule),
      Math.round(Math.abs(plage[r.epaule < 0 ? 0 : 1])),
    );
  if (coude > LIMITES.coude.max + 2) mal('coude', 'plié au-delà du possible', coude, LIMITES.coude.max);
  return { coude, ...r, tension, haut: Math.acos(Math.min(1, Math.max(-1, -ub.y))) * DEG, maux };
}
