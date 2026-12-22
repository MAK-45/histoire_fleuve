// La bibliothèque d'assets : aperçus vivants, recherche, fiche détaillée.

import catalogue from "../catalog.json";
import personnages from "../characters.json";
import { chercher } from "../recherche.js";
import { el, picto } from "./dom.js";
import { casesDe, pageDe, pages } from "./livre.js";
import { orienter, pieceDAsset } from "./pieces.js";

const { assets, categories } = catalogue;
const parId = new Map(assets.map((a) => [a.id, a]));
const PLURIELS = {
  personnage: "Personnages",
  créature: "Créatures",
  objet: "Objets",
  véhicule: "Véhicules",
  décor: "Décors",
  effet: "Effets",
};
const variantesDe = (id) => Object.entries(personnages[id]?.variantes ?? {});
const precisions = (a) => {
  const p = personnages[a.id];
  return p ? `${p.role} ${p.identite} ${variantesDe(a.id).map(([v, f]) => `${v} ${f.nom}`)}` : "";
};
export const nomAsset = (id) => parId.get(id)?.nom;

// ——— Liste ———
export function dresserBibliotheque(projecteur) {
  let categorie = null;
  const cartes = new Map(
    assets.map((a) => {
      const canvas = el("canvas", { "aria-hidden": "true" });
      const carte = el(
        "li",
        {},
        el(
          "a",
          { href: `#/assets/${a.id}` },
          el("div", { class: "image" }, canvas),
          el("strong", {}, a.nom),
          el("code", {}, a.id),
        ),
      );
      return [a.id, { carte, canvas, fiche: a }];
    }),
  );
  const champ = el("input", {
    type: "search",
    id: "recherche",
    placeholder: "pluie, bateau, sword…",
    autocomplete: "off",
    spellcheck: "false",
    oninput: () => filtrer(),
  });
  const etat = el("p", { class: "etat", role: "status" });
  const vide = el("p", { class: "vide", hidden: true });
  const grille = el("ul", { class: "grille" });
  const compter = (c) => assets.filter((a) => a.categorie === c).length;
  const filtres = [null, ...categories].map((c) =>
    el(
      "button",
      {
        type: "button",
        "aria-pressed": String(c === null),
        onclick: (e) => {
          categorie = c;
          filtres.forEach((f) => f.setAttribute("aria-pressed", String(f === e.currentTarget)));
          filtrer();
        },
      },
      c ? PLURIELS[c] : "Tous",
      el("span", {}, String(c ? compter(c) : assets.length)),
    ),
  );

  function filtrer() {
    const requete = champ.value.trim();
    const trouves = chercher(assets, requete, precisions)
      .map((r) => r.asset)
      .filter((a) => !categorie || a.categorie === categorie);
    grille.replaceChildren(...trouves.map((a) => cartes.get(a.id).carte));
    etat.textContent = requete || categorie ? `${trouves.length} asset${trouves.length > 1 ? "s" : ""}` : "";
    vide.hidden = trouves.length > 0;
    vide.textContent = `Rien pour « ${requete} »${categorie ? ` parmi les ${PLURIELS[categorie].toLowerCase()}` : ""}. Essayer un synonyme ou une autre catégorie.`;
  }

  const element = el(
    "section",
    { class: "bibliotheque", "aria-labelledby": "titre-assets" },
    el("h1", { id: "titre-assets", tabindex: "-1" }, "Bibliothèque d’assets"),
    el(
      "p",
      { class: "chapeau" },
      "Tout ce qui apparaît dans les cases est modelé en code Three.js et se réutilise d’une page à l’autre.",
    ),
    el(
      "search",
      {},
      el("label", { for: "recherche" }, "Rechercher"),
      el("div", { class: "champ" }, picto("chercher"), champ),
      el("div", { class: "filtres", role: "group", "aria-label": "Catégories" }, filtres),
    ),
    etat,
    vide,
    grille,
  );
  filtrer();
  return {
    element,
    chercher(mots) {
      champ.value = mots;
      filtrer();
      scrollTo(0, 0);
    },
    allumer: () => {
      for (const { canvas, fiche } of cartes.values()) projecteur.ajouter(canvas, pieceDAsset(fiche));
    },
    detruire: () => {
      for (const { canvas } of cartes.values()) projecteur.retirer(canvas);
    },
  };
}

// ——— Fiche ———
const exemple = (a, options) => {
  const o = { ...a.apercu?.options, ...options };
  const arguments_ = Object.keys(o).length ? `, ${JSON.stringify(o)}` : "";
  const nom = a.id.replace(/-(.)/g, (_, l) => l.toUpperCase());
  const lignes = [`const ${nom} = asset("${a.id}"${arguments_});`, `scene.add(${nom});`];
  if (Object.keys(a.gestes ?? {}).some((g) => g.startsWith("animer"))) lignes.push(`${nom}.animer(t);`);
  return lignes.join("\n");
};

