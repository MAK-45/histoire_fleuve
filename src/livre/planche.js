// Une page du livre, montée comme une planche de bande dessinée : des bandes de
// cases d'égale hauteur, le texte au-dessus de chaque image.

import { el, picto } from "./dom.js";
import { legende, pages } from "./livre.js";
import { pieceDePlan } from "./pieces.js";
import { ecrire } from "./textes.js";

/** Bulle posée sur l'image ; bulle = { x, y, largeur, forme } en pourcentage de la case. */
export function dessinerBulle(plan, texte) {
  const { x = 50, y = 6, largeur = 46, forme, pointe = "bas-gauche" } = plan.bulle ?? {};
  return ecrire(
    el("p", { class: `bulle ${forme ?? ""} ${pointe}`, style: `left:${x}%;top:${y}%;max-width:${largeur}%` }),
    texte,
  );
}

function dresserCase(page, plan) {
  const { recit, bulles, duLivre } = legende(page, plan);
  const canvas = el("canvas", { role: "img", "aria-label": plan.alt });
  const figure = el(
    "figure",
    { class: "case", id: plan.id, style: `--format:${plan.format}` },
    el(
      "figcaption",
      { class: duLivre ? "" : "description", "aria-hidden": duLivre ? null : "true" },
      recit.map((r) => ecrire(el("p"), r)),
    ),
    el(
      "div",
      { class: "image" },
      canvas,
      bulles.map((b) => dessinerBulle(plan, b)),
      el(
        "a",
        { class: "agrandir", href: `#/cinema/${plan.id}`, "aria-label": `Voir la case ${plan.id} en plein écran` },
        el("span", {}, plan.id),
        picto("agrandir"),
      ),
    ),
  );
  return { figure, canvas };
}

/** → { element, cases: Map(id → figure), detruire() } */
export function dresserPlanche(page, projecteur) {
  const cases = new Map();
  const canvases = [];
  const bandes = page.bandes.map((bande) => {
    const plans = bande.map((id) => page.parId.get(id));
    return el(
      "div",
      { class: "bande", style: `--colonnes:${plans.map((p) => `${p.format}fr`).join(" ")}` },
      plans.map((plan) => {
        const { figure, canvas } = dresserCase(page, plan);
        cases.set(plan.id, figure);
        canvases.push([canvas, plan]);
        return figure;
      }),
    );
  });
  const suivante = pages[page.rang + 1];
  const precedente = pages[page.rang - 1];
  const element = el(
    "article",
    { class: "planche", "aria-labelledby": "folio" },
    el(
      "header",
      { class: "folio" },
      el("h1", { id: "folio", tabindex: "-1" }, el("span", { class: "masque" }, "Page "), String(page.numero)),
      el("p", {}, page.chapitre),
      el("a", { class: "bouton", href: `#/cinema/${page.plans[0].id}` }, picto("cinema"), "Lire case par case"),
    ),
    page.textes
      ? null
      : el(
          "p",
          { class: "avis" },
          "Le texte du livre n’est pas sur cet appareil : chaque case porte ici sa description. Pour le retrouver, placer les fichiers dans sources/texte.",
        ),
    bandes,
    el(
      "nav",
      { class: "suite", "aria-label": "Changer de page" },
      precedente
        ? el("a", { rel: "prev", href: `#/${precedente.id}` }, picto("arriere"), `Page ${precedente.numero}`)
        : el("span"),
      suivante
        ? el("a", { rel: "next", href: `#/${suivante.id}` }, `Page ${suivante.numero}`, picto("avant"))
        : el("p", {}, "La suite viendra avec les prochaines pages."),
    ),
  );
  return {
    element,
    cases,
    // Après l'insertion dans la page : les tailles sont alors connues
    allumer: () => canvases.forEach(([canvas, plan]) => projecteur.ajouter(canvas, pieceDePlan(plan))),
    detruire: () => canvases.forEach(([canvas]) => projecteur.retirer(canvas)),
  };
}
