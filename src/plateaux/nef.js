// Plateau « nef » : l'alignement infini de dormeurs entre les tiges rouges.
//
// Géométrie donnée par le texte (p. 8) : 2 m entre un corps et ses voisins du
// haut et du bas ; tiges rouges à 20 cm du crâne et des orteils. Un corps
// mesure 1,80 m, d'où une maille de 2,20 m en longueur.
//   x : axe des corps, tête vers +x        y : verticale (vers le « haut »)
//   z : côté ; la gauche du héros est vers +z quand il regarde vers le haut
// Le héros occupe la case [0, 0, 0]. La tige près de sa tête est en x = 1,1.

import {
  DirectionalLight,
  Frustum,
  Group,
  HemisphereLight,
  Matrix4,
  Object3D,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Sphere,
  Vector3,
  Vector4,
} from "three";
import { asset } from "../assets/index.js";
import { apparence, roulisFoule } from "../assets/decors/dormeurs.js";
import { cicatrices } from "../assets/effets/champ.js";
import { placer } from "../moteur/cameras.js";
import { battement, borne, lisse, rad, vague } from "../moteur/outils.js";
import { ancresDe, autourDuSujet, creerReserve, jouer, respirer } from "./troupe.js";

export const MAILLE = [2.2, 2, 2];
export const TIGE = [1.1, 0, 0];

/** Case de chaque voisin identifié. Choix fixes : ne pas les déplacer. */
export const PLACES = {
  heros: [0, 0, 0],
  "dormeuse-pale": [0, -1, 0], // deux mètres au-dessous (p. 7-8)
  "voisin-toscan": [0, 0, 1], // d'un côté
  "voisine-asiatique": [0, 0, -1], // de l'autre
  "dormeur-nordique": [0, 0, -2], // p. 8, deux rangs derrière
  "dormeur-noir": [0, 1, -1], // p. 8, à une rangée
  "enfant-dormeur": [0, -1, 1],
  "dormeur-sans-visage": [0, 1, -5], // p. 8, plus loin dans la file
  "dormeur-squelette": [0, -1, -6],
  "etre-au-museau": [0, 0, 5], // p. 9
};
const CASES = {
  "0,-1,0": { carnation: "#f7e8df", echelle: 0.93 },
  "0,0,1": { carnation: "#c89468", echelle: 0.97 },
  "0,0,-1": { carnation: "#eccaa4", echelle: 0.89 },
  "0,0,-2": { carnation: "#f3d5c2", echelle: 1.12 },
  "0,1,-1": { carnation: "#633c28", echelle: 1.02 },
  "0,-1,1": { carnation: "#c98f66", echelle: 0.68 },
  "0,1,-5": { carnation: "#d9a27c", echelle: 1 },
  "0,-1,-6": { carnation: "#d5e0e4", echelle: 1 },
  "0,0,5": { carnation: "#b99f80", echelle: 1.03 },
};
const cle = (i, j, k) => `${i},${j},${k}`;
const mod = (a, n) => ((a % n) + n) % n;
const case_ = (i, j, k) => ({ ...apparence(i, j, k), ...CASES[cle(i, j, k)] });

// Ce que le héros perçoit évolue : d'abord une blancheur informe, puis des formes
// voilées (p. 7), enfin l'alignement entier quand sa vue s'éclaircit (p. 8).
// « autour » : brume et mise au point sont comptées à partir du sujet du plan.
const AMBIANCES = {
  blanc: { haut: "#fbfcfb", milieu: "#ffffff", bas: "#f1f4f4", brume: [30, 60, 1], hachures: 0.4, vignette: 0.05 },
  voile: {
    autour: true,
    haut: "#eef1f1",
    milieu: "#fbfcfb",
    bas: "#e3e8e9",
    brume: [1.2, 5, 1.1],
    flou: 1,
    flouDes: [0.95, 1.5],
    hachures: 0.42,
    vignette: 0.08,
  },
  // Portrait : le décor pâlit derrière le sujet
  portrait: { autour: true, brume: [1.2, 9, 1.1] },
  leger: { autour: true, haut: "#dfe3e3", milieu: "#f3f5f3", bas: "#d6dbdc", brume: [2, 11, 1.3], hachures: 0.5 },
  net: {},
  // Mort : rien que le noir
  noir: {
    haut: "#050507",
    milieu: "#09090d",
    bas: "#030304",
    encre: "#000000",
    brume: [6, 20, 1.3],
    vignette: 0.5,
    grain: 0.1,
    lavis: 0.2,
  },
};

