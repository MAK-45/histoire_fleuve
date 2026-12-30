/** Lecture au téléphone, un plan entier par geste. */
import { studioOuRien } from '../../moteur/studio.js';
import { STYLES } from '../../styles/index.js';
import { suivreChargement } from '../../personnages/paquet.js';
import { CHAPITRES, chargerScene, STYLE, ouvrirScene } from '../../histoire/livre.js';
import { prisesDe } from '../../histoire/telephone/tournage.js';
import { h } from '../dom.js';
import { affiche } from './affiches.js';
import { Chargeur } from './chargeur.js';
import { tisser } from './rouleau.js';
import { Vignette } from './vignette.js';
import { feuilleter } from './gestes.js';
import { peindre, preparerPage } from './page.js';

export async function ouvrir(zone, { ou, encore, au, fermer }) {
  const st = studioOuRien();
  const numero = CHAPITRES.findIndex((c) => c.scenes.includes(ou[0]));
  const { titre, scenes } = CHAPITRES[numero];
  const pages = await Promise.all(
    scenes.map(async (id) => {
      const scene = await chargerScene(id);
      return { id, scene, prises: await prisesDe(id, scene.plans) };
    }),
  );
  if (!encore()) return null;

  // Dans le clone public les descriptions accompagnent les images en l'absence du livre.
  const description = !pages.some(({ scene }) => scene.plans.some((p) => p.texte));
  const vignettes = pages.flatMap(({ id, scene, prises }) =>
    scene.plans.map((plan) => new Vignette({ st, style: STYLES[STYLE], scene: id, plan, prise: prises[plan.id], affiche: () => affiche(id, plan.id) })),
  );
  const suivant = CHAPITRES[numero + 1];
  const precedent = CHAPITRES[numero - 1]?.scenes.at(-1);
  const fin = h(
    'section.tel-fin',
    {},
    h('p', {}, suivant ? `Fin du ${titre.toLowerCase()}.` : 'La suite arrive avec les prochaines pages.'),
    suivant ? h('button', { type: 'button', onclick: () => changer(1) }, suivant.titre) : null,
    h('button', { type: 'button', onclick: fermer }, 'Revenir à la liste des scènes'),
  );
  const ruban = h('div.tel-ruban', { tabindex: '0', 'aria-label': 'Balaye vers le haut pour avancer, vers le bas pour revenir.' });
  const fil = h('div.tel-fil', { 'aria-hidden': 'true' });
  const attente = h('div.tel-attente', { role: 'status' });
  const chapitre = h('small');
  const nom = h('strong');
  const sommaire = h(
    'select',
    { 'aria-label': 'Aller à une scène', onchange: () => montrer(vignettes.findIndex((v) => v.scene === sommaire.value)) },
    pages.map(({ id, scene }, i) => h('option', { value: id }, `${i + 1}. ${scene.titre}`)),
  );
  const pause = document.getElementById('pause');
  const bouger = h('button.tel-pause', { type: 'button', hidden: !st, onclick: () => pause.click() });
  const barre = h(
    'div.tel-barre',
    {},
    fil,
    h('button.tel-fermer', { type: 'button', 'aria-label': 'Fermer', onclick: fermer }, '×'),
    h('div.tel-choix', {}, chapitre, nom, sommaire),
    bouger,
  );
  const rang = h('span.tel-rang', { 'aria-live': 'polite', 'aria-atomic': 'true' });
  const retour = h('button', { type: 'button', onclick: () => changer(-1) }, '↓ Retour');
  const suite = h('button', { type: 'button', onclick: () => changer(1) }, 'Suite ↑');
  const pied = h('div.tel-pied', {}, retour, rang, suite);
  const dialogue = h('dialog.tel', { 'aria-label': 'Lecture au téléphone', style: { '--trame': `url(${tisser().toDataURL()})` } }, barre, ruban, pied);
  zone.append(dialogue);

  let courante = -1,
    page,
    sens = 1,
    colonne = 0,
    colonnes = 1,
    annuler,
    peinte = false;
  let recus = 0;
  const cesser = suivreChargement((n) => (recus = n));
  const chargeur = new Chargeur(vignettes, {
    au: (v) => {
      if (v === vignettes[courante]) actualiser();
    },
  });

  function actualiser() {
    const v = vignettes[courante];
    if (!v || !page) return;
    const prete = v.plateau || v.fixe.naturalWidth;
    if (prete && !peinte) {
      peinte = true;
      annuler = peindre(page.cadre, page.pinceau, sens);
      page.cadre.dataset.prete = '';
    }
    attente.textContent = prete ? '' : v.panne ? (description ? '' : v.plan.alt) : recus ? `Préparation de l’image · ${Math.round(recus / 1e6)} Mo` : 'Préparation de l’image…';
  }
  const horloge = setInterval(() => {
    if (!peinte) actualiser();
  }, 400);

  // Quand une légende est très longue, la répartir en colonnes d'un écran.
  // Le même geste les parcourt avant de passer au plan suivant.
  function mesurer() {
    if (!page) return;
    const e = page.encre;
    colonnes = e.clientWidth ? Math.max(1, Math.round(e.scrollWidth / e.clientWidth)) : 1;
    colonne = Math.min(colonnes - 1, colonne);
    e.scrollLeft = colonne * e.clientWidth;
    const v = vignettes[courante];
    const plans = pages[sommaire.selectedIndex].scene.plans;
    const n = plans.indexOf(v.plan) + 1;
    rang.textContent = `${n} / ${plans.length}` + (colonnes > 1 ? ` · Texte ${colonne + 1}/${colonnes}` : '');
    retour.disabled = !precedent && courante === 0 && colonne === 0;
  }
  const mesureur = new ResizeObserver(mesurer);
  document.fonts.addEventListener('loadingdone', mesurer);

  function montrer(i, retourEnArriere = false) {
    annuler?.();
    mesureur.disconnect();
    const avant = vignettes[courante];
    if (avant) {
      avant.vivante = false;
      avant.fixe.onload = null;
    }
    sens = i < courante ? -1 : 1;
    courante = i;
    const v = vignettes[i];
    page = null;
    attente.textContent = '';
    if (!v) {
      chargeur.viser([]);
      ruban.replaceChildren(fin);
      rang.textContent = 'Fin';
      suite.hidden = true;
      retour.disabled = false;
      return;
    }
    suite.hidden = false;
    v.vivante = true;
    sommaire.value = v.scene;
    const { scene } = pages[sommaire.selectedIndex];
    nom.textContent = scene.titre;
    chapitre.textContent = `${titre} · Scène ${sommaire.selectedIndex + 1}`;
    const n = scene.plans.indexOf(v.plan);
    fil.replaceChildren(...scene.plans.map((_, k) => h('i', { 'data-lu': k <= n })));
    au(v.scene, v.plan.id);
    page = preparerPage(v, description);
    peinte = false;
    page.cadre.append(attente);
    ruban.replaceChildren(page.bloc);
    colonne = retourEnArriere ? Infinity : 0;
    mesurer();
    mesureur.observe(ruban);
    if (page.encre.isConnected) mesureur.observe(page.encre);
    v.fixe.onload = actualiser;
    // Le plan préchargé, hors du document, reçoit ici sa taille définitive.
    if (v.vue) st.montrer(v.vue);
    chargeur.bouger();
    vignettes.forEach((autre, k) => {
      if (Math.abs(i - k) > 2) autre.oublier();
    });
    chargeur.viser([i, i + sens].filter((k) => vignettes[k]));
    actualiser();
  }

  async function changer(pas) {
    if (page && colonne + pas >= 0 && colonne + pas < colonnes) {
      colonne += pas;
      mesurer();
      return;
    }
    const i = courante + pas;
    if (i < 0) {
      if (precedent) {
        const scene = await ouvrirScene(precedent);
        if (encore() && courante === 0) location.hash = `telephone/${precedent}/${scene.plans.at(-1).id}`;
      }
    } else if (i > vignettes.length) {
      if (suivant) location.hash = `telephone/${suivant.scenes[0]}`;
    } else montrer(i, pas < 0);
  }

  feuilleter(ruban, changer);
  dialogue.addEventListener('cancel', (e) => {
    e.preventDefault();
    fermer();
  });
  const direPause = () => {
    bouger.setAttribute('aria-label', st?.pause ? 'Animer' : 'Pause');
    bouger.dataset.pause = String(!!st?.pause);
  };
  pause.addEventListener('click', direPause);
  direPause();
  dialogue.showModal();
  ruban.focus({ preventScroll: true });
  const debut = vignettes.findIndex((v) => v.scene === ou[0] && v.plan.id === ou[1]);
  montrer(debut < 0 ? vignettes.findIndex((v) => v.scene === ou[0]) : debut);

  return () => {
    annuler?.();
    clearInterval(horloge);
    document.fonts.removeEventListener('loadingdone', mesurer);
    cesser();
    mesureur.disconnect();
    pause.removeEventListener('click', direPause);
    if (vignettes[courante]) vignettes[courante].fixe.onload = null;
    chargeur.liberer();
    dialogue.close();
    dialogue.remove();
  };
}
