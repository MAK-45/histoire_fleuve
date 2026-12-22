// Corps articulé commun à tous les personnages humains.
// Corps de référence : 1,80 m, debout, face à +z, origine au sol, bras à 42°.
// Le côté gauche du personnage est à +x.

import { Bone, Group, Matrix4, Mesh, Quaternion, Skeleton, SkinnedMesh, Vector3, Vector4 } from "three";
import { encre, peau as matierePeau, teinte } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { mel, rad } from "../../moteur/outils.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { sculpterMain, sculpterPied } from "./mains.js";
import { articulations, ATLAS, AVANT_BRAS, HUMERUS, OS, PARENTS, PENTE, plus } from "./squelette.js";
import { EXPRESSIONS, bouche, coinsClos, maquillage, sculpterTete, VISAGE, yeux } from "./tete.js";

export const MORPHO = {
  taille: 1.8, // mètres
  carrure: 1, // largeur d'épaules
  hanches: 1,
  tailleFine: 1, // tour de taille
  masse: 1, // épaisseur des membres
  muscle: 1, // relief musculaire
  buste: 0, // volume du buste, 0 à 1
  tete: 1, // taille de la tête par rapport au corps
  ampleur: 0, // vêtement flottant, en mètres
  manches: 0, // manches bouffantes, 0 à 1
};

/** Vêtement ajusté du cou aux chevilles et aux poignets. */
export function sculpterCorps(morpho = {}, { couleur = "#dfe3e2", bords, pas = 0.0095, peindre = null } = {}) {
  const m = { ...MORPHO, ...morpho };
  return memoriser("corps", [m, couleur, bords, pas, peindre], () => modelerCorps(m, couleur, bords, pas, peindre));
}