// Repères : couché (tête vers +x, visage vers +y) et debout (visage vers +x)
const COUCHE = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(new Vector3(0, 0, 1), new Vector3(1, 0, 0), new Vector3(0, 1, 0)),
);
const DEBOUT = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2);
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const q = new Quaternion();
const v = new Vector3();

/** Place un personnage dans une case, tourné autour de son axe. */
export function installer(
  p,
  { cellule = [0, 0, 0], decale = [0, 0, 0], roulis = 0, lacet = 0, tangage = 0, debout = false },
) {
  p.quaternion
    .setFromAxisAngle(Y, rad(lacet))
    .multiply(q.setFromAxisAngle(Z, rad(tangage)))
    .multiply(q.setFromAxisAngle(debout ? Y : X, rad(roulis)))
    .multiply(debout ? DEBOUT : COUCHE);
  v.set(0, 0.9 * p.scale.y, 0).applyQuaternion(p.quaternion);
  p.position
    .set(cellule[0] * MAILLE[0] + decale[0], cellule[1] * MAILLE[1] + decale[1], cellule[2] * MAILLE[2] + decale[2])
    .sub(v);
}

/** Plus courte distance entre les segments [a, b] et [c, d]. */
function ecartSegments(a, b, c, d) {
  const u = v1.subVectors(b, a);
  const w = v2.subVectors(d, c);
  const r = v3.subVectors(a, c);
  const uu = u.dot(u);
  const ww = w.dot(w);
  const uw = u.dot(w);
  const ur = u.dot(r);
  const wr = w.dot(r);
  const det = uu * ww - uw * uw;
  let s = det > 1e-6 ? borne((uw * wr - ur * ww) / det) : 0;
  const t = borne((uw * s + wr) / ww);
  s = borne((uw * t - ur) / uu);
  return u.multiplyScalar(s).add(a).distanceTo(w.multiplyScalar(t).add(c));
}
/** La tige plantée en [x, z] coupe-t-elle la ligne de visée de a vers b ? */
function coupe(a, b, [x, z]) {
  const [dx, dz] = [b.x - a.x, b.z - a.z];
  const l = dx * dx + dz * dz;
  const t = l > 1e-6 ? borne(((x - a.x) * dx + (z - a.z) * dz) / l) : 0;
  return t < 0.99 && Math.hypot(a.x + dx * t - x, a.z + dz * t - z) < 0.06;
}
const v1 = new Vector3();
const v2 = new Vector3();
const v3 = new Vector3();