export function creerFiche(projecteur, { surMot }) {
  let ouvert = false;
  let regard = {};
  let canvas = null;
  const corps = el("div", { class: "corps" });
  const boite = el(
    "dialog",
    { class: "fiche", "aria-labelledby": "fiche-nom" },
    corps,
    el(
      "button",
      { type: "button", class: "fermer", "aria-label": "Fermer la fiche", onclick: () => boite.close() },
      picto("fermer"),
    ),
  );
  document.body.append(boite);
  // Un clic sur le fond referme
  boite.addEventListener("click", (e) => e.target === boite && boite.close());
  const eteindre = () => {
    projecteur.exclusif = null;
    if (canvas) projecteur.retirer(canvas);
    canvas = null;
    projecteur.rafraichir();
  };
  boite.addEventListener("close", () => {
    if (!ouvert) return;
    ouvert = false;
    eteindre();
    location.replace("#/assets");
  });

  const definitions = (titre, entrees) =>
    entrees.length
      ? el(
          "section",
          {},
          el("h3", {}, titre),
          el(
            "dl",
            {},
            entrees.flatMap(([n, d]) => [el("dt", {}, el("code", {}, n)), el("dd", {}, d)]),
          ),
        )
      : null;

  function montrer(id) {
    const a = parId.get(id);
    if (!a) return false;
    eteindre();
    const personnage = personnages[id];
    const variantes = variantesDe(id);
    let options = variantes.length ? { variante: personnage.defaut ?? variantes[0][0] } : {};
    regard = { entier: Boolean(personnage) };
    canvas = el("canvas", { role: "img", "aria-label": `${a.nom}, vue en trois dimensions` });
    orienter(canvas, regard);
    canvas.addEventListener("regard", () => projecteur.rafraichir());

    const code = el("code", {});
    const ecrireExemple = () => (code.textContent = exemple(a, options));
    ecrireExemple();
    const copier = el(
      "button",
      {
        type: "button",
        class: "bouton",
        onclick: async () => {
          try {
            await navigator.clipboard.writeText(code.textContent);
            copier.textContent = "Copié";
          } catch {
            getSelection().selectAllChildren(code);
            copier.textContent = "Sélectionné";
          }
          setTimeout(() => (copier.textContent = "Copier"), 1600);
        },
      },
      "Copier",
    );
    const choix = (nom, items, actif, choisir) => {
      const boutons = items.map(([valeur, label]) =>
        el(
          "button",
          {
            type: "button",
            "aria-pressed": String(valeur === actif),
            onclick: (e) => {
              boutons.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
              choisir(valeur);
            },
          },
          label,
        ),
      );
      return el("div", { class: "filtres", role: "group", "aria-label": nom }, boutons);
    };
    const cases = casesDe(id);
    const parPage = pages.map((p) => [p, cases.filter((c) => pageDe(c) === p.id)]).filter(([, liste]) => liste.length);

    corps.replaceChildren(
      el(
        "div",
        { class: "vue" },
        el("div", { class: "image" }, canvas),
        el("p", { class: "aide" }, "Glisser pour tourner, molette ou pincement pour approcher."),
        personnage
          ? choix(
              "Cadrage",
              [
                [true, "En pied"],
                [false, "Visage"],
              ],
              true,
              (entier) => {
                Object.assign(regard, { entier, lacet: 0, tangage: 0, zoom: 1 });
                projecteur.rafraichir();
              },
            )
          : null,
        variantes.length > 1
          ? choix(
              "Variantes",
              variantes.map(([v, f]) => [v, f.nom]),
              options.variante,
              (variante) => {
                options = { variante };
                ecrireExemple();
                projecteur.changer(canvas, pieceDAsset(a, options, regard));
              },
            )
          : null,
      ),
      el(
        "div",
        { class: "infos" },
        el("h2", { id: "fiche-nom" }, a.nom),
        el("p", {}, a.description),
        personnage ? el("section", {}, el("h3", {}, "Traits à conserver"), el("p", {}, personnage.invariants)) : null,
        el("pre", {}, code, copier),
        el(
          "dl",
          { class: "etat-civil" },
          el("dt", {}, "Catégorie"),
          el("dd", {}, a.categorie),
          a.dimensions ? [el("dt", {}, "Taille"), el("dd", {}, a.dimensions)] : null,
          el("dt", {}, "Fichier"),
          el("dd", {}, el("code", {}, `src/assets/${a.module}`)),
        ),
        definitions("Options", Object.entries(a.options ?? {})),
        definitions("Méthodes", Object.entries(a.gestes ?? {})),
        el(
          "section",
          {},
          el("h3", {}, "Mots-clés"),
          el(
            "ul",
            { class: "mots" },
            [...a.motsCles, ...a.keywords].map((m) =>
              el("li", {}, el("button", { type: "button", onclick: () => surMot(m) }, m)),
            ),
          ),
        ),
        el(
          "section",
          {},
          el("h3", {}, "Vu dans"),
          parPage.length
            ? el(
                "dl",
                { class: "vu" },
                parPage.flatMap(([p, liste]) => [
                  el("dt", {}, `Page ${p.numero}`),
                  el(
                    "dd",
                    {},
                    liste.map((c) =>
                      el("a", { href: `#/${c}`, "aria-label": `Case ${c}` }, String(Number(c.split("-")[1]))),
                    ),
                  ),
                ]),
              )
            : el("p", {}, "Pas encore dans l’histoire : prêt pour une prochaine page."),
        ),
      ),
    );
    if (!ouvert) {
      ouvert = true;
      boite.showModal();
    }
    corps.scrollTop = 0;
    projecteur.exclusif = canvas;
    projecteur.ajouter(canvas, pieceDAsset(a, options, regard));
    return true;
  }

  return {
    montrer,
    fermer() {
      if (!ouvert) return;
      ouvert = false;
      eteindre();
      boite.close();
    },
  };
}