function modelerCorps(m, couleur, bords, pas, peindre) {
  const j = articulations(m);
  const c = teinte(couleur);
  const sombre = c.map((x) => x * 0.62);
  const lisere = bords ? { teinte: teinte(bords) } : {};
  const E = m.masse;
  const A = m.ampleur;
  const K = m.muscle;
  const s = new Sculpture({ symetrique: true });
  const t = (os, fondu, p) => ({ os, fondu, ...p });

  // Tronc
  s.ellipsoide([0, 0.965, 0], [0.138 * m.hanches + A, 0.115, 0.1 + A], t("bassin", 0));
  s.ellipsoide([0, 1.1, 0.002], [0.13 * m.tailleFine + A, 0.14, 0.09 * m.tailleFine + A], t("ventre", 0.055));
  s.ellipsoide([0, 1.285, -0.006], [0.155 * m.carrure + A, 0.175, 0.108 + A], t("thorax", 0.055));
  // Pectoraux, dos, buste
  s.ellipsoide([0.07 * m.carrure, 1.352, 0.064], [0.092, 0.062, 0.035 * K], t("thorax", 0.045));
  s.ellipsoide([0.086 * m.carrure, 1.27, -0.055], [0.078, 0.15, 0.05], t("thorax", 0.04));
  if (m.buste > 0) s.ellipsoide([0.064, 1.318, 0.082], [0.064, 0.058, 0.036 + 0.028 * m.buste], t("thorax", 0.035));
  if (K > 0.95) {
    // Abdominaux et sillon médian
    for (const [y, r] of [
      [1.178, 0.029],
      [1.117, 0.03],
      [1.055, 0.031],
    ])
      s.ellipsoide([0.031, y, 0.077], [0.029, r * 0.92, 0.0165 * K], t("ventre", 0.011));
    s.capsule([0, 1.21, 0.108], [0, 1.02, 0.106], 0.007, 0.006, t("ventre", 0.008, { creux: true }));
    s.capsule([0, 1.38, 0.121], [0, 1.27, 0.119], 0.008, 0.006, t("thorax", 0.012, { creux: true }));
  }
  // Épaules et cou
  s.capsule([0.03, 1.448, -0.012], [0.15 * m.carrure, 1.438, -0.012], 0.05, 0.05 * E, t("epauleG", 0.03));
  s.capsule([0, 1.5, -0.03], [0.11 * m.carrure, 1.462, -0.03], 0.05, 0.036, t("epauleG", 0.035));
  s.capsule([0, 1.44, -0.03], [0, 1.545, -0.026], 0.06, 0.0555, t("cou", 0.028));
  s.ellipsoide(
    plus(j.brasG, [0.012, -0.012, 0.002], 1),
    [0.06 * E * (0.9 + 0.1 * K) + A, 0.066 * E + A, 0.06 * E + A],
    t("brasG", 0.035),
  );
  if (m.manches > 0) {
    // Manches gigot : bouillonnées à l'épaule, serrées au-dessus du coude
    s.boule(plus(j.brasG, PENTE, 0.035), 0.05 + 0.032 * m.manches, t("brasG", 0.012));
    s.boule(plus(j.brasG, PENTE, 0.115), 0.045 + 0.026 * m.manches, t("brasG", 0.03));
    s.tore(plus(j.brasG, PENTE, 0.19), 0.036, 0.007, t("brasG", 0.004, { rot: [0, 0, rad(42)] }));
  }
  // Bras
  s.capsule(j.brasG, j.avbrasG, 0.048 * E + A, 0.039 * E + A, t("brasG", 0.03));
  s.ellipsoide(
    plus(plus(j.brasG, PENTE, 0.14), [0, 0, 0.012], 1),
    [0.036 * E, 0.075, 0.04 * E * K + A],
    t("brasG", 0.03, { rot: [0, 0, rad(42)] }),
  );
  s.capsule(j.avbrasG, j.mainG, 0.04 * E + A, 0.0285 * E + A * 1.4, t("avbrasG", 0.028));
  s.ellipsoide(
    plus(j.avbrasG, PENTE, 0.07),
    [0.044 * E + A, 0.082, 0.041 * E + A],
    t("avbrasG", 0.03, { rot: [0, 0, rad(42)] }),
  );
  // Jambes
  s.ellipsoide([0.07 * m.hanches, 0.93, -0.055], [0.08, 0.09, 0.068], t("cuisseG", 0.045));
  s.capsule(j.cuisseG, j.jambeG, 0.077 * E + A, 0.053 * E + A, t("cuisseG", 0.045));
  s.ellipsoide([0.095, 0.74, 0.026], [0.057 * E, 0.15, 0.056 * E * K], t("cuisseG", 0.035));
  if (K > 0.95) {
    s.ellipsoide([0.064, 0.6, 0.044], [0.026, 0.05, 0.022], t("cuisseG", 0.016));
    s.ellipsoide([0.12, 0.625, 0.04], [0.026, 0.06, 0.022], t("cuisseG", 0.016));
  }
  s.ellipsoide([0.092, 0.505, 0.03], [0.042 * E, 0.045, 0.034], t("jambeG", 0.022));
  s.capsule(j.jambeG, j.piedG, 0.05 * E + A, 0.0375 * E + A, t("jambeG", 0.03));
  s.ellipsoide([0.096, 0.37, -0.03], [0.05 * E, 0.105, 0.044 * E * K], t("jambeG", 0.03));
  // Entrejambe : deux jambes bien distinctes
  s.capsule([0, 0.83, -0.05], [0, 0.3, 0], 0.006, 0.012, t("bassin", 0.02, { creux: true }));
  // Ourlets : col, poignets, chevilles
  s.ellipsoide([0, 1.606, -0.022], [0.06, 0.062, 0.06], t("cou", 0.003, { creux: true, teinte: sombre }));
  s.tore([0, 1.545, -0.025], 0.0535, 0.0105, t("cou", bords ? 0.002 : 0.006, { rot: [0.16, 0, 0], ...lisere }));
  const bord = plus(j.mainG, PENTE, -0.012);
  s.boule(plus(j.mainG, PENTE, 0.026 + A), 0.037 + A * 1.6, t("avbrasG", 0.002, { creux: true, teinte: sombre }));
  s.tore(bord, 0.0275 * E + A * 1.4, 0.0085, t("avbrasG", bords ? 0.002 : 0.005, { rot: [0, 0, rad(42)], ...lisere }));
  s.boule([0.096, 0.062, -0.008], 0.05 + A * 1.2, t("jambeG", 0.002, { creux: true, teinte: sombre }));
  s.tore([0.096, 0.112, -0.012], 0.0365 * E + A, 0.009, t("jambeG", 0.005));

  return s.mailler({
    pas,
    os: OS,
    teinte: c,
    nettete: 0.0035,
    souplesse: 0.02,
    lissage: 0.016,
    peindre: peindre === "avant-bras-droit" ? avantBrasRouge(j) : null,
  });
}

