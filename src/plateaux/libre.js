// Plateau « libre » : tout le décor est décrit par les données du plan. C'est le
// plateau à essayer en premier pour une nouvelle scène : aucun code à écrire.
//
//   "jeu": {
//     "decor": [
//       { "asset": "porte-bois", "en": [0, 0, 0], "tourne": [0, 90, 0], "taille": 1,
//         "fait": { "ouvrir": { "de": 0, "a": 1.4, "temps": [0.5, 2.5] } } },
//       { "asset": "route-defilante", "fait": { "defiler": { "vitesse": 14 } } }
//     ],
//     "acteurs": {
//       "heros": { "variante": "voyageur-1890", "en": [0, 0, 0], "cap": 20, "action": "tient",
//                  "attitude": "fier", "tenu": [{ "asset": "cimeterre", "main": "D" }] }
//     },
//     "lumiere": { "ciel": 2.4, "cle": 1.2, "position": [2, 5, 4], "ombres": true,
//                  "appoint": { "en": [1, 2, 1], "force": 6, "teinte": "#ffb45a" } }
//   }
//
// Un objet joue animer(t) tout seul ; « fait » appelle ensuite ses propres méthodes.
// Toutes les valeurs peuvent être animées : voir valeur() dans troupe.js.
// Ancres de caméra : « heros.tete », « heros.mainD »… et le « nom » donné à un objet.

import { DirectionalLight, HemisphereLight, PointLight, Scene, Vector3 } from "three";
import { rad } from "../moteur/outils.js";
import { ancresDe, autourDuSujet, creerReserve, jouer, poserObjet, valeur } from "./troupe.js";

const AMBIANCES = {
  jour: { haut: "#bcd3dd", milieu: "#eef3ee", bas: "#d9d6c8", brume: [30, 120, 1.3] },
  soir: { haut: "#39406b", milieu: "#f0a36a", bas: "#5a3f52", brume: [25, 90, 1.3] },
  orage: { haut: "#55636f", milieu: "#a9b5b8", bas: "#6d787a", brume: [8, 42, 1.2], hachures: 0.75, vignette: 0.26 },
  nuit: { haut: "#10142a", milieu: "#232a49", bas: "#0c0f1c", brume: [14, 60, 1.3], hachures: 0.7, vignette: 0.35 },
  noir: { haut: "#060608", milieu: "#0b0b0f", bas: "#040405", brume: [6, 20, 1.3], vignette: 0.5, encre: "#000000" },
  vide: { haut: "#f4f6f6", milieu: "#ffffff", bas: "#e8ebec", brume: [9, 30, 1.3], hachures: 0.5, vignette: 0.06 },
  papier: { haut: "#efe6d2", milieu: "#f7f0e0", bas: "#e2d5ba", brume: [20, 60, 1.3], encre: "#2a1d18", vignette: 0.2 },
  // Souvenir : tirage sépia
  sepia: {
    haut: "#c9b891",
    milieu: "#efe3c6",
    bas: "#a9946c",
    encre: "#1c1009",
    brume: [8, 26, 1.3],
    virage: 0.86,
    hachures: 0.8,
    vignette: 0.38,
    grain: 0.09,
  },
};

