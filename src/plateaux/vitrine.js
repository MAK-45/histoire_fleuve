// Vitrine : présente un asset seul, éclairé et cadré automatiquement. Sert à la
// bibliothèque de la page web et à l'outil de capture.

import { Box3, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, Vector3 } from "three";
import { angleFocale, placer } from "../moteur/cameras.js";
import { rad } from "../moteur/outils.js";
import { creerReserve } from "./troupe.js";

const FOCALE = 38;
let salle = null;
const camera = new PerspectiveCamera();
const boite = new Box3();
const centre = new Vector3();
const taille = new Vector3();

function ouvrir() {
  const scene = new Scene();
  const jour = new DirectionalLight(0xfff6ea, 1.5);
  scene.add(new HemisphereLight(0xffffff, 0x9aa4c0, 2.1), jour);
  return { scene, jour, reserve: creerReserve(scene, { limite: 40 }), cadres: new Map() };
}

const CLAIR = {
  haut: "#eef1f1",
  milieu: "#ffffff",
  bas: "#dfe4e4",
  brume: [150, 60, 1],
  vignette: 0.05,
  hachures: 0.45,
};
const SOMBRE = {
  haut: "#1a1c26",
  milieu: "#2a2d3b",
  bas: "#12131a",
  brume: [150, 60, 1],
  vignette: 0.25,
  encre: "#08080c",
};

/**
 * Vue d'un asset à l'instant t.
 *   apercu : { options, angle, haut, zoom, centre, rayon, distance, cadrage, sombre, ciel, tourne }
 *            Sans réglage, l'objet entier tient dans le cadre. cadrage "buste" : visage d'un personnage.
 *   vue    : { lacet, tangage, zoom, entier } ajoutés par le lecteur
 */
export function exposer(id, options, t, { aspect = 1, apercu = {}, vue = {} } = {}) {
  salle ??= ouvrir();
  const { scene, jour, reserve, cadres } = salle;
  const o = { ...apercu.options, ...options };
  const cle = `${id}|${JSON.stringify(o)}`;
  reserve.vider();
  const objet = reserve.prendre(id, o, cle);
  objet.animer?.(t);
  scene.updateMatrixWorld(true);
  // Cadre fixé une fois : l'objet peut bouger, pas la mise en page
  const buste = apercu.cadrage === "buste" && !vue.entier;
  const cleCadre = `${cle}|${buste}`;
  let cadre = cadres.get(cleCadre);
  if (!cadre) {
    if (apercu.cadrage && objet.morpho) {
      const h = objet.morpho.taille;
      cadre = buste ? { c: [0, h * 0.855, 0], r: h * 0.185 } : { c: [0, h * 0.5, 0], r: h * 0.6 };
    } else {
      boite.makeEmpty().setFromObject(objet);
      if (boite.isEmpty()) boite.set(new Vector3(-1, -1, -1), new Vector3(1, 1, 1));
      cadre = { c: boite.getCenter(centre).toArray(), r: boite.getSize(taille).length() / 2 };
    }
    if (apercu.centre) cadre.c = apercu.centre;
    if (apercu.rayon) cadre.r = apercu.rayon;
    cadres.set(cleCadre, cadre);
  }
  const { c, r } = cadre;
  const d = (apercu.distance ?? r / Math.tan(angleFocale(FOCALE) / 2) / (apercu.zoom ?? 1.12)) * (vue.zoom ?? 1);
  const a = rad(apercu.angle ?? 30) + (vue.lacet ?? 0) + (apercu.tourne === false ? 0 : Math.sin(t * 0.25) * 0.35);
  const h = Math.max(-1.45, Math.min(1.45, Math.atan(apercu.haut ?? 0.22) + (vue.tangage ?? 0)));
  jour.position.set(c[0] - 2.5, c[1] + 4, c[2] + 4);
  jour.target.position.set(...c);
  jour.target.updateMatrixWorld();
  placer(
    camera,
    {
      de: [c[0] + Math.sin(a) * Math.cos(h) * d, c[1] + Math.sin(h) * d, c[2] + Math.cos(a) * Math.cos(h) * d],
      vers: c,
      focale: FOCALE,
      proche: Math.max(0.01, d * 0.02),
      loin: 400,
    },
    { t, aspect, format: 1 },
  );
  const [haut, milieu, bas] = apercu.ciel ?? [];
  const ambiance = apercu.sombre ? SOMBRE : apercu.ciel ? { ...CLAIR, haut, milieu, bas } : CLAIR;
  return { scene, camera, t, ambiance };
}
