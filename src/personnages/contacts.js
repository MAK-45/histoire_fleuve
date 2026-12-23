/**
 * Contacts : poser une main sur un point du corps ou sur un objet, un pied sur une marche.
 * Les gestes sont communs à tous les corps ; ces corrections les ajustent aux proportions de chacun.
 */
import * as THREE from 'three';
import { axesBras, rotationOs } from './anatomie.js';
import { Bras } from './bras.js';
import { appliquerMain, CREUX, dansLaMain, epouser, fineDe, LISIERE, PAUME, poserDoigts, pulpe } from './doigts.js';
import { grosseur, lireRepere, positionRepere, releverPeau, REPERES } from './peau.js';
import { Encombrement, lireTronc, tailleMonde } from './volumes.js';

const V = (...a) => new THREE.Vector3(...a);
const Q = () => new THREE.Quaternion();

export { positionRepere, REPERES };

const pos = (o) => V().setFromMatrixPosition(o.matrixWorld);
const orient = (o) => o.getWorldQuaternion(Q());

/** Applique une rotation du monde à un os, puis met à jour sa descendance. */
function tourner(os, r) {
  const parent = orient(os.parent);
  os.quaternion.premultiply(parent.clone().invert().multiply(r).multiply(parent));
  os.updateWorldMatrix(false, true);
}

/** Plie deux os pour amener le bout sur la cible ; pole : direction vers laquelle pointe le genou. */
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
/** Oriente un os : rotation du monde depuis le corps debout, bras en croix. */
function orienter(perso, os, rotation) {
  os.quaternion.copy(orient(os.parent).invert().multiply(rotation).multiply(perso.repos(os.name)));
  os.updateWorldMatrix(false, true);
}

const RAD = Math.PI / 180;
/** De combien la main peut s'écarter de la direction demandée pour soulager le bras : autour de la paume, de la barre, des doigts. */
const JEUX = {
  rien: [30, 18, 18],
  paume: [150, 12, 12],
  barre: [6, 170, 8],
  poing: [6, 45, 8],
  bord: [32, 26, 12],
  boule: [170, 80, 120],
  air: [45, 35, 35],
  detente: [170, 80, 120],
};
/** Part de la torsion prise par l'os du bras et par celui de l'avant-bras ; le reste se fait à l'épaule et au poignet. */
const PARTS = { bras: 0.6, avant: 0.5 };
/** Une barre traverse la paume en biais, du bas de l'index au talon de la main. */
const BIAIS = 12 * RAD;

/** Vrai si la main c, en suivant cette cible, tient ou touche l'autre bras du même corps. */
export const surAutreBras = (c, { qui, membre, sur }) => {
  const [os, lieu] = c === 'l' ? ['_r', 'D'] : ['_l', 'G'];
  return !qui && !!(membre ? /arm_|hand_/.test(membre.vers) && membre.vers.endsWith(os) : sur && /^(bras|coude|avantBras|poignet|main)[GD]$/.test(sur) && sur.endsWith(lieu));
};

/** L'épaule accompagne le bras : elle avance vers une cible lointaine, ou quand le bras passe devant le corps. Cinq centimètres au plus. */
function avancerEpaule(perso, cote, but, portee, buste) {
  const s = cote === 'l' ? 1 : -1;
  const clavicule = perso.os.get(`clavicle_${cote}`);
  const epaule = pos(perso.os.get(`upperarm_${cote}`));
  const vers = but.clone().sub(epaule);
  const loin = Math.max(0, vers.length() - 0.94 * portee);
  const inverse = buste.clone().invert();
  const la = but
    .clone()
    .sub(pos(perso.os.get('spine_03')))
    .applyQuaternion(inverse);
  const croise = la.z > 0.02 ? 0.4 * Math.max(0, 0.03 - s * la.x) : 0;
  if (loin <= 0 && croise <= 0) return;
  const racine = pos(clavicule);
  const r = epaule.sub(racine);
  const pas = vers.setLength(loin).add(V(-0.3 * s * croise, 0, croise).applyQuaternion(buste));
  const voulu = r.clone().add(pas.clampLength(0, 0.055 * perso.sq.echelle * tailleMonde(perso)));
  tourner(clavicule, Q().setFromUnitVectors(r.normalize(), voulu.normalize()));
}

