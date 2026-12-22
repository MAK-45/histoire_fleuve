/**
 * Contacts : poser une main sur un point du corps ou sur un objet, un pied sur une marche.
 * Les gestes sont communs à tous les corps ; ces corrections les ajustent aux proportions de chacun.
 */
import * as THREE from 'three';

const V = (...a) => new THREE.Vector3(...a);
const Q = () => new THREE.Quaternion();

/** Points du corps utilisables comme cible (mètres, sur le corps moyen) ; suffixes G et D pour les côtés. */
export const REPERES = {
  menton: [0, 0.613, 0.127],
  bouche: [0, 0.661, 0.16],
  nez: [0, 0.69, 0.168],
  front: [0, 0.785, 0.14],
  nuque: [0, 0.6, -0.055],
  sternum: [0, 0.4, 0.145],
  ventre: [0, 0.2, 0.143],
  reins: [0, 0.14, -0.075],
  joueG: [0.058, 0.655, 0.105],
  oreilleG: [0.079, 0.699, 0.041],
  epauleG: [0.17, 0.57, 0.02],
  brasG: [0.275, 0.46, 0.02],
  coudeG: [0.33, 0.35, -0.03],
  hancheG: [0.165, 0.105, 0.045],
  cuisseG: [0.15, -0.16, 0.1],
  genouG: [0.16, -0.36, 0.095],
};

function reperes(corps) {
  if (corps.reperes) return corps.reperes;
  const m = new Map();
  const p = corps.sommets;
  const vus = new Set(corps.affichage.de);
  for (const [nom, c] of Object.entries(REPERES)) {
    const cotes = nom.endsWith('G')
      ? [
          [nom, 1],
          [`${nom.slice(0, -1)}D`, -1],
        ]
      : [[nom, 1]];
    for (const [n, s] of cotes) {
      let mieux = Infinity;
      let k = 0;
      for (const i of vus) {
        const d = (p[i * 3] - c[0] * s) ** 2 + (p[i * 3 + 1] - c[1]) ** 2 + (p[i * 3 + 2] - c[2]) ** 2;
        if (d < mieux) {
          mieux = d;
          k = i;
        }
      }
      m.set(n, k);
    }
  }
  corps.reperes = m;
  return m;
}

/** Position, dans le monde, d'un repère du corps dans la pose courante. */
export function positionRepere(perso, nom) {
  const { corps } = perso.paquet;
  const i = reperes(corps).get(nom);
  if (i === undefined) throw new Error(`Repère inconnu : ${nom}. Choix : ${[...reperes(corps).keys()].join(', ')}`);
  const v = V(perso.neutre[i * 3], perso.neutre[i * 3 + 1], perso.neutre[i * 3 + 2]);
  const r = V();
  const a = V();
  const { bones, boneInverses } = perso.sq.squelette;
  for (let k = 0; k < 4; k++) {
    const w = corps.peau.poids[i * 4 + k] / 255;
    if (!w) continue;
    const o = corps.peau.os[i * 4 + k];
    r.addScaledVector(a.copy(v).applyMatrix4(boneInverses[o]).applyMatrix4(bones[o].matrixWorld), w);
  }
  return r;
}

const pos = (o) => V().setFromMatrixPosition(o.matrixWorld);
const orient = (o) => o.getWorldQuaternion(Q());

/** Applique une rotation du monde à un os, puis met à jour sa descendance. */
function tourner(os, r) {
  const parent = orient(os.parent);
  os.quaternion.premultiply(parent.clone().invert().multiply(r).multiply(parent));
  os.updateWorldMatrix(false, true);
}

/** Plie deux os pour amener le bout sur la cible ; pole : direction vers laquelle pointe le coude ou le genou. */
export function plier(haut, milieu, bout, cible, pole = null) {
  const a = pos(haut);
  const b = pos(milieu);
  const c = pos(bout);
  const l1 = a.distanceTo(b);
  const l2 = b.distanceTo(c);
  const dir = cible.clone().sub(a);
  const d = Math.min(Math.max(dir.length(), Math.abs(l1 - l2) * 1.05), (l1 + l2) * 0.998);
  dir.normalize();
  const p = pole ? pole.clone() : b.clone().sub(a);
  p.addScaledVector(dir, -p.dot(dir));
  if (p.lengthSq() < 1e-8) p.set(0, -1, 0).addScaledVector(dir, dir.y);
  p.normalize();
  const cos = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const coude = a
    .clone()
    .addScaledVector(dir, l1 * cos)
    .addScaledVector(p, l1 * Math.sqrt(1 - cos * cos));
  tourner(haut, Q().setFromUnitVectors(b.sub(a).normalize(), coude.clone().sub(a).normalize()));
  const but = a.clone().addScaledVector(dir, d);
  const m = pos(milieu);
  tourner(milieu, Q().setFromUnitVectors(pos(bout).sub(m).normalize(), but.sub(m).normalize()));
}

