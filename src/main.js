// Point d'entrée : adresses, changement de vue, pause, avancement de la lecture.
//
//   #/                    couverture
//   #/p007, #/p007-12     une page, une case
//   #/cinema/p007-12      une case en plein écran
//   #/assets              bibliothèque ; #/assets/pluie : fiche d'un asset

import "./style.css";
import { preparerPlan } from "./livre/atelier.js";
import { creerFiche, dresserBibliotheque, nomAsset } from "./livre/bibliotheque.js";
import { creerCinema } from "./livre/cinema.js";
import { dresserCouverture } from "./livre/couverture.js";
import { el, picto } from "./livre/dom.js";
import { lirePage, pageDe, pages, rangPage, signet, titre } from "./livre/livre.js";
import { dresserPlanche } from "./livre/planche.js";
import { Projecteur } from "./livre/projecteur.js";

const racine = document.documentElement;
const contenu = document.querySelector("main");
const mouvementReduit = matchMedia("(prefers-reduced-motion: reduce)");
const projecteur = new Projecteur();
racine.classList.toggle("sans-3d", !projecteur.studio);
const cinema = creerCinema(projecteur);
const fiche = creerFiche(projecteur, {
  surMot(mot) {
    fiche.fermer();
    vue.chercher(mot);
    history.replaceState(null, "", "#/assets");
  },
});

// ——— Barre du haut ———
const versHistoire = document.querySelector("#vers-histoire");
const versAssets = document.querySelector("#vers-assets");
const pause = document.querySelector("#pause");
function accorderPause() {
  const arret = projecteur.enPause || projecteur.immobile;
  pause.setAttribute("aria-pressed", String(arret));
  pause.replaceChildren(picto(arret ? "lecture" : "pause"), el("span", {}, arret ? "Animer" : "Figer"));
  racine.classList.toggle("fige", arret);
}
pause.addEventListener("click", () => {
  if (projecteur.immobile) projecteur.immobile = projecteur.enPause = false;
  else projecteur.enPause = !projecteur.enPause;
  projecteur.rafraichir();
  accorderPause();
});
const suivreReglage = () => {
  projecteur.immobile = mouvementReduit.matches;
  projecteur.rafraichir();
  accorderPause();
};
mouvementReduit.addEventListener("change", suivreReglage);
suivreReglage();

// ——— La tige : avancement dans le livre ———
const tige = document.querySelector("#tige");
tige.append(
  ...pages.map((p, i) =>
    el(
      "a",
      { href: `#/${p.id}`, "aria-label": `Page ${p.numero}`, style: `--place:${i / pages.length}` },
      String(p.numero),
    ),
  ),
);
let attente = 0;
function mesurer() {
  attente = 0;
  if (!vue?.page) return;
  const parcours = racine.scrollHeight - innerHeight;
  const x = parcours > 0 ? Math.min(1, scrollY / parcours) : 1;
  tige.style.setProperty("--lu", (vue.page.rang + x) / pages.length);
}
addEventListener("scroll", () => (attente ||= requestAnimationFrame(mesurer)), { passive: true });
addEventListener("resize", () => (attente ||= requestAnimationFrame(mesurer)), { passive: true });

// La case qui traverse le milieu de l'écran devient le signet
const lecteur = new IntersectionObserver(
  (l) => {
    for (const e of l)
      if (e.isIntersecting) {
        signet.poser(e.target.id);
        versHistoire.href = `#/${e.target.id}`;
      }
  },
  { rootMargin: "-35% 0px -60% 0px" },
);

// ——— Vues ———
let vue = null;
let numero = 0;
let parLien = false;
const positions = new Map();
let adresse = "";

async function afficher(nom, dresser, sens = 0) {
  if (vue?.nom === nom) return true;
  const n = ++numero;
  const suivante = await dresser();
  if (n !== numero) return false;
  const poser = () => {
    lecteur.disconnect();
    vue?.detruire();
    contenu.replaceChildren(suivante.element);
    racine.dataset.vue = nom.split(":")[0];
    vue = Object.assign(suivante, { nom });
    tige.classList.remove("prise");
    for (const a of tige.children) a.toggleAttribute("aria-current", a.hash === `#/${suivante.page?.id}`);
    scrollTo(0, 0);
    mesurer();
  };
  if (vue && document.startViewTransition && !mouvementReduit.matches) {
    // La tige balaie l'écran et tourne la page
    racine.dataset.sens = sens;
    tige.classList.toggle("prise", sens > 0);
    const passage = document.startViewTransition(poser);
    // Deux pages tournées coup sur coup : la première transition s'interrompt, sans gravité
    passage.ready.catch(() => {});
    await passage.updateCallbackDone;
    if (vue !== suivante) return false;
  } else poser();
  vue.allumer();
  suivante.cases?.forEach((figure) => lecteur.observe(figure));
  return true;
}