/** Une forme de main à la taille de celle qui la prend : un géant referme moins les doigts sur le même manche. */
const aMain = (main, taille) => (typeof main === 'object' ? Object.fromEntries(Object.entries(main).map(([k, v]) => [k, typeof v === 'number' ? v / taille : v])) : main);

/** Point de la main qui vient sur la cible, et direction de la barre dans la main, selon ce qu'elle tient. */
function lieuPrise(perso, cote, { main, avec, jointures, bout = 0.85, epaisseur = 0.024 }) {
  const s = cote === 'l' ? 1 : -1;
  const k = perso.sq.echelle;
  const travers = [s * Math.sin(BIAIS), 0, Math.cos(BIAIS)];
  if (avec) return { prise: pulpe(perso, cote, main ?? 'detendue', avec), travers: [0, 0, 1] };
  if (fineDe(main)) {
    const [axe, lieu] = dansLaMain(...fineDe(main), s, k);
    return { prise: lieu.toArray(), travers: axe.toArray() };
  }
  if (main?.barre !== undefined || main?.boule !== undefined) return { prise: [s * CREUX * k, -PAUME * k - (main.barre ?? main.boule), 0], travers };
  if (main?.bord !== undefined) return { prise: [s * (LISIERE * k - main.bord / 2), -PAUME * k, 0], travers: [0, 0, 1] };
  if (typeof main === 'object') return { prise: [s * CREUX * k, -PAUME * k, 0], travers: [0, 0, 1] };
  const { [`hand_${cote}`]: poignet, [`middle_01_${cote}`]: majeur } = perso.sq.joints;
  const paume = poignet.distanceTo(majeur);
  if (jointures) return { prise: [s * (paume + 0.014 * k), -0.004 * k, 0], travers: [0, 0, 1] };
  return { prise: [s * paume * bout, -epaisseur * k, 0], travers: [0, 0, 1] };
}