export function nef() {
  const scene = new Scene();
  const ciel = new HemisphereLight(0xffffff, 0xaab2c4, 2.7);
  const cleLumiere = new DirectionalLight(0xffffff, 0.75);
  cleLumiere.position.set(-2, 6, 3);
  scene.add(ciel, cleLumiere);
  const acteurs = creerReserve(scene);
  const effets = creerReserve(scene);
  const uniformes = {}; // cicatrices et mue, partagés entre les plans
  const foules = new Map();
  const camSel = new PerspectiveCamera();
  const m4 = new Matrix4();
  const sphere = new Sphere();
  const doigts = { G: new Object3D(), D: new Object3D() };
  const centre = new Object3D();
  const crane = new Vector3();
  scene.add(doigts.G, doigts.D, centre);

  const acteur = (id, variante, options, suffixe = "") =>
    acteurs.prendre(id, { variante, ...options }, `${id}/${variante ?? ""}${suffixe}`);
  const effet = (id, options, nom = id) => effets.prendre(id, options, nom);

  // ——— Foule et tiges : choisies une fois par plan, selon ce que voit la caméra
  function composerFoule(plan, aspect, ancresA) {
    const j = plan.jeu ?? {};
    const f = j.foule === false ? null : { portee: 40, ...j.foule };
    const nom = `${plan.id}|${aspect.toFixed(2)}`;
    let decor = foules.get(nom);
    if (decor) {
      foules.delete(nom);
      foules.set(nom, decor);
      return decor;
    }
    decor = new Group();
    const vues = [];
    const duree = plan.duree ?? 10;
    const degage = f?.degage ?? (j.heros || j.acteurs ? 0.42 : 0);
    const essais = plan.camera.panorama ? 14 : 6;
    for (let s = 0; s < essais; s++) {
      const t = (s / essais) * (plan.camera.panorama ?? duree);
      const ancres = ancresA(t);
      placer(camSel, plan.camera, { t, duree, ancres, aspect, format: plan.format });
      camSel.fov *= 1.06;
      camSel.updateProjectionMatrix();
      const p = camSel.position.clone();
      if (j.heros) ancres["heros.tete"].getWorldPosition(crane);
      const vers = (q) => q.clone().sub(p).multiplyScalar(0.9).add(p);
      vues.push({
        p,
        // Rien ne doit cacher la cible, ni le visage et le buste du héros.
        sujets: [camSel.userData.cible, ...(j.heros ? [centre.position, crane] : [])].map(vers),
        f: new Frustum().setFromProjectionMatrix(
          m4.multiplyMatrices(camSel.projectionMatrix, camSel.matrixWorldInverse),
        ),
      });
      if (!["jusqua", "orbite", "tour", "vivant", "panorama"].some((k) => plan.camera[k])) break;
    }
    if (f) {
      const exclus = new Set([cle(0, 0, 0)]);
      for (const id of Object.keys(j.acteurs ?? {})) exclus.add(cle(...(j.acteurs[id].cellule ?? PLACES[id])));
      for (const c of f.sans ?? []) exclus.add(cle(...c));
      const periode = f.periode ?? 0;
      const mobiles = new Set((f.colonnes ?? []).map(([i, k]) => `${i},${k}`));
      const trouve = new Map();
      const [px, py, pz] = MAILLE;
      const R = f.portee;
      const marge = periode * py;
      const pieds = new Vector3();
      const bout = new Vector3();
      for (const { p, f: fr, sujets } of vues) {
        const [ci, cj, ck] = [Math.round(p.x / px), Math.round(p.y / py), Math.round(p.z / pz)];
        const [ni, nj, nk] = [Math.ceil(R / px), Math.ceil(R / py), Math.ceil(R / pz)];
        for (let i = ci - ni; i <= ci + ni; i++)
          for (let k = ck - nk; k <= ck + nk; k++)
            for (let l = cj - nj; l <= cj + nj; l++) {
              sphere.center.set(i * px, l * py, k * pz);
              const d = sphere.center.distanceTo(p);
              if (d > R || d < (f.vide ?? 0)) continue;
              sphere.radius = 1.15 + marge;
              if (!fr.intersectsSphere(sphere)) continue;
              const c = cle(i, l, k);
              if (exclus.has(c)) continue;
              // Un dormeur qui masquerait le sujet du plan est retiré.
              if (d < 12 && !marge) {
                pieds.copy(sphere.center).x -= 0.9;
                bout.copy(sphere.center).x += 0.9;
                if (sujets.some((q) => ecartSegments(p, q, pieds, bout) < degage)) {
                  exclus.add(c);
                  trouve.delete(c);
                  continue;
                }
              }
              const avant = trouve.get(c);
              if (!avant || avant.d > d) trouve.set(c, { i, l, k, d });
            }
      }
      const fixes = [];
      const chutes = [];
      for (const { i, l, k, d } of trouve.values()) {
        const a = case_(i, periode ? mod(l + 1, periode) - 1 : l, k);
        const dp = Math.max(0, d - marge * 0.5);
        const place = { p: [i * px, l * py, k * pz], niveau: dp < 4.5 ? 0 : dp < 9 ? 1 : dp < 17 ? 2 : 3, ...a };
        (mobiles.has(`${i},${k}`) ? chutes : fixes).push(place);
      }
      const monter = (places) => {
        const g = asset("foule-dormeurs", { places });
        decor.add(g);
        return g;
      };
      decor.fixes = monter(fixes);
      if (chutes.length) decor.chutes = monter(chutes);
    }
    if (j.tiges !== false) {
      const seule = j.tiges === "seule";
      const proches = [];
      const loin = [];
      const p = vues[0].p;
      const R = seule ? 0 : 46;
      const ci = Math.round(p.x / MAILLE[0]);
      const ck = Math.round(p.z / MAILLE[2]);
      if (seule) proches.push([TIGE[0], 0]);
      else
        for (let i = ci - Math.ceil(R / MAILLE[0]); i <= ci + R / MAILLE[0]; i++)
          for (let k = ck - Math.ceil(R / MAILLE[2]); k <= ck + R / MAILLE[2]; k++) {
            const pt = [(i + 0.5) * MAILLE[0], k * MAILLE[2]];
            const d = Math.min(...vues.map((u) => Math.hypot(u.p.x - pt[0], u.p.z - pt[1])));
            const gene = degage && vues.some(({ p: q, sujets }) => sujets.some((c) => coupe(q, c, pt)));
            if (d < R && !gene) (d < 5 ? proches : loin).push(pt);
          }
      if (proches.length) decor.add(asset("tige-rouge", { positions: proches, hauteur: p.y, cotes: 24 }));
      if (loin.length) decor.add(asset("tige-rouge", { positions: loin, hauteur: p.y, cotes: 8 }));
    }
    scene.add(decor);
    foules.set(nom, decor);
    if (foules.size > 14) {
      const [ancien, d] = foules.entries().next().value;
      scene.remove(d);
      for (const e of d.children) e.liberer?.();
      foules.delete(ancien);
    }
    return decor;
  }

  // ——— Jeu des acteurs à l'instant t ———
  function jouerActeurs(plan, t) {
    const j = plan.jeu ?? {};
    const duree = plan.duree ?? 10;
    acteurs.vider();
    effets.vider();
    const ancres = { tige: v.set(...TIGE).clone() };
    const nommer = (nom, p) => Object.assign(ancres, ancresDe(nom, p));

    // Voisins : endormis, emportés par la même rotation que la foule
    for (const [id, a] of Object.entries(j.acteurs ?? {})) {
      const p = acteur(a.id ?? id, a.variante);
      const cellule = a.cellule ?? PLACES[id];
      const phase = case_(...cellule).phase ?? 0;
      jouer(p, a, t + phase * 30, duree, "dort");
      const libre = a.roulis === undefined;
      installer(p, {
        cellule,
        decale: a.decale,
        roulis: libre ? 360 * (t / 10 + phase) : a.roulis + (a.vitesse ?? 0) * t,
      });
      p.updateMatrixWorld(true);
      nommer(id, p);
    }

    if (j.heros) {
      const h = j.heros;
      const marques = h.cicatrices && (uniformes.marques ??= { value: 1 });
      const u2 = h.mue && (uniformes.apparition ??= { value: new Vector4(0, -1, 0, 1.85) });
      const p = h.mue
        ? acteur("heros", "ressuscite", { dissolution: u2 }, "+mue")
        : marques
          ? acteur(
              "heros",
              h.variante,
              {
                matiereCorps: { greffe: cicatrices({ reste: marques }) },
                matierePeau: { greffe: cicatrices({ reste: marques, maille: 0.07 }) },
              },
              "+cicatrices",
            )
          : acteur("heros", h.variante ?? "ressuscite");
      if (marques) marques.value = 1 - lisse(...h.cicatrices, t);
      const r = jouer(p, h, t, duree, "flotte");
      const base = {
        roulis: (h.roulis ?? 0) + (h.vitesse ?? 0) * t + (r.roulis ?? 0),
        lacet: (h.lacet ?? 0) + (r.lacet ?? 0),
        tangage: (h.tangage ?? 0) + (r.tangage ?? 0),
        decale: [0, 1, 2].map((i) => (h.decale?.[i] ?? 0) + (r.decale?.[i] ?? 0)),
        debout: r.debout,
      };
      installer(p, base);
      p.updateMatrixWorld(true);
      r.apres?.(p);
      p.updateMatrixWorld(true);
      p.sansTete(!!h.sansTete);
      nommer("heros", p);
      for (const c of ["G", "D"]) {
        doigts[c].position.set(0, -0.172, 0.012).applyMatrix4(p.os["main" + c].matrixWorld);
        doigts[c].updateMatrixWorld();
        ancres[`heros.doigts${c}`] = doigts[c];
      }
      p.localToWorld(centre.position.set(0, 0.95, 0));
      centre.quaternion.copy(p.quaternion);
      centre.updateMatrixWorld();
      ancres["heros.centre"] = centre;

      if (h.mue) {
        // L'ancien corps, au même endroit, qui se désagrège
        const u = (uniformes.dissolution ??= { value: new Vector4(0, 1, 0, 1.85) });
        const vieux = acteur("heros", "agonisant-1890", { dissolution: u }, "+mue");
        const x = lisse(...(h.mue.temps ?? [0.2 * duree, 0.75 * duree]), t);
        u.value.set(x, 1, h.mue.hauteur ?? 0, 1.85);
        u2.value.set(x, -1, h.mue.hauteur ?? 0, 1.85);
        vieux.poser(r.pose);
        vieux.expression(h.mue.expression ?? "calme");
        vieux.paupieres(h.mue.paupieres ?? 0.35);
        installer(vieux, base);
        vieux.updateMatrixWorld(true);
        r.apres?.(vieux);
        vieux.updateMatrixWorld(true);
        vieux.sansTete(!!h.sansTete);
        vieux.visible = x < 0.999;
      }
    }
    return ancres;
  }

  // ——— Effets demandés par le plan ———
  function jouerEffets(plan, t, ancres) {
    const j = plan.jeu ?? {};
    const duree = plan.duree ?? 10;
    const heros = [...acteurs.objets.values()].find((p) => p.name === "heros" && p.visible);
    if (j.cocon) {
      const c = effet("cocon");
      const o = typeof j.cocon === "number" ? { presence: j.cocon } : j.cocon;
      const eclat = o.eclat ? lisse(o.eclat[0], o.eclat[1], t) : 0;
      c.position.copy(centre.position);
      c.quaternion.copy(centre.quaternion).multiply(q.setFromAxisAngle(Z, Math.PI / 2));
      c.regler({ presence: o.presence ?? 1, eclat });
    }
    if (j.force) {
      const f = effet("lignes-de-force");
      const c = j.force.cote ?? "D";
      // Depuis les doigts, ou depuis le buste : le champ enveloppe alors la tête
      const depart = c === "buste" ? ancres["heros.coeur"].getWorldPosition(v) : v.copy(doigts[c].position);
      f.tendre(depart.clone(), [TIGE[0] - 0.02, j.force.hauteur ?? depart.y, TIGE[2]]);
      const k = j.force.largeur ?? 1;
      f.scale.x = f.scale.y = k;
      f.regler((j.force.intensite ?? 1) * (0.75 + 0.25 * Math.sin(t * 2.2)));
    }
    if (j.coeur) {
      const o = effet("onde-coeur", { rayon: 1 });
      o.position.copy(ancres["heros.coeur"].getWorldPosition(v));
      o.scale.setScalar(j.coeur.rayon ?? 0.9);
      const f = j.coeur.force;
      o.regler(Array.isArray(f) ? f[0] + (f[1] - f[0]) * lisse(0, duree, t) : (f ?? 1), j.coeur.rythme ?? 72);
    }
    if (j.tempes) {
      const p = effet("pouls", { traces: TEMPES, rayon: 0.0013, rythme: j.tempes.rythme ?? 66 });
      if (p.parent !== heros.os.tete) heros.os.tete.add(p);
    }
    // Foyers de douleur qui s'éteignent l'un après l'autre
    (j.douleurs ?? []).forEach((d, i) => {
      const o = effet("onde-coeur", { rayon: 1 }, `douleur/${i}`);
      ancres[d.ancre].getWorldPosition(o.position);
      if (d.plus) o.position.add(v.set(...d.plus));
      o.scale.setScalar(d.rayon ?? 0.3);
      o.regler(1 - lisse(d.temps[0], d.temps[1], t), d.rythme ?? 90);
    });
    if (j.mesure) {
      // Cote entre le bout des doigts et la tige
      const m = effet("cote", { de: [0, 0, 0], a: [0, 0, j.mesure.longueur], epaisseur: 0.0022 }, `mesure/${plan.id}`);
      m.position.copy(doigts[j.mesure.cote ?? "D"].position);
      m.lookAt(TIGE[0], m.position.y, TIGE[2]);
      m.position.add(v.set(...(j.mesure.decale ?? [0, 0.05, 0])));
    }
    if (j.remous) {
      const r = effet("remous");
      r.position.copy(centre.position);
      r.quaternion.copy(centre.quaternion).multiply(q.setFromAxisAngle(Z, Math.PI / 2));
      r.animer(t);
    }
    for (const id of j.fleches ?? []) {
      const f = effet("fleche-rotation", { rayon: 0.5, broche: !!j.broche }, `fleche/${id}/${!!j.broche}`);
      const c = id === "heros" ? [0, 0, 0] : (j.acteurs[id].cellule ?? PLACES[id]);
      f.position.set(c[0] * MAILLE[0], c[1] * MAILLE[1], c[2] * MAILLE[2]);
      f.animer(t);
    }
    if (j.souffle) {
      const { sens = 1, acteur: nom, force = 0.85, portee = 0.5, rythme = 0 } = j.souffle;
      const s = effet("souffle", { sens, portee, nombre: 60 }, `souffle/${sens}/${portee}`);
      const tete = nom ? acteur(j.acteurs[nom].id ?? nom, j.acteurs[nom].variante).os.tete : heros.os.tete;
      if (s.parent !== tete) tete.add(s);
      s.position.set(0, 0.02, 0.1);
      s.material.uniforms.uOpacite.value = force * (rythme ? lisse(0.35, 0.8, vague(t + rythme * 0.2, rythme)) : 1);
    }
    if (j.sueur) {
      const s = effet("sueur", { points: SUEUR, etendue: 0.4 });
      if (s.parent !== heros.os.tete) heros.os.tete.add(s);
      s.animer(t);
    }
    if (j.ombre) {
      const o = effet("ombre-terreur");
      const p = lisse(...(j.ombre.temps ?? [0, duree]), t);
      const [a, b] = [j.ombre.de, j.ombre.a];
      o.position.set(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p);
      o.lookAt(...(j.ombre.vers ?? [0.6, 0, 0]));
      o.scale.setScalar(j.ombre.taille ?? 1);
      o.animer(t);
    }
    (j.cotes ?? []).forEach((c, i) => effet("cote", c, `cote/${plan.id}/${i}`));
    if (j.cotesMobiles) {
      // Cotes de deux mètres qui tombent avec la colonne
      const { x, z, n } = j.cotesMobiles;
      for (let i = 0; i < n + 1; i++) {
        const c = effet(
          "cote",
          { de: [0, 0.22, 0], a: [0, MAILLE[1] - 0.22, 0], epaisseur: 0.012 },
          `cote-mobile/${i}`,
        );
        c.position.set(x, (i - n / 2) * MAILLE[1] - mod((j.foule.chute ?? 0) * t, MAILLE[1]), z);
      }
    }
    (j.irradiation ?? []).forEach(([x, z], i) => {
      const r = effet("irradiation", { longueur: 9 }, `irradiation/${i}`);
      r.position.set(x, j.irradiationY ?? 0, z);
      r.animer(t);
    });
    if (j.poussiere)
      effet("poussiere", { boite: [3, 2.4, 2.4], nombre: 90, taille: 0.005, couleur: "#8a939b", opacite: 0.6 });
    if (j.contact) {
      // Chaleur au point de contact entre les doigts et la tige
      const h = effet("halo", { couleur: "#ff7a3a", rayon: 0.34, force: 0.9 }, "contact");
      const b = effet("braises", { boite: [0.16, 0.34, 0.16], nombre: 26, taille: 0.0035 }, "contact-braises");
      const y = j.contact.hauteur ?? doigts[j.contact.cote ?? "G"].position.y;
      const f = lisse(j.contact.depuis ?? 0, (j.contact.depuis ?? 0) + 0.4, t);
      h.position.set(TIGE[0], y, 0);
      h.material.uniforms.uOpacite.value = f * (0.65 + 0.2 * Math.sin(t * 5));
      b.position.set(TIGE[0], y - 0.05, 0);
      b.material.uniforms.uOpacite.value = f;
      if (j.contact.fumee) {
        const s = effet(
          "fumee",
          {
            hauteur: 0.4,
            largeur: 0.035,
            sens: [-0.15, 1, 0.1],
            couleur: "#b9bcc2",
            nombre: 18,
            vitesse: 0.5,
            opacite: 0.7,
          },
          "contact-fumee",
        );
        s.position.set(TIGE[0], y + 0.04, 0);
      }
    }
  }

  /**
   * Joue le plan à l'instant t. Renvoie les ancres utilisables par la caméra et
   * l'ambiance qui en découle.
   */
  return {
    scene,
    ambiances: AMBIANCES,
    jouer(plan, t, { aspect }) {
      const j = plan.jeu ?? {};
      const l = { ciel: 2.7, cle: 0.75, teinte: "#ffffff", sol: "#aab2c4", ...j.lumiere };
      ciel.intensity = l.ciel;
      ciel.color.set(l.teinte);
      ciel.groundColor.set(l.sol);
      cleLumiere.intensity = l.cle;
      cleLumiere.position.set(...(l.position ?? [-2, 6, 3]));
      roulisFoule.value = j.foule?.arret ? 0 : t / 10;
      const decor = composerFoule(plan, aspect, (s) => jouerActeurs(plan, s));
      for (const d of foules.values()) d.visible = d === decor;
      const f = j.foule || {};
      if (decor.fixes) decor.fixes.position.y = f.defile ? mod(f.defile * t, (f.periode ?? 4) * MAILLE[1]) : 0;
      if (decor.chutes) decor.chutes.position.y = -mod((f.chute ?? 0) * t, (f.periode ?? 4) * MAILLE[1]);
      const ancres = jouerActeurs(plan, t);
      jouerEffets(plan, t, ancres);
      const poum = j.coeur ? battement(t, j.coeur.rythme ?? 72) : 0;
      return { ancres, poum };
    },
    /** Réglages qui dépendent de la caméra : mise au point, vitre. */
    apresCamera(plan, t, camera, ambiance) {
      autourDuSujet(ambiance, camera, plan.jeu?.heros ? centre.position : null);
      const o = plan.jeu?.vitre;
      if (!o) return;
      const vitre = effet("verre-depoli", { largeur: 1.56, hauteur: 1.1, cadre: true });
      const d = 1.05;
      vitre.position.set(0, 0, -d).applyMatrix4(camera.matrixWorld);
      vitre.quaternion.copy(camera.quaternion);
      vitre.regler({
        fissure: o.fissure ? lisse(o.fissure[0], o.fissure[1], t) : o.envol ? 1 : 0,
        envol: o.envol ? lisse(o.envol[0], o.envol[1], t) : 0,
        voile: o.voile ?? 1,
        ouverture: o.ouverture ? lisse(o.ouverture[0], o.ouverture[1], t) : 0,
      });
      vitre.updateMatrixWorld(true);
    },
  };
}