export function libre() {
  const scene = new Scene();
  const ciel = new HemisphereLight(0xffffff, 0xaab2c4, 2.4);
  const cle = new DirectionalLight(0xffffff, 1.1);
  cle.castShadow = true;
  cle.shadow.mapSize.set(1024, 1024);
  cle.shadow.bias = -0.0012;
  cle.shadow.normalBias = 0.03;
  const appoint = new PointLight(0xffffff, 0, 0, 2);
  scene.add(ciel, cle, cle.target, appoint);
  const reserve = creerReserve(scene);
  const sujet = new Vector3();

  return {
    scene,
    ambiances: AMBIANCES,
    ambiance: AMBIANCES.jour,
    jouer(plan, t, { duree }) {
      const j = plan.jeu ?? {};
      reserve.vider();
      const l = {
        ciel: 2.4,
        teinte: "#ffffff",
        sol: "#aab2c4",
        cle: 1.1,
        cleTeinte: "#ffffff",
        position: [3, 6, 5],
        vise: [0, 0, 0],
        ombres: false,
        portee: 6,
        ...valeur(j.lumiere ?? {}, t, duree),
      };
      ciel.intensity = l.ciel;
      ciel.color.set(l.teinte);
      ciel.groundColor.set(l.sol);
      cle.intensity = l.cle;
      cle.color.set(l.cleTeinte);
      cle.target.position.set(...l.vise);
      cle.position.set(...l.position).add(cle.target.position);
      // La lumière garde toujours son ombre (même programme) ; sans « ombres », elle ne touche rien.
      const p = l.ombres ? l.portee : 0.01;
      Object.assign(cle.shadow.camera, { left: -p, right: p, top: p, bottom: -p, near: 0.1, far: 80 });
      cle.shadow.camera.updateProjectionMatrix();
      appoint.intensity = l.appoint?.force ?? 0;
      if (l.appoint) {
        appoint.color.set(l.appoint.teinte ?? "#ffffff");
        appoint.position.set(...l.appoint.en);
      }

      const ancres = {};
      // Le même objet peut servir plusieurs fois dans un plan : on les numérote.
      const vus = new Map();
      const sortir = (d) => {
        const base = `${d.asset}|${JSON.stringify(d.options ?? {})}`;
        const n = vus.get(base) ?? 0;
        vus.set(base, n + 1);
        const o = reserve.prendre(d.asset, d.options, `${base}#${n}`);
        o.animer?.(t);
        for (const [methode, v] of Object.entries(d.fait ?? {})) {
          if (typeof o[methode] !== "function") throw new Error(`« ${d.asset} » ne sait pas « ${methode} »`);
          const arg = valeur(v, t, duree);
          if (d.liste) o[methode](...arg);
          else o[methode](arg, t);
        }
        return o;
      };
      for (const d of j.decor ?? []) {
        const o = sortir(d);
        if (o.parent !== scene) scene.add(o);
        poserObjet(o, d, t, duree);
        if (d.nom) ancres[d.nom] = o;
      }

      let premier = null;
      for (const [nom, a] of Object.entries(j.acteurs ?? {})) {
        const p = reserve.prendre(
          a.id ?? nom,
          a.variante ? { variante: a.variante } : undefined,
          `acteur|${nom}|${a.variante ?? ""}`,
        );
        const r = jouer(p, a, t, duree);
        const cap = rad(valeur(a.cap ?? 0, t, duree) + (r.lacet ?? 0));
        const en = valeur(a.en ?? [0, 0, 0], t, duree);
        // « avance » : marche droit devant lui, en m/s
        const pas = valeur(a.avance ?? 0, t, duree) * t;
        p.rotation.set(rad(r.tangage ?? 0), cap, rad(r.roulis ?? 0), "YXZ");
        p.position.set(
          en[0] + Math.sin(cap) * pas + (r.decale?.[0] ?? 0),
          en[1] + (r.decale?.[1] ?? 0),
          en[2] + Math.cos(cap) * pas + (r.decale?.[2] ?? 0),
        );
        p.updateMatrixWorld(true);
        r.apres?.(p);
        for (const o of a.tenu ?? []) {
          const objet = sortir(o);
          const main = p.os[`main${o.main ?? "D"}`];
          if (objet.parent !== main) main.add(objet);
          poserObjet(objet, { en: [0, -0.085, 0.03], ...o }, t, duree);
        }
        p.animer?.(t);
        p.updateMatrixWorld(true);
        Object.assign(ancres, ancresDe(nom, p));
        premier ??= p.os?.thorax ?? p;
      }
      sujet.set(0, 0, 0);
      this.sujet = premier?.getWorldPosition(sujet) ?? null;
      return { ancres };
    },
    apresCamera(plan, t, camera, ambiance) {
      autourDuSujet(ambiance, camera, this.sujet);
    },
  };
}