/** Ce que demande un contact, dans le monde : le point touché, et l'orientation voulue de la main. sens : 1, le pouce du côté où va la barre ; -1, de l'autre ; etat : ce que ce contact retient. */
function lireCible(perso, cote, cible, travers, sens, etat) {
  const s = cote === 'l' ? 1 : -1;
  const autre = cible.qui ?? perso;
  const epaule = pos(perso.os.get(`upperarm_${cote}`));
  // En miroir, x change de signe ; mais ce que l'on tient à deux mains (entre) reste où il est.
  const mi = cible.miroir ? -1 : 1;
  const dir = ([x, y, z]) => V(mi * x, y, z);
  const place = cible.entre ? (v) => V(...v) : dir;
  const enAir = cible.libre === 'air';
  let axes;
  let point;
  let n = null;
  let axe = null;
  let doigts = null;
  if (cible.objet) {
    cible.objet.updateWorldMatrix(true, false);
    axes = orient(cible.objet);
    point = place(cible.p || [0, 0, 0]).applyMatrix4(cible.objet.matrixWorld);
  } else if (cible.paumeDe) {
    // Paume contre paume : les doigts descendent un peu vers le petit doigt de l'autre, et se referment sur le bord de sa main.
    const { sa, face } = cible.paumeDe;
    const sien = sa === 'l' ? 1 : -1;
    const os = autre.os.get(`hand_${sa}`);
    const k = autre.sq.echelle * tailleMonde(autre);
    axes = rotationOs(autre, os.name);
    point = V(sien * CREUX, -PAUME, 0)
      .multiplyScalar(k)
      .applyQuaternion(axes)
      .add(pos(os));
    n = V(0, 1, 0).applyQuaternion(axes);
    doigts = V(face ? -sien : sien, 0, -0.45)
      .normalize()
      .applyQuaternion(axes);
  } else if (cible.membre) {
    const [a, b] = [cible.membre.de, cible.membre.vers].map((nom) => pos(autre.os.get(nom)));
    axes = orient(perso.objet);
    axe = b.clone().sub(a).normalize().multiplyScalar(sens);
    point = a.lerp(b, cible.membre.part);
  } else {
    axes = cible.axes === 'monde' ? Q() : cible.point && !cible.axes ? orient(perso.objet) : rotationOs(autre, cible.axes || 'spine_03');
    if (cible.sur) {
      const lieu = lireRepere(autre, cible.sur);
      point = lieu.p;
      if (!cible.ecart) point.addScaledVector(lieu.n, lieu.etoffe);
      if (!cible.paume && !enAir) n = cible.revers ? lieu.n : lieu.n.negate();
    } else {
      point = cible.point.clone();
      if (mi < 0 && !cible.entre) {
        const l = perso.objet.worldToLocal(point);
        l.x *= -1;
        perso.objet.localToWorld(l);
      }
      point.add(place(cible.p || [0, 0, 0]).applyQuaternion(axes));
    }
  }
  if (cible.ecart)
    point.add(
      place(cible.ecart)
        .multiplyScalar(perso.sq.echelle * tailleMonde(perso))
        .applyQuaternion(axes),
    );
  if (cible.entre) {
    // À deux mains, chacune prend le côté qui est le sien au premier instant, et le garde.
    n = V(...cible.entre.axe)
      .normalize()
      .applyQuaternion(axes);
    etat.flanc ??= n.dot(epaule.clone().sub(pos(perso.os.get(`upperarm_${cote === 'l' ? 'r' : 'l'}`)))) < 0 ? -1 : 1;
    n.multiplyScalar(-etat.flanc);
    point.addScaledVector(n, -cible.entre.largeur / 2);
  }
  if (cible.axe) axe = dir(cible.axe).setLength(sens).applyQuaternion(axes);
  if (cible.paume) n = dir(cible.paume).normalize().applyQuaternion(axes);
  if (cible.doigts) doigts = dir(cible.doigts).normalize().applyQuaternion(axes);
  // Autour d'une barre, sans autre consigne, la paume arrive du côté de l'épaule ; en l'air, elle regarde vers le bas et vers soi.
  n ??= axe ? point.clone().sub(epaule).normalize() : enAir ? V(-0.6 * s, -0.7, 0.3).applyQuaternion(rotationOs(perso, 'spine_03')) : V(0, -1, 0).applyQuaternion(axes);
  let main;
  if (axe) {
    if (Math.abs(n.dot(axe)) > 0.98) n.addScaledVector(V(1, 0, 0.3).applyQuaternion(axes), 0.5);
    main = Q().setFromRotationMatrix(base3(axe, n).multiply(base3(V(...travers), V(0, -1, 0)).transpose()));
  } else {
    const f = doigts ?? point.clone().sub(epaule).normalize();
    if (Math.abs(f.dot(n)) > 0.98) f.addScaledVector(V(0, 1, 0).applyQuaternion(rotationOs(perso, 'spine_03')), 0.5);
    // Sans direction donnée, les doigts prolongent le bras, couchés sur la surface : c'est la paume qui commande.
    if (!doigts && !enAir) f.addScaledVector(n, -f.dot(n)).normalize();
    main = Q().setFromRotationMatrix(base3(f, n).multiply(base3(V(s, 0, 0), V(0, -1, 0)).transpose()));
  }
  // Le coude, lui, se dit toujours dans les axes de celui qui agit.
  const coude = cible.coude && dir(cible.coude).applyQuaternion(cible.objet || cible.qui || cible.axes === 'monde' ? orient(perso.objet) : axes);
  return { point, main, coude };
}

/** Ce qui ne change pas tant que dure un contact : la forme de la main, le point qui touche, les corps à contourner, et l'autre bras s'il est déjà en place. */
function ouvrirContact(perso, cote, cible, second) {
  let { main } = cible;
  const autre = cible.qui ?? perso;
  if (cible.membre && main?.barre === undefined) main = { ...main, barre: grosseur(autre, cible.membre.de, cible.membre.vers, cible.membre.part) * tailleMonde(autre) };
  main = aMain(main, tailleMonde(perso));
  const libre = cible.libre ?? (cible.doigts ? 'rien' : 'paume');
  // Sans souhait de la scène, la main en l'air suit le bras ; la paume demandée autour d'une barre est tenue, à quelques dizaines de degrés près.
  const aise = libre === 'air' && !cible.doigts ? 'detente' : libre === 'barre' && cible.paume ? 'poing' : libre;
  const jeu = (cible.jeu ?? JEUX[aise]).map((x) => x * RAD);
  const corps = [...new Set([perso, cible.qui, ...(cible.evite ?? [])])].filter(Boolean);
  for (const p of corps) p.tronc ??= lireTronc(p);
  const encombrement = new Encombrement(corps, second ? [cote === 'l' ? 'r' : 'l'] : []);
  return {
    bras: new Bras(perso, cote),
    jeu,
    main,
    ...lieuPrise(perso, cote, { ...cible, main }),
    corps: encombrement,
    doigts: null,
    autreBras: surAutreBras(cote, cible),
    sens: cible.axe || cible.membre ? cible.pouce : 1,
  };
}