const base3 = (f, n) => {
  const y = n.clone().addScaledVector(f, -n.dot(f)).normalize();
  return new THREE.Matrix4().makeBasis(f, y, V().crossVectors(f, y));
};

/**
 * Pose une main.
 * cible : { sur: repère du corps } ou { objet, p } ou { point } ; ecart : décalage en mètres ;
 * doigts, paume : direction des doigts et de la paume ; coude : direction du coude ;
 * tout est exprimé dans les axes de l'objet, sinon dans ceux du buste (axes : autre os).
 */
export function poserMain(perso, cote, cible, force = 1) {
  if (force <= 0.001) return;
  const [haut, milieu, bout, majeur] = ['upperarm', 'lowerarm', 'hand', 'middle_01'].map((n) => perso.os.get(`${n}_${cote}`));
  const avant = [haut, milieu, bout].map((o) => o.quaternion.clone());
  const s = cote === 'l' ? 1 : -1;
  const k = perso.sq.echelle;
  let axes;
  let point;
  if (cible.objet) {
    cible.objet.updateWorldMatrix(true, false);
    axes = orient(cible.objet);
    point = V(...(cible.p || [0, 0, 0])).applyMatrix4(cible.objet.matrixWorld);
  } else {
    const nom = cible.axes || 'spine_03';
    axes = cible.point && !cible.axes ? orient(perso.objet) : orient(perso.os.get(nom)).multiply(perso.repos(nom).invert());
    point = cible.sur ? positionRepere(perso, cible.sur) : cible.point.clone();
  }
  const f = V(...cible.doigts)
    .normalize()
    .applyQuaternion(axes);
  const n = V(...cible.paume)
    .normalize()
    .applyQuaternion(axes);
  if (cible.ecart)
    point.add(
      V(...cible.ecart)
        .multiplyScalar(k)
        .applyQuaternion(axes),
    );
  const longueur = pos(bout).distanceTo(pos(majeur)) * (cible.bout ?? 0.85);
  const but = point.addScaledVector(f, -longueur).addScaledVector(n, -(cible.epaisseur ?? 0.024) * k);
  plier(haut, milieu, bout, but, V(...(cible.coude || [0.5 * s, -0.8, -0.3])).applyQuaternion(cible.objet ? orient(perso.objet) : axes));
  // Orientation de la main ; l'avant-bras absorbe une partie de la torsion, comme le radius autour du cubitus.
  const but4 = base3(f, n).multiply(base3(V(s, 0, 0), V(0, -1, 0)).transpose());
  const qMain = Q().setFromRotationMatrix(but4);
  const dAvant = orient(milieu).multiply(perso.repos(milieu.name).invert());
  const rel = dAvant.invert().multiply(qMain);
  let angle = 2 * Math.atan2(rel.x, rel.w);
  if (angle > Math.PI) angle -= 2 * Math.PI;
  if (angle < -Math.PI) angle += 2 * Math.PI;
  tourner(milieu, Q().setFromAxisAngle(pos(bout).sub(pos(milieu)).normalize(), angle * 0.6 * s));
  bout.quaternion.copy(
    orient(milieu)
      .invert()
      .multiply(qMain.multiply(perso.repos(bout.name))),
  );
  if (force < 1) [haut, milieu, bout].forEach((o, i) => o.quaternion.copy(avant[i].slerp(o.quaternion.clone(), force)));
  haut.updateWorldMatrix(false, true);
}

/** Pose un pied : cheville amenée au-dessus du point, semelle à plat. */
export function poserPied(perso, cote, cible, force = 1) {
  const [haut, milieu, bout] = ['thigh', 'calf', 'foot'].map((n) => perso.os.get(`${n}_${cote}`));
  const avant = [haut, milieu, bout].map((o) => o.quaternion.clone());
  const plat = orient(perso.objet).multiply(perso.repos(bout.name));
  const point = cible.objet ? V(...(cible.p || [0, 0, 0])).applyMatrix4(cible.objet.matrixWorld) : cible.point.clone();
  const cheville = perso.sq.joints[`foot_${cote}`].y - perso.sq.sol;
  point.y += cheville + (cible.semelle ?? 0.025);
  const genou = V(...(cible.genou || [0, 0.2, 1])).applyQuaternion(orient(perso.objet));
  plier(haut, milieu, bout, point, genou);
  bout.quaternion.copy(orient(milieu).invert().multiply(plat));
  if (force < 1) [haut, milieu, bout].forEach((o, i) => o.quaternion.copy(avant[i].slerp(o.quaternion.clone(), force)));
  haut.updateWorldMatrix(false, true);
}
