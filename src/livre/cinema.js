// Mode cinéma : une case à la fois, en grand. Lecture automatique, et caméra
// libre pour tourner autour de la scène.

import catalogue from "../catalog.json";
import { el, picto } from "./dom.js";
import { assetsDe, legende, lirePage, pageDe, pages, signet } from "./livre.js";
import { dessinerBulle } from "./planche.js";
import { orienter, pieceAExplorer } from "./pieces.js";
import { preparerPlan } from "./atelier.js";
import { ecrire } from "./textes.js";

const noms = new Map(catalogue.assets.map((a) => [a.id, a.nom]));

export function creerCinema(projecteur) {
  const regard = {};
  let page = null;
  let plan = null;
  let auto = false;
  let minuterie = 0;
  let explore = false;
  let ouvert = false;
  let tour = 0;

  const canvas = el("canvas", { role: "img" });
  const ecran = el("div", { class: "ecran" }, canvas);
  const texte = el("div", { class: "legende", "aria-live": "polite" });
  const reperes = el("p", { class: "repere" });
  const temps = el("div", { class: "minuterie", "aria-hidden": "true" });
  const accessoires = el("ul", { class: "accessoires", id: "accessoires", hidden: true });
  const bouton = (nom, label, action, attributs = {}) =>
    el("button", { type: "button", "aria-label": label, title: label, onclick: action, ...attributs }, picto(nom));
  const reculer = bouton("arriere", "Case précédente", () => avancer(-1));
  const suivre = bouton("avant", "Case suivante", () => avancer(1));
  const lecture = bouton("lecture", "Lecture automatique", () => regler(!auto), { "aria-pressed": "false" });
  const explorer = bouton("explorer", "Tourner autour de la scène", () => liberer(!explore), {
    "aria-pressed": "false",
  });
  const contenu = bouton("assets", "Assets de cette case", () => montrerAssets(accessoires.hidden), {
    "aria-expanded": "false",
    "aria-controls": "accessoires",
  });
  const boite = el(
    "dialog",
    { class: "cinema", "aria-label": "Lecture case par case" },
    el("div", { class: "scene" }, ecran),
    texte,
    el(
      "div",
      { class: "commandes" },
      reperes,
      el("div", { class: "transport" }, reculer, lecture, suivre),
      el(
        "div",
        { class: "outils" },
        explorer,
        contenu,
        bouton("fermer", "Fermer", () => boite.close()),
      ),
    ),
    accessoires,
    temps,
  );
  document.body.append(boite);

  // ——— Enchaînement ———
  async function voisin(sens) {
    const i = page.plans.indexOf(plan) + sens;
    if (page.plans[i]) return page.plans[i].id;
    const p = pages[page.rang + sens];
    if (!p) return null;
    const autre = await lirePage(p.id);
    return (sens > 0 ? autre.plans[0] : autre.plans.at(-1)).id;
  }
  async function avancer(sens) {
    const id = await voisin(sens);
    if (id) location.replace(`#/cinema/${id}`);
    else regler(false);
  }

  function minuter() {
    clearTimeout(minuterie);
    temps.getAnimations().forEach((a) => a.cancel());
    if (!auto || !ouvert) return;
    const mots = texte.textContent.split(/\s+/).length;
    const duree = Math.max(4500, (mots / 2.6 + 2) * 1000);
    temps.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: duree, fill: "forwards" });
    minuterie = setTimeout(() => avancer(1), duree);
  }
  function regler(oui) {
    auto = oui;
    lecture.setAttribute("aria-pressed", String(oui));
    lecture.replaceChildren(picto(oui ? "pause" : "lecture"));
    minuter();
  }

  // ——— Caméra libre ———
  function liberer(oui) {
    explore = oui;
    explorer.setAttribute("aria-pressed", String(oui));
    boite.classList.toggle("libre", oui);
    if (oui) regler(false);
    else Object.assign(regard, { lacet: 0, tangage: 0, zoom: 1 });
    projecteur.rafraichir();
  }
  orienter(canvas, regard, () => explore);
  canvas.addEventListener("regard", () => projecteur.rafraichir());

  function montrerAssets(oui) {
    accessoires.hidden = !oui;
    contenu.setAttribute("aria-expanded", String(oui));
    if (oui)
      accessoires.replaceChildren(
        ...assetsDe(plan.id).map((id) => el("li", {}, el("a", { href: `#/assets/${id}` }, noms.get(id) ?? id))),
      );
  }

  // Glisser du doigt : case suivante ou précédente
  let depart = null;
  boite.addEventListener("pointerdown", (e) => (depart = explore ? null : [e.clientX, e.clientY]));
  boite.addEventListener("pointerup", (e) => {
    if (!depart || e.pointerType === "mouse") return;
    const [dx, dy] = [e.clientX - depart[0], e.clientY - depart[1]];
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) avancer(dx < 0 ? 1 : -1);
  });
  // Sur toute la page : après un clic sur l'image, certains navigateurs sortent le
  // focus de la fenêtre et la touche ne passerait plus par elle.
  document.addEventListener("keydown", (e) => {
    if (!ouvert || e.altKey || e.ctrlKey || e.metaKey) return;
    const touche = { ArrowRight: () => avancer(1), ArrowLeft: () => avancer(-1), e: () => liberer(!explore) }[e.key];
    if (touche) {
      e.preventDefault();
      touche();
    }
  });
  boite.addEventListener("close", () => {
    if (!ouvert) return;
    ouvert = false;
    regler(false);
    projecteur.exclusif = null;
    projecteur.retirer(canvas);
    projecteur.rafraichir();
    location.replace(`#/${plan.id}`);
  });

  return {
    /** Montre une case ; ouvre la fenêtre au besoin. */
    async montrer(id) {
      const numero = ++tour;
      const lue = await lirePage(pageDe(id));
      if (numero !== tour || !lue.parId.has(id)) return;
      page = lue;
      plan = lue.parId.get(id);
      signet.poser(id);
      liberer(false);
      montrerAssets(false);
      const { recit, bulles, duLivre } = legende(page, plan);
      const piece = pieceAExplorer(plan, regard);
      ecran.style.setProperty("--format", plan.format);
      canvas.setAttribute("aria-label", plan.alt);
      canvas.classList.remove("prete");
      ecran.querySelectorAll(".bulle").forEach((b) => b.remove());
      ecran.append(...bulles.map((b) => dessinerBulle(plan, b)));
      texte.replaceChildren(...recit.map((r) => ecrire(el("p"), r)));
      texte.classList.toggle("description", !duLivre);
      const i = page.plans.indexOf(plan);
      reperes.replaceChildren(`Page ${page.numero}, case ${i + 1} sur ${page.plans.length}`);
      reculer.disabled = !i && !page.rang;
      suivre.disabled = i === page.plans.length - 1 && page.rang === pages.length - 1;
      if (!ouvert) {
        ouvert = true;
        boite.showModal();
        lecture.focus();
        projecteur.exclusif = canvas;
        await projecteur.ajouter(canvas, piece)?.fin;
      } else await projecteur.changer(canvas, piece);
      if (numero !== tour) return;
      minuter();
      const suivant = await voisin(1);
      if (suivant) preparerPlan((await lirePage(pageDe(suivant))).parId.get(suivant), () => -0.5);
    },
    /** Referme sans changer d'adresse. */
    fermer() {
      tour++;
      if (!ouvert) return;
      ouvert = false;
      regler(false);
      projecteur.exclusif = null;
      projecteur.retirer(canvas);
      boite.close();
    },
  };
}