/** Les doigts d'une main posée sur un corps en suivent le relief, là où elle vient d'arriver. */
function epouserPeau(perso, cote, cible) {
  const main = perso.os.get(`hand_${cote}`);
  const vers = new THREE.Matrix4().compose(pos(main), rotationOs(perso, main.name), V().setScalar(tailleMonde(perso))).invert();
  const autre = cible.qui ?? perso;
  const sien = new RegExp(`^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)_.*${cote}$`);
  return epouser(
    perso,
    cote,
    releverPeau(autre, cible.sur, vers, (nom) => autre === perso && sien.test(nom)),
  );
}

/**
 * Pose une main. Les façons courantes de tenir et de toucher sont dans prises.js ; une cible, dans le détail :
 * { sur: repère du corps } ou { objet, p } ou { point } ou { membre } ; qui : le corps touché, si c'est celui d'un autre ;
 * ecart : décalage en mètres ; doigts, paume : direction des doigts et de la paume ; coude : direction du coude ;
 * tout est exprimé dans les axes de l'objet, sinon dans ceux du buste (axes : autre os).
 * Sans paume, sur un repère : à plat sur la peau. Sans doigts : la main se tourne comme il lui est le plus facile.
 * axe : direction de la barre serrée ; pouce : 1, il va du côté où va l'axe, -1 de l'autre, rien : au plus facile ; main : forme des doigts (voir doigts.js) ; evite : personnages que le bras contourne ;
 * libre : 'paume' (la main peut tourner à plat), 'barre' (elle peut tourner autour de ce qu'elle serre), 'bord'.
 * second : l'autre bras est déjà en place, celui-ci le contourne.
 */
export function poserMain(perso, cote, cible, force = 1, second = false) {
  if (force <= 0.001) return;
  const [haut, milieu, bout] = ['upperarm', 'lowerarm', 'hand'].map((n) => perso.os.get(`${n}_${cote}`));
  const clavicule = haut.parent;
  const avant = [clavicule, haut, milieu, bout].map((o) => o.quaternion.clone());
  const s = cote === 'l' ? 1 : -1;
  const buste = rotationOs(perso, 'spine_03');

  let etat = perso.etats.get(cible)?.[cote];
  if (!etat) {
    etat = ouvrirContact(perso, cote, cible, second);
    if (!perso.etats.has(cible)) perso.etats.set(cible, {});
    perso.etats.get(cible)[cote] = etat;
  }
  const { bras, jeu, prise, travers, corps } = etat;
  const taille = tailleMonde(perso);
  // Tout le calcul se fait dans les axes du buste, à la taille du corps modelé.
  const inverse = buste.clone().invert();
  const chercher = (sens) => {
    const { point, main, coude } = lireCible(perso, cote, cible, travers, sens, etat);
    const poignet = V(...prise)
      .applyQuaternion(main)
      .multiplyScalar(-taille)
      .add(point);
    avancerEpaule(perso, cote, poignet, (bras.l1 + bras.l2) * taille, buste);
    const lieu = new THREE.Matrix4().compose(pos(perso.os.get('spine_03')), buste, V().setScalar(taille));
    const retour = lieu.clone().invert();
    corps.placer(lieu);
    bras.viser({
      epaule: pos(haut).applyMatrix4(retour),
      point: point.applyMatrix4(retour),
      main: inverse.clone().multiply(main),
      prise,
      axe: travers,
      jeu,
      coude: (coude?.applyQuaternion(inverse) ?? V(0.5 * s, -0.8, -0.3)).normalize(),
      tenue: cible.coude ? 0.5 : 0.35,
      autreBras: etat.autreBras,
      corps,
    });
    bras.resoudre();
    return bras.cout;
  };
  if (!etat.sens) {
    // Une barre se prend dans les deux sens : le pouce va du côté où elle va, sauf si le bras y est mal et que l'autre sens le soulage.
    const [droit, inverse] = [1, -1].map((sens) => {
      bras.pret = false;
      const cout = chercher(sens);
      clavicule.quaternion.copy(avant[0]);
      clavicule.updateWorldMatrix(false, true);
      return cout;
    });
    etat.sens = inverse < (cible.membre ? droit : Math.min(0.4 * droit, droit - 1.5)) ? -1 : 1;
    bras.pret = false;
  }
  chercher(etat.sens);

  // Des axes trouvés aux os. Le bras et l'avant-bras ne prennent qu'une part de la torsion : la chair la répartit sur sa longueur.
  const { bras: a0, avant: b0, plisBras, plisAvant } = axesBras(perso, cote);
  const [u, v, h] = [bras.u, bras.f, bras.h].map((x) => V(...x));
  const tour = Q().setFromAxisAngle(u, -(1 - PARTS.bras) * bras.epaule * RAD * s);
  orienter(
    perso,
    haut,
    buste
      .clone()
      .multiply(tour)
      .multiply(Q().setFromRotationMatrix(base3(u, h).multiply(base3(a0, plisBras).transpose()))),
  );
  orienter(
    perso,
    milieu,
    buste
      .clone()
      .multiply(Q().setFromRotationMatrix(base3(v, h).multiply(base3(b0, plisAvant).transpose())))
      .multiply(Q().setFromAxisAngle(V(1, 0, 0), PARTS.avant * bras.torsion * RAD)),
  );
  orienter(perso, bout, buste.clone().multiply(Q().set(...bras.q)));
  if (force < 1) {
    [clavicule, haut, milieu, bout].forEach((o, i) => o.quaternion.copy(avant[i].slerp(o.quaternion.clone(), force)));
    clavicule.updateWorldMatrix(false, true);
  }
  if (!etat.main) return;
  if (etat.main.peau) poserDoigts(perso, (etat.doigts ??= epouserPeau(perso, cote, cible)), force);
  else appliquerMain(perso, cote, etat.main, force);
}