/** Avant-bras droit laqué de rouge, juste au-dessous du coude (p. 8). */
function avantBrasRouge(j) {
  const vif = teinte("#d8231c");
  const fonce = teinte("#8e1714");
  const [cx, cy] = j.avbrasG;
  return (x, y, z, nx, ny, nz, c) => {
    if (x >= 0) return c;
    const l = (-x - cx) * PENTE[0] + (y - cy) * PENTE[1];
    const travers = (-x - cx) * -PENTE[1] + (y - cy) * PENTE[0];
    if (l < 0.045 || Math.hypot(travers, z) > 0.09) return c;
    // Fibres : fines rayures le long du bras
    const angle = Math.atan2(z, travers);
    return Math.sin(angle * 9 + l * 14) > 0.72 ? fonce : vif;
  };
}

// ——— Poses ———
// Les membres sont donnés par leur direction dans le repère du personnage
// (x vers sa gauche, y vers sa tête, z devant lui). Le tronc et la tête sont
// des rotations [x, y, z] en degrés. « miroir » recopie la gauche à droite.

export const POSES = {
  debout: {
    miroir: true,
    brasG: [0.2, -1, 0.02],
    avbrasG: [0.12, -1, 0.14],
    cuisseG: [0.03, -1, 0],
    jambeG: [0.0, -1, 0],
  },
  // Posture des dormeurs : au garde-à-vous, à l'horizontale
  dormeur: {
    miroir: true,
    brasG: [0.15, -1, 0],
    avbrasG: [0.02, -1, 0.03],
    cuisseG: [-0.075, -1, 0],
    jambeG: [-0.035, -1, -0.01],
    piedG: 28,
  },
  flottant: {
    miroir: true,
    brasG: [0.55, -0.8, 0.25],
    avbrasG: [0.35, -0.7, 0.62],
    cuisseG: [0.1, -1, 0.18],
    jambeG: [0.04, -1, -0.16],
    piedG: 30,
  },
};

const D = (nom) => nom.slice(0, -1) + "D";
const MEMBRES = ["brasG", "avbrasG", "mainG", "cuisseG", "jambeG"];

/** Complète une pose : côté droit par symétrie, valeurs neutres. */
export function completer(pose) {
  const p = { ...pose };
  for (const nom of [...MEMBRES, "piedG", "paumeG", "epauleG"]) {
    if (p[D(nom)] !== undefined || p[nom] === undefined || !p.miroir) continue;
    const v = p[nom];
    p[D(nom)] = Array.isArray(v) ? [-v[0], v[1], v[2]] : v;
  }
  if (p.miroir && p.gesteG && !p.gesteD) p.gesteD = p.gesteG;
  return p;
}

/** Pose intermédiaire entre a et b (t de 0 à 1). */
export function melerPoses(a, b, t) {
  const pa = completer(a);
  const pb = completer(b);
  const r = { ...(t < 0.5 ? pa : pb), miroir: false };
  for (const nom of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
    const x = pa[nom];
    const y = pb[nom];
    if (x === undefined || y === undefined) {
      const v = x ?? y;
      const neutre = !MEMBRES.includes(nom.replace(/D$/, "G")) && !/^paume/.test(nom);
      if (neutre && typeof v === "number") r[nom] = mel(x ?? 0, y ?? 0, t);
      else if (neutre && Array.isArray(v)) r[nom] = v.map((_, i) => mel(x?.[i] ?? 0, y?.[i] ?? 0, t));
      else r[nom] = v;
    } else if (typeof x === "number") r[nom] = mel(x, y, t);
    else if (Array.isArray(x)) r[nom] = x.map((v, i) => mel(v, y[i], t));
  }
  return r;
}

