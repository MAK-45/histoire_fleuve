// Outils communs aux plateaux : réserve d'acteurs et d'objets, jeu d'un acteur,
// valeurs animées décrites en données, mise au point autour du sujet.

import { asset } from "../assets/index.js";
import { bruit, lisse, mel, rad, TAU, vague } from "../moteur/outils.js";
import { ACTIONS } from "./actions.js";

/**
 * Réserve d'un plateau. Chaque asset demandé est construit une fois, puis réutilisé :
 * réserve.prendre("lampe-petrole", options, "nom") l'affiche ; réserve.vider() cache
 * tout avant de jouer l'instant suivant.
 */
export function creerReserve(scene, { limite = 90 } = {}) {
  const objets = new Map();
  return {
    objets,
    vider() {
      for (const o of objets.values()) o.visible = false;
    },
    prendre(id, options, nom = `${id}|${JSON.stringify(options ?? {})}`) {
      let o = objets.get(nom);
      if (o) objets.delete(nom);
      else {
        o = asset(id, options);
        scene.add(o);
      }
      objets.set(nom, o); // le plus récent en dernier
      o.visible = true;
      if (objets.size > limite)
        for (const [cle, vieux] of objets) {
          if (vieux.visible) continue;
          vieux.removeFromParent();
          objets.delete(cle);
          break;
        }
      return o;
    },
  };
}

/** Ancres d'un personnage utilisables par la caméra : « heros.tete », « heros.mainD »… */
export function ancresDe(nom, p) {
  if (!p.os) return { [nom]: p };
  const r = {};
  for (const [cle, os] of Object.entries({
    tete: "tete",
    coeur: "thorax",
    ventre: "ventre",
    bassin: "bassin",
    mainG: "mainG",
    mainD: "mainD",
    coudeG: "avbrasG",
    coudeD: "avbrasD",
    piedG: "piedG",
    piedD: "piedD",
  }))
    r[`${nom}.${cle}`] = p.os[os];
  r[`${nom}.yeux`] = p.yeux?.groupe.children[0] ?? p.os.tete;
  return r;
}

/** Soulève la poitrine au rythme du souffle. */
export function respirer(p, force, t, rythme = 1.35) {
  const r = Math.sin(t * rythme) * force;
  p.os?.thorax.scale.set(1 + 0.012 * r, 1, 1 + 0.045 * r);
}

/**
 * Fait jouer un acteur à l'instant t : action, expression, regard, souffle.
 * Renvoie le résultat de l'action ; « apres » reste à appeler une fois l'acteur placé.
 */
export function jouer(p, a, t, duree, defaut = "tient") {
  const nom = a.action ?? defaut;
  if (!ACTIONS[nom]) throw new Error(`Action inconnue : « ${nom} »`);
  const r = ACTIONS[nom]({ p, t, duree, j: a });
  p.poser(r.pose);
  p.expression?.(a.expression ?? r.expression ?? "calme");
  p.paupieres?.(a.paupieres ?? r.paupieres ?? 1);
  if (a.gestes) p.gestes(...a.gestes);
  p.yeux?.dilater(a.pupille ?? r.pupille ?? 0.2);
  const regard = a.cherche ? [0.55 * Math.sin(t * 0.9), 0.12 * Math.sin(t * 1.7)] : (a.regard ?? r.regard ?? [0, 0]);
  p.regarder?.(regard[0] + bruit(t * 0.9, 5) * 0.03, regard[1] + bruit(t * 0.8, 6) * 0.02);
  respirer(p, r.respire ?? 1, t, r.souffle ?? 1.6);
  return r;
}

/**
 * Valeur animée écrite en données :
 *   0.4                          fixe
 *   { "de": 0, "a": 1, "temps": [0.4, 2] }   passe de l'un à l'autre
 *   { "vitesse": 12, "depart": 0 }           avance sans fin (défilement)
 *   { "vague": [0, 1], "duree": 6 }          va-et-vient
 * Listes et objets : chaque élément est calculé de la même façon.
 */
export function valeur(v, t, duree) {
  if (Array.isArray(v)) return v.map((x) => valeur(x, t, duree));
  if (v === null || typeof v !== "object") return v;
  if ("a" in v) {
    const x = lisse(...(v.temps ?? [0, duree]), t);
    const [de, a] = [v.de ?? 0, v.a];
    return Array.isArray(a) ? a.map((b, i) => mel(de[i] ?? 0, b, x)) : mel(de, a, x);
  }
  if ("vitesse" in v) {
    const { vitesse, depart = 0 } = v;
    return Array.isArray(vitesse) ? vitesse.map((b, i) => (depart[i] ?? 0) + b * t) : depart + vitesse * t;
  }
  if ("vague" in v) {
    const [de, a] = v.vague;
    const x = vague(t, v.duree ?? 6);
    return Array.isArray(a) ? a.map((b, i) => mel(de[i], b, x)) : mel(de, a, x);
  }
  return Object.fromEntries(Object.entries(v).map(([cle, x]) => [cle, valeur(x, t, duree)]));
}

/** Place un objet : « en » (m), « tourne » (degrés, x y z), « taille » (facteur). Tout peut être animé. */
export function poserObjet(o, { en = [0, 0, 0], tourne = [0, 0, 0], taille = 1 }, t, duree) {
  o.position.set(...valeur(en, t, duree));
  o.rotation.set(...valeur(tourne, t, duree).map(rad));
  const e = valeur(taille, t, duree);
  if (Array.isArray(e)) o.scale.set(...e);
  else o.scale.setScalar(e);
}

/** Brume, flou et lignes de vitesse comptés à partir du sujet du plan. */
export function autourDuSujet(ambiance, camera, sujet = null) {
  const d = camera.position.distanceTo(sujet ?? camera.userData.cible);
  if (ambiance.autour) {
    ambiance.brume = [ambiance.brume[0] + d, ...ambiance.brume.slice(1)];
    if (ambiance.flouDes?.[1]) ambiance.flouDes = [ambiance.flouDes[0] + d, ambiance.flouDes[1]];
  }
  // Les lignes de vitesse passent derrière le sujet.
  if (ambiance.vitesse && sujet) ambiance.vitesseFond ??= d + 0.75;
  return ambiance;
}

export { TAU };
