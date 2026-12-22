// Ce que le projecteur sait montrer : une case du livre ou un asset seul.

import { Vector3 } from "three";
import { instantCle, mettreEnScene } from "../plateaux/index.js";
import { exposer } from "../plateaux/vitrine.js";
import { preparerAsset, preparerPlan } from "./atelier.js";

export const pieceDePlan = (plan) => ({
  nom: plan.id,
  pose: instantCle(plan),
  preparer: (rang) => preparerPlan(plan, rang),
  vue: (t, aspect) => mettreEnScene(plan, t, { aspect }),
});

/** options : variante ou réglages ; regard : { lacet, tangage, zoom, entier }, modifiable en direct. */
export const pieceDAsset = (fiche, options = {}, regard = {}) => ({
  nom: fiche.id,
  pose: 1.3,
  preparer: (rang) => preparerAsset(fiche.id, { ...fiche.apercu?.options, ...options }, rang),
  vue: (t, aspect) => exposer(fiche.id, options, t, { aspect, apercu: fiche.apercu, vue: regard }),
});

const ecart = new Vector3();
const HAUT = new Vector3(0, 1, 0);
const cote = new Vector3();

/** Même case, caméra au lecteur : tourne autour du sujet, s'approche, recule. */
export const pieceAExplorer = (plan, regard) => {
  const piece = pieceDePlan(plan);
  return {
    ...piece,
    vue(t, aspect) {
      const vue = piece.vue(t, aspect);
      const { lacet = 0, tangage = 0, zoom = 1 } = regard;
      if (lacet || tangage || zoom !== 1) {
        const { camera } = vue;
        const cible = camera.userData.cible;
        ecart.copy(camera.position).sub(cible).applyAxisAngle(HAUT, lacet);
        cote.crossVectors(HAUT, ecart).normalize();
        if (cote.lengthSq() > 0.5) ecart.applyAxisAngle(cote, -tangage);
        camera.position.copy(cible).add(ecart.multiplyScalar(zoom));
        camera.up.copy(HAUT);
        camera.lookAt(cible);
        camera.updateMatrixWorld(true);
      }
      return vue;
    },
  };
};

/** Relie le doigt ou la souris à un regard { lacet, tangage, zoom }. */
export function orienter(canvas, regard, actif = () => true) {
  const doigts = new Map();
  let pince = 0;
  const borner = (x, a, b) => Math.min(b, Math.max(a, x));
  canvas.addEventListener("pointerdown", (e) => {
    if (!actif()) return;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    canvas.setPointerCapture(e.pointerId);
    pince = 0;
  });
  canvas.addEventListener("pointermove", (e) => {
    const avant = doigts.get(e.pointerId);
    if (!avant || !actif()) return;
    const [dx, dy] = [e.clientX - avant[0], e.clientY - avant[1]];
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (doigts.size === 1) {
      regard.lacet = (regard.lacet ?? 0) - dx * 0.006;
      regard.tangage = borner((regard.tangage ?? 0) + dy * 0.005, -1.2, 1.2);
    } else {
      const [a, b] = [...doigts.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pince) regard.zoom = borner((regard.zoom ?? 1) * (pince / d), 0.35, 2.5);
      pince = d;
    }
    canvas.dispatchEvent(new CustomEvent("regard"));
  });
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, (e) => doigts.delete(e.pointerId));
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!actif()) return;
      e.preventDefault();
      regard.zoom = borner((regard.zoom ?? 1) * Math.exp(e.deltaY * 0.0012), 0.35, 2.5);
      canvas.dispatchEvent(new CustomEvent("regard"));
    },
    { passive: false },
  );
}