/** Filets de sang aux tempes, repère de la tête. */
const TEMPES = [
  [
    [0.076, 0.07, 0.024],
    [0.0765, 0.1, 0.034],
    [0.074, 0.128, 0.032],
    [0.066, 0.156, 0.03],
    [0.053, 0.182, 0.018],
  ],
  [
    [0.0765, 0.1, 0.034],
    [0.07, 0.122, 0.052],
    [0.06, 0.146, 0.056],
    [0.05, 0.168, 0.05],
  ],
  [
    [0.074, 0.128, 0.032],
    [0.0755, 0.142, 0.006],
    [0.068, 0.168, -0.012],
  ],
];
const SUEUR = [
  [0.03, 0.142, 0.086],
  [-0.022, 0.15, 0.084],
  [0.047, 0.129, 0.074],
  [-0.05, 0.12, 0.071],
  [0.008, 0.136, 0.092],
  [0.052, 0.074, 0.067],
  [-0.047, 0.068, 0.07],
  [0.061, 0.1, 0.05],
  [-0.063, 0.092, 0.046],
  [0.0, 0.052, 0.112],
  [0.014, 0.01, 0.092],
  [-0.02, 0.005, 0.088],
  [0.036, 0.034, 0.081],
  [-0.056, 0.14, 0.058],
  [0.02, 0.165, 0.074],
];