const ouvrirPage = (id) =>
  afficher(
    `page:${id}`,
    async () => {
      const page = await lirePage(id);
      const planche = dresserPlanche(page, projecteur);
      // Prépare la page suivante pendant la lecture de celle-ci
      const suivante = pages[page.rang + 1];
      if (suivante) lirePage(suivante.id).then((s) => s.plans.forEach((p, i) => preparerPlan(p, () => 1e5 + i)));
      return { ...planche, page };
    },
    vue?.page ? rangPage(id) - vue.page.rang : 0,
  );
const ouvrirAssets = () => afficher("assets", () => dresserBibliotheque(projecteur));
const ouvrirCouverture = () =>
  afficher("couverture", async () => {
    const reprise = signet.lire();
    lirePage(reprise ? pageDe(reprise) : pages[0].id).then((p) =>
      p.plans.forEach((plan, i) => preparerPlan(plan, () => 1e5 + i)),
    );
    return dresserCouverture(projecteur, reprise);
  });

function viser(id, doux) {
  const figure = vue.cases?.get(id);
  if (!figure) return;
  figure.scrollIntoView({ block: "center", behavior: doux && !mouvementReduit.matches ? "smooth" : "instant" });
  figure.classList.remove("visee");
  void figure.offsetWidth; // relance l'animation du cadre
  figure.classList.add("visee");
}

async function router() {
  positions.set(adresse, scrollY);
  adresse = location.hash;
  const [a = "", b = ""] = adresse.replace(/^#\/?/, "").split("/");
  const retour = !parLien;
  parLien = false;
  const connue = (id) => rangPage(pageDe(id)) >= 0;

  if (a === "cinema" && connue(b)) {
    fiche.fermer();
    if (!vue) await ouvrirPage(pageDe(b));
    document.title = `Case ${b}, ${titre}`;
    return cinema.montrer(b);
  }
  if (a === "assets") {
    cinema.fermer();
    await ouvrirAssets();
    versAssets.setAttribute("aria-current", "page");
    versHistoire.removeAttribute("aria-current");
    if (b && fiche.montrer(b)) document.title = `${nomAsset(b)}, bibliothèque d’assets`;
    else {
      fiche.fermer();
      document.title = `Bibliothèque d’assets, ${titre}`;
      if (retour && positions.has(adresse)) scrollTo(0, positions.get(adresse));
    }
    return;
  }
  cinema.fermer();
  fiche.fermer();
  versAssets.removeAttribute("aria-current");
  versHistoire.toggleAttribute("aria-current", connue(a));
  if (connue(a)) {
    const deja = vue?.nom === `page:${pageDe(a)}`;
    if (!(await ouvrirPage(pageDe(a)))) return;
    document.title = `Page ${vue.page.numero}, ${titre}`;
    if (a.includes("-")) viser(a, deja);
    else if (retour && positions.has(adresse)) scrollTo(0, positions.get(adresse));
    else if (!deja) document.querySelector("#folio").focus({ preventScroll: true });
    return;
  }
  document.title = titre;
  await ouvrirCouverture();
}

addEventListener("click", (e) => (parLien = Boolean(e.target.closest?.("a[href^='#']"))), { capture: true });
addEventListener("hashchange", router);
history.scrollRestoration = "manual";

// Flèches : page suivante, page précédente
addEventListener("keydown", (e) => {
  if (!vue?.page || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]")) return;
  const sens = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  const page = sens && pages[vue.page.rang + sens];
  if (!page) return;
  parLien = true;
  location.hash = `#/${page.id}`;
});

const debut = signet.lire();
versHistoire.href = `#/${debut ?? pages[0].id}`;
document.querySelector("#titre").textContent = titre;
router();