const v1 = new Vector3();
const v2 = new Vector3();
const v3 = new Vector3();
const vx = new Vector3();
const q1 = new Quaternion();
const m1 = new Matrix4();
const REPOS = {
  brasG: new Vector3(...PENTE),
  avbrasG: new Vector3(...PENTE),
  brasD: new Vector3(-PENTE[0], PENTE[1], 0),
  avbrasD: new Vector3(-PENTE[0], PENTE[1], 0),
  cuisseG: new Vector3(0.008, -0.42, 0.008).normalize(),
  cuisseD: new Vector3(-0.008, -0.42, 0.008).normalize(),
  jambeG: new Vector3(0.004, -0.42, -0.02).normalize(),
  jambeD: new Vector3(-0.004, -0.42, -0.02).normalize(),
};

/**
 * Personnage articulé.
 *   fiche = { peau, visage, morpho, vetement, finesse, doigts, orteils, ageMains, pas }
 * Méthodes : poser(pose), expression(nom), regarder(x, y), paupieres(x), gestes(G, D).
 */
export class Personnage extends Group {
  constructor(fiche = {}) {
    super();
    const f = (this.fiche = {
      peau: VISAGE.peau,
      visage: {},
      morpho: {},
      vetement: "#dfe3e2",
      doigts: 5,
      orteils: 5,
      ageMains: 0,
      finesse: 1,
      finTete: 0.0028,
      finCorps: 0.0095,
      ...fiche,
    });
    const m = (this.morpho = { ...MORPHO, ...f.morpho });
    this.visage = { ...f.visage, peau: f.peau };

    // Squelette
    const j = articulations(m);
    this.os = {};
    this.repos = {};
    for (const nom of OS) {
      const gauche = nom.endsWith("D") ? nom.slice(0, -1) + "G" : nom;
      const p = [...j[gauche]];
      if (gauche !== nom) p[0] = -p[0];
      const os = new Bone();
      os.name = nom;
      this.os[nom] = os;
      this.repos[nom] = new Vector3(...p);
      let parent = PARENTS[gauche];
      if (parent && gauche !== nom && parent.endsWith("G")) parent = D(parent);
      if (parent) {
        this.os[parent].add(os);
        os.position.copy(this.repos[nom]).sub(this.repos[parent]);
      } else {
        this.add(os);
        os.position.copy(this.repos[nom]);
      }
      os.userData.parent = parent;
    }
    this.updateMatrixWorld(true);
    this.squelette = new Skeleton(OS.map((nom) => this.os[nom]));

    // Peaux articulées
    const dissolution = f.dissolution ?? null;
    this.mCorps = encre({ sommets: true, dissolution, ...f.matiereCorps });
    this.mPeau = matierePeau(0xffffff, {
      sommets: true,
      dissolution,
      greffe: maquillage(this.visage, m.tete),
      ...f.matierePeau,
    });
    // Mains et pieds : même peau, mais dissoute à la hauteur du membre
    const extremite = (nom) =>
      dissolution
        ? matierePeau(0xffffff, { sommets: true, dissolution, decalage: this.repos[nom].toArray(), ...f.matierePeau })
        : this.mPeau;
    this.mMains = extremite("mainG");
    this.corps = this.#articuler(
      sculpterCorps(f.morpho, {
        couleur: f.vetement,
        bords: f.bords,
        pas: f.finCorps,
        peindre: f.peindre,
      }),
      this.mCorps,
    );
    this.tetes = new Map();
    this.expressionActuelle = null;