/**
 * Met un objet dans une main : il la suit partout. p : le point de l'objet que l'on tient, dans ses axes ; axe : la direction du
 * manche, dans ses axes ; paume : vers où regarde la paume, dans ses axes ; main : forme des doigts, { barre: rayon } par défaut.
 */
export function mettreEnMain(perso, cote, objet, { p = [0, 0, 0], axe = [0, 1, 0], paume = [1, 0, 0], main = { barre: 0.016 } } = {}) {
  const { prise, travers } = lieuPrise(perso, cote, { main });
  const o = Q().setFromRotationMatrix(base3(V(...travers), V(0, -1, 0)).multiply(base3(V(...axe).normalize(), V(...paume)).transpose()));
  const repos = perso.repos(`hand_${cote}`).invert();
  objet.quaternion.copy(repos).multiply(o);
  objet.position
    .set(...prise)
    .sub(
      V(...p)
        .multiply(objet.scale)
        .applyQuaternion(o),
    )
    .applyQuaternion(repos);
  perso.os.get(`hand_${cote}`).add(objet);
}

/** Où doit venir la cheville d'un pied posé sur ce point. */
export function lieuPied(perso, cote, cible) {
  const point = cible.objet ? V(...(cible.p || [0, 0, 0])).applyMatrix4(cible.objet.matrixWorld) : cible.point.clone();
  point.y += perso.sq.joints[`foot_${cote}`].y - perso.sq.sol + (cible.semelle ?? 0.025);
  return point;
}

/** Pose un pied : cheville amenée au-dessus du point, semelle à plat. */
export function poserPied(perso, cote, cible, force = 1) {
  const [haut, milieu, bout] = ['thigh', 'calf', 'foot'].map((n) => perso.os.get(`${n}_${cote}`));
  const avant = [haut, milieu, bout].map((o) => o.quaternion.clone());
  const plat = orient(perso.objet).multiply(perso.repos(bout.name));
  const point = lieuPied(perso, cote, cible);
  const genou = V(...(cible.genou || [0, 0.2, 1])).applyQuaternion(orient(perso.objet));
  plier(haut, milieu, bout, point, genou);
  bout.quaternion.copy(orient(milieu).invert().multiply(plat));
  if (force < 1) [haut, milieu, bout].forEach((o, i) => o.quaternion.copy(avant[i].slerp(o.quaternion.clone(), force)));
  haut.updateWorldMatrix(false, true);
}
