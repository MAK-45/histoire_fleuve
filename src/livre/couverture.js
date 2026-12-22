// La couverture. Le « l » du titre est la tige rouge elle-même : la caméra est
// placée pour que l'objet 3D tombe exactement sur la lettre, à toute taille d'écran.

import { mettreEnScene } from "../plateaux/index.js";
import { TIGE } from "../plateaux/nef.js";
import { RAYON_TIGE } from "../assets/objets/tige.js";
import { el } from "./dom.js";
import { auteur, couverture as plan, pages, pageDe, titre } from "./livre.js";
import { preparerPlan } from "./atelier.js";

const FOCALE = 30;
const TAN = 12 / FOCALE;

// « Fleuve » se partage de part et d'autre de la tige ; tout le reste s'aligne à sa droite
function composerTitre() {
  const i = titre.lastIndexOf("l");
  const coupe = titre.lastIndexOf(" ", i) + 1;
  const lettre = el("span", { class: "lettre" }, i < 0 ? "" : "l");
  const h1 = el(
    "h1",
    { tabindex: "-1" },
    el("span", { class: "debut" }, titre.slice(0, coupe)),
    el("span", { class: "avant" }, titre.slice(coupe, Math.max(i, coupe))),
    lettre,
    el("span", { class: "apres" }, titre.slice(i + 1)),
  );
  return { h1, lettre };
}

export function dresserCouverture(projecteur, reprise) {
  const canvas = el("canvas", { class: "fond", role: "img", "aria-label": plan.alt });
  const { h1, lettre } = composerTitre();
  const page = reprise && pages.find((p) => p.id === pageDe(reprise));
  const element = el(
    "section",
    { class: "couverture" },
    canvas,
    el(
      "div",
      { class: "affiche" },
      h1,
      el("p", { class: "auteur" }, auteur),
      el(
        "nav",
        { "aria-label": "Ouvrir le livre" },
        page
          ? el("a", { class: "bouton plein", href: `#/${reprise}` }, `Reprendre page ${page.numero}`)
          : el("a", { class: "bouton plein", href: `#/${pages[0].id}` }, "Commencer la lecture"),
        page ? el("a", { class: "bouton", href: `#/${pages[0].id}` }, "Depuis le début") : null,
        el("a", { class: "bouton", href: "#/assets" }, "Bibliothèque d’assets"),
      ),
    ),
  );

  // Le pointeur fait tourner la vue autour de la tige, qui ne quitte pas sa lettre
  let voulu = 0;
  let angle = 0;
  const suivre = (e) => (voulu = (e.clientX / innerWidth - 0.5) * 0.9);
  const vue = (t, aspect) => {
    const c = canvas.getBoundingClientRect();
    const l = lettre.getBoundingClientRect();
    const epaisseur = parseFloat(getComputedStyle(lettre).fontSize) * 0.105;
    const x = c.width ? ((l.left + l.width / 2 - c.left) / c.width) * 2 - 1 : 0.4;
    const d = (RAYON_TIGE * (c.height || 800)) / (epaisseur * TAN);
    angle += (voulu - angle) * 0.05;
    const [s, k] = [Math.sin(angle), Math.cos(angle)];
    const dx = -x * d * TAN * aspect;
    const y = Math.sin(t * 0.12) * 0.25;
    const camera = {
      focale: FOCALE,
      de: [TIGE[0] + dx * k + d * s, y, TIGE[2] - dx * s + d * k],
      vers: [TIGE[0] + dx * k, y, TIGE[2] - dx * s],
    };
    return mettreEnScene({ ...plan, format: aspect, camera }, t, { aspect });
  };
  return {
    element,
    allumer() {
      addEventListener("pointermove", suivre, { passive: true });
      projecteur.ajouter(canvas, { nom: plan.id, pose: 1, preparer: (rang) => preparerPlan(plan, rang), vue });
    },
    detruire() {
      removeEventListener("pointermove", suivre);
      projecteur.retirer(canvas);
    },
  };
}