    // Yeux, bouche, mains, pieds
    const mPaupiere = matierePeau(f.peau, {
      id: this.mPeau.userData.uniforms.uId.value,
      dissolution,
      decalage: ATLAS,
      ...f.matierePeau,
    });
    this.yeux = yeux(this.visage, mPaupiere, dissolution);
    this.yeux.groupe.scale.setScalar(m.tete);
    if (!this.visage.inacheve) this.os.tete.add(this.yeux.groupe);
    this.bouches = new Map();
    this.coins = [];
    this.ouverture = 1;
    this.mainsG = new Map();
    this.mainsD = new Map();
    const mPieds = extremite("piedG");
    const gPied = sculpterPied({ peau: f.peau, orteils: f.orteils, finesse: f.finesse });
    for (const c of ["G", "D"]) {
      const pied = new Mesh(gPied, mPieds);
      if (c === "D") pied.scale.x = -1;
      this.os["pied" + c].add(pied);
      this["pied" + c] = pied;
    }
    this.scale.setScalar(m.taille / 1.8);
    this.expression("calme");
    this.gestes("detendue", "detendue");
    this.paupieres(1);
    this.poser(POSES.debout);
  }

  /** Ajoute un vêtement sculpté dans la pose de référence (voir vetements.js). */
  habiller(geometrie, matiere) {
    return this.#articuler(geometrie, matiere);
  }

  #articuler(geometrie, matiere) {
    const peau = new SkinnedMesh(geometrie, matiere);
    peau.frustumCulled = false;
    peau.castShadow = peau.receiveShadow = true;
    this.add(peau);
    peau.bind(this.squelette, new Matrix4());
    return peau;
  }

  /** Change de tête : calme, peur, cri, resolu, effort, souffle, ironie, rire, tristesse. */
  expression(nom) {
    if (nom === this.expressionActuelle) return this;
    if (!this.tetes.has(nom)) {
      const tete = this.#articuler(
        sculpterTete(this.visage, nom, {
          pas: this.fiche.finTete,
          echelle: this.morpho.tete,
          poseSurCorps: true,
        }),
        this.mPeau,
      );
      const b = bouche(nom, this.visage, tete.geometry, this.morpho.tete, this.mPeau.userData.uniforms.uId.value);
      b.scale.setScalar(this.morpho.tete);
      const coins = coinsClos(this.visage, tete.geometry, this.morpho.tete, this.mPeau.userData.uniforms.uId.value);
      coins.visible = this.ouverture < 0.4;
      this.coins.push(coins);
      b.add(coins);
      this.os.tete.add(b);
      this.tetes.set(nom, tete);
      this.bouches.set(nom, b);
    }
    for (const [n, o] of this.tetes) o.visible = n === nom;
    for (const [n, o] of this.bouches) o.visible = n === nom;
    this.expressionActuelle = nom;
    this.poils?.froncer(EXPRESSIONS[nom].sourcils);
    return this;
  }

  /** Masque la tête : vision subjective, caméra placée dans les yeux. */
  sansTete(x) {
    this.yeux.groupe.visible = !x && !this.visage.inacheve;
    if (this.poils) this.poils.visible = !x;
    for (const [nom, o] of this.tetes) o.visible = !x && nom === this.expressionActuelle;
    for (const [nom, o] of this.bouches) o.visible = !x && nom === this.expressionActuelle;
    return this;
  }

  /** Direction du regard, en radians (x vers sa gauche, y vers le haut). */
  regarder(x, y) {
    this.yeux.regarder(x, y);
    return this;
  }

  /** 0 fermé, 1 ouvert, 1.4 écarquillé. */
  paupieres(x) {
    this.ouverture = x;
    this.yeux.ouvrir(x);
    for (const c of this.coins) c.visible = x < 0.4;
    return this;
  }

  gestes(gauche, droite = gauche) {
    for (const [c, geste] of [
      ["G", gauche],
      ["D", droite],
    ]) {
      const banque = this["mains" + c];
      if (!banque.has(geste)) {
        const f = this.fiche;
        const main = new Mesh(
          sculpterMain({
            peau: (c === "D" && f.peauMainD) || f.peau,
            geste,
            doigts: f.doigts,
            age: f.ageMains,
            finesse: f.finesse,
          }),
          this.mMains,
        );
        if (c === "G") main.scale.x = -1; // la main sculptée est une droite
        this.os["main" + c].add(main);
        banque.set(geste, main);
      }
      for (const [g, o] of banque) o.visible = g === geste;
    }
    return this;
  }

  /** Applique une pose (voir POSES). */
  poser(pose) {
    const p = (this.poseActuelle = { ...completer(pose), miroir: false });
    const absolu = {};
    for (const nom of OS) {
      const os = this.os[nom];
      const parent = os.userData.parent;
      const qp = parent ? absolu[parent] : q1.identity().clone();
      const qa = (absolu[nom] = new Quaternion());
      const r = p[nom];
      if (REPOS[nom]) {
        if (r) qa.setFromUnitVectors(REPOS[nom], v1.set(...r).normalize());
        else qa.copy(qp);
      } else if (nom === "mainG" || nom === "mainD") {
        const c = nom === "mainG" ? 1 : -1;
        v1.set(...(r ?? p["avbras" + nom.slice(-1)] ?? [0.1 * c, -1, 0])).normalize();
        const paume = p["paume" + nom.slice(-1)];
        if (paume) v2.set(...paume);
        else if (Math.abs(v1.x) < 0.85) v2.set(-c, 0, 0);
        else v2.set(0, -1, 0);
        v2.addScaledVector(v1, -v2.dot(v1)).normalize();
        v3.copy(v1).negate(); // axe y de la main
        vx.crossVectors(v3, v2);
        qa.setFromRotationMatrix(m1.makeBasis(vx, v3, v2));
      } else if (nom === "piedG" || nom === "piedD") {
        qa.copy(qp);
        if (r) qa.multiply(q1.setFromAxisAngle(vx.set(1, 0, 0), rad(r)));
      } else {
        qa.copy(qp);
        if (r) {
          q1.setFromAxisAngle(vx.set(0, 1, 0), rad(r[1] ?? 0));
          qa.multiply(q1);
          q1.setFromAxisAngle(vx.set(1, 0, 0), rad(r[0] ?? 0));
          qa.multiply(q1);
          q1.setFromAxisAngle(vx.set(0, 0, 1), rad(r[2] ?? 0));
          qa.multiply(q1);
        }
      }
      os.quaternion.copy(qp).invert().multiply(qa);
    }
    if (p.gesteG || p.gesteD) this.gestes(p.gesteG ?? "detendue", p.gesteD ?? "detendue");
    return this;
  }

  /**
   * Amène un poignet sur un point du monde, une fois la pose appliquée.
   *   cote "G" ou "D" ; coude : direction du coude dans le repère du personnage
   *   main : direction des doigts (monde), paume : direction de la paume (monde)
   */
  saisir(cote, point, { coude = [0, -1, -0.4], main = null, paume = null } = {}) {
    this.updateWorldMatrix(true, true);
    const inverse = m1.copy(this.matrixWorld).invert().clone();
    const cible = new Vector3(...(point.toArray?.() ?? point)).applyMatrix4(inverse);
    const epaule = this.os["bras" + cote].getWorldPosition(new Vector3()).applyMatrix4(inverse);
    const { bras, avbras } = this.atteindre(cote, cible.toArray(), coude, epaule.toArray());
    const local = (v) => new Vector3(...v).transformDirection(inverse).toArray();
    this.poser({
      ...this.poseActuelle,
      ["bras" + cote]: bras,
      ["avbras" + cote]: avbras,
      ...(main && { ["main" + cote]: local(main) }),
      ...(paume && { ["paume" + cote]: local(paume) }),
    });
    return this;
  }

  /**
   * Bras plié pour poser le poignet sur une cible (repère du personnage, à
   * l'échelle 1,80 m). Renvoie { bras, avbras } à placer dans une pose.
   */
  atteindre(cote, cible, coude = [0, -1, -0.4], buste = null) {
    const o = this.repos["bras" + cote];
    v1.set(...cible).sub(buste ? v3.set(...buste) : v3.copy(o));
    const l = Math.min(v1.length(), HUMERUS + AVANT_BRAS - 0.004);
    v1.normalize();
    const a = Math.acos((HUMERUS ** 2 + l * l - AVANT_BRAS ** 2) / (2 * HUMERUS * l));
    v2.set(...coude);
    v2.addScaledVector(v1, -v2.dot(v1)).normalize();
    const bras = v1.clone().multiplyScalar(Math.cos(a)).addScaledVector(v2, Math.sin(a));
    const avbras = v1.clone().multiplyScalar(l).addScaledVector(bras, -HUMERUS).normalize();
    return { bras: bras.toArray(), avbras: avbras.toArray() };
  }
}
