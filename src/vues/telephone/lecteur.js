/**
 * Lecture verticale : on fait défiler, l'image en cours et la suivante sont en direct, celle qu'on a quittée est rendue.
 * Une proposition (ecran, manhwa, rouleau, decor) dispose les images et le texte ; tout le reste est commun.
 */
import { studioOuRien } from '../../moteur/studio.js';
import { STYLES } from '../../styles/index.js';
import { suivreChargement } from '../../personnages/paquet.js';
import { chargerScene, STYLE } from '../../histoire/livre.js';
import { calme, h } from '../dom.js';
import { Chargeur } from './chargeur.js';
import { Vignette } from './vignette.js';
import ecran from './ecran.js';
import manhwa from './manhwa.js';
import rouleau from './rouleau.js';
import decor from './decor.js';

export const PROPOSITIONS = [ecran, manhwa, rouleau, decor];
/** Scène sur laquelle on compare les propositions. */
export const SCENE = 'ch01-s01';

const cadrages = import.meta.glob('../../histoire/telephone/ch*.js', { import: 'default' });
/** Cadrages verticaux d'une scène, plan par plan. */
export const cadragesDe = (scene) => cadrages[`../../histoire/telephone/${scene}.js`]();
// Fabriquées par « npm run affiches », hors de Git : certaines montrent le texte du livre.
const affiches = import.meta.glob('../../../affiches/**/*.{webp,jpg}', { query: '?url', import: 'default', eager: true });
export const affiche = (nom) => affiches[`../../../affiches/${nom}.webp`] ?? affiches[`../../../affiches/${nom}.jpg`] ?? null;

const doux = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);

/** Ouvre la lecture. etat garde la proposition et l'image en cours ; au retour, une fonction qui range tout. */
export async function ouvrir(zone, { etat, numero, encore, fermer, changer }) {
  const st = studioOuRien();
  const [scene, donnees] = await Promise.all([chargerScene(SCENE), cadragesDe(SCENE)]);
  if (!encore()) return null;

  const ruban = h('div.tel-ruban', { tabindex: '0', 'aria-label': 'Fais défiler pour lire la suite' });
  const fil = h(
    'div.tel-fil',
    { 'aria-hidden': 'true' },
    scene.plans.map(() => h('i')),
  );
  const ambiance = h('div.tel-ambiance', { 'aria-hidden': 'true' });
  const attente = h('p.tel-attente', { role: 'status' });
  const bouger = h('button', { type: 'button', onclick: () => document.getElementById('pause').click() });
  const onglets = PROPOSITIONS.map((p, i) => h('button', { type: 'button', 'aria-label': `Proposition ${i + 1}, ${p.nom}`, onclick: () => monter(i, courante) }, String(i + 1)));
  const barre = h(
    'div.tel-barre',
    {},
    attente,
    h('button', { type: 'button', onclick: () => fermer() }, 'Fermer'),
    h('div.tel-choix', { role: 'group', 'aria-label': 'Façon de lire' }, onglets),
    bouger,
  );
  const dialogue = h('dialog.tel', { 'aria-label': 'Lecture au format téléphone' }, ambiance, ruban, fil, barre);
  zone.append(dialogue);

  let P = null;
  let composition = null;
  let chargeur = null;
  let vignettes = [];
  let places = [];
  let courante = 0;
  let sens = 1;
  let vues = '';
  let prevu = 0;
  let glisse = 0;
  let depart = performance.now();

  // ---------------------------------------------------------------- une proposition
  function monter(numeroVoulu, rang) {
    demonter();
    P = PROPOSITIONS[numeroVoulu];
    etat.numero = numeroVoulu;
    changer(numeroVoulu);
    dialogue.dataset.mode = P.id;
    onglets.forEach((b, i) => b.setAttribute('aria-pressed', String(i === numeroVoulu)));
    vignettes = scene.plans.map(
      (plan) => new Vignette({ st, style: STYLES[STYLE], scene: SCENE, plan, vue: P.vue(donnees[plan.id], plan), affiche: affiche(`${P.id}/${SCENE}-${plan.id}`) }),
    );
    composition = P.composer({ ruban, vignettes, donnees });
    ruban.append(fin(numeroVoulu));
    [...fil.children].forEach((i) => (i.dataset.etat = 'fixe'));
    chargeur = new Chargeur(vignettes, {
      au(v, e) {
        fil.children[vignettes.indexOf(v)].dataset.etat = e;
        composition?.changer?.(v);
        prevoir();
      },
    });
    courante = -1;
    vues = '';
    depart = performance.now();
    mesurer();
    ruban.scrollTop = places[rang]?.haut ?? 0;
    suivre();
  }

  function demonter() {
    cancelAnimationFrame(prevu);
    cancelAnimationFrame(glisse);
    prevu = glisse = 0;
    chargeur?.liberer();
    composition?.liberer();
    composition = chargeur = null;
    ruban.style.scrollSnapType = '';
    ruban.replaceChildren();
  }

  /** Après la dernière image : passer à une autre proposition, depuis le début. */
  const fin = (n) =>
    h(
      'section.tel-fin',
      {},
      h('p', {}, `Fin de l’essai ${n + 1}, ${PROPOSITIONS[n].nom.toLowerCase()}.`),
      PROPOSITIONS.map((p, i) => (i === n ? null : h('button', { type: 'button', onclick: () => monter(i, 0) }, `Essayer le ${i + 1} : ${p.nom}`))),
      h('button', { type: 'button', onclick: () => fermer() }, 'Revenir aux propositions'),
    );

  // ---------------------------------------------------------------- suivre le défilement
  function mesurer() {
    places = composition.reperes.map((e) => ({ haut: e.offsetTop, h: e.offsetHeight }));
    composition.mesurer?.(places);
  }

  const prevoir = () => (prevu ||= requestAnimationFrame(suivre));

  function suivre() {
    prevu = 0;
    if (!composition) return;
    const y = ruban.scrollTop;
    const H = ruban.clientHeight;
    const part = places.map((q) => Math.min(q.haut + q.h, y + H) - Math.max(q.haut, y));
    // L'image en cours : celle qui occupe le milieu de l'écran, un peu plus haut que son centre.
    const ligne = y + H * 0.45;
    let i = places.findIndex((q) => q.haut + q.h > ligne);
    if (i < 0) i = places.length - 1;
    if (i !== courante) {
      if (courante >= 0) sens = i > courante ? 1 : -1;
      courante = i;
      etat.rang = i;
      [...fil.children].forEach((e, k) => e.toggleAttribute('data-ici', k === i));
      eclairer();
    }
    vignettes.forEach((v, k) => (v.vivante = part[k] > 0.35 * Math.min(H, places[k].h) || (v.vivante && part[k] > 0)));
    composition.maj?.({ y, H, places });
    const enVue = part.flatMap((p, k) => (p > 1 && k !== i ? [k] : []));
    // La suivante est celle vers où l'on va ; revenu à la première, c'est la deuxième.
    const suite = i + sens < 0 ? 1 : i + sens;
    const ordre = [i, ...enVue, ...(places[suite] && !enVue.includes(suite) ? [suite] : [])];
    if (vues !== ordre.join()) {
      vues = ordre.join();
      chargeur.viser(ordre);
    }
  }

  /** Sur un grand écran, les côtés prennent la couleur de l'image en cours. */
  function eclairer() {
    const url = vignettes[courante].affiche;
    if (!url || !P.parPages || innerWidth < 700) return;
    const image = h('img', { alt: '', src: url });
    ambiance.append(image);
    image.decode().then(
      () => (image.dataset.la = ''),
      () => {},
    );
    while (ambiance.children.length > 2) ambiance.firstChild.remove();
  }

  // ---------------------------------------------------------------- gestes
  function aller(n) {
    const i = Math.max(0, Math.min(ruban.querySelectorAll('.tel-fin').length + places.length - 1, courante + n));
    const but = places[i]?.haut ?? ruban.scrollHeight;
    if (calme()) return (ruban.scrollTop = but);
    // Le navigateur ramène de lui-même un défilement à l'image la plus proche : on le lui interdit le temps du passage.
    cancelAnimationFrame(glisse);
    ruban.style.scrollSnapType = 'none';
    const [de, t0, duree] = [ruban.scrollTop, performance.now(), P.passage ?? 620];
    const pas = (t) => {
      const u = Math.min(1, (t - t0) / duree);
      ruban.scrollTop = de + (but - de) * doux(u);
      if (u < 1) glisse = requestAnimationFrame(pas);
      else {
        glisse = 0;
        ruban.style.scrollSnapType = '';
      }
    };
    glisse = requestAnimationFrame(pas);
  }

  let barreA = 0;
  ruban.addEventListener(
    'scroll',
    () => {
      chargeur?.bouger();
      // La barre s'efface quand on lit, et revient quand on remonte.
      const y = ruban.scrollTop;
      if (y > barreA + 30) dialogue.dataset.lecture = '';
      else if (y < barreA - 90) delete dialogue.dataset.lecture;
      if (y > barreA || y < barreA - 90) barreA = y;
      prevoir();
    },
    { passive: true },
  );
  ruban.addEventListener('click', (e) => {
    if (!e.target.closest('button') && !String(getSelection())) dialogue.toggleAttribute('data-lecture');
  });

  // Une molette avance d'une image, pas d'un cran ; l'élan d'un pavé tactile ne compte qu'une fois.
  let calmeA = 0;
  ruban.addEventListener(
    'wheel',
    (e) => {
      if (!P.parPages || e.ctrlKey) return;
      e.preventDefault();
      const libre = e.timeStamp > calmeA && !glisse;
      calmeA = e.timeStamp + 160;
      if (libre && Math.abs(e.deltaY) > 3) aller(Math.sign(e.deltaY));
    },
    { passive: false },
  );
  ruban.addEventListener('keydown', (e) => {
    const n = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[e.key];
    if (!n || (!P.parPages && !e.key.startsWith('ArrowL') && !e.key.startsWith('ArrowR'))) return;
    e.preventDefault();
    if (!glisse) aller(n);
  });
  // La souris penche la caméra ; au doigt, c'est le défilement.
  ruban.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || calme()) return;
    const v = vignettes[courante];
    const r = v?.boite.getBoundingClientRect();
    if (!r?.width) return;
    v.vise.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    if (P.parPages) v.vise.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  });
  dialogue.addEventListener('cancel', (e) => {
    e.preventDefault();
    fermer();
  });

  /** L'écran tourne ou change de taille : on reste au même endroit de la même image. */
  const mesureur = new ResizeObserver(() => {
    if (!composition || !places.length) return;
    const q = places[Math.max(0, courante)];
    const ou = (ruban.scrollTop - q.haut) / Math.max(1, q.h);
    mesurer();
    const r = places[Math.max(0, courante)];
    if (Math.abs(r.h - q.h) > 1) ruban.scrollTop = r.haut + ou * r.h;
    prevoir();
  });
  mesureur.observe(ruban);
  // La police du livre change la longueur des lignes : on remesure quand elle est là.
  document.fonts?.ready.then(() => {
    if (!composition) return;
    mesurer();
    prevoir();
  });

  const direPause = () => (bouger.textContent = st?.pause ? 'Animer' : 'Pause');
  bouger.hidden = !st;
  document.getElementById('pause').addEventListener('click', direPause);
  direPause();

  // Les morphologies pèsent une vingtaine de Mo la première fois : l'affiche attend, on dit pourquoi elle ne bouge pas encore.
  let recus = 0;
  const cesser = suivreChargement((n) => (recus = n));
  const horloge = setInterval(() => {
    const v = vignettes[courante];
    const lente = st && v && !v.plateau && !v.panne && performance.now() - depart > 900;
    attente.textContent = lente ? (recus ? `L’image va s’animer : ${Math.round(recus / 1e6)} Mo reçus` : 'L’image va s’animer…') : '';
    if (v?.plateau) depart = performance.now();
  }, 300);

  dialogue.showModal();
  // Le clavier fait défiler tout de suite. autofocus serait refusé dans le cadre d'un autre site.
  ruban.focus({ preventScroll: true });
  monter(numero, etat.rang ?? 0);

  return () => {
    clearInterval(horloge);
    cesser();
    mesureur.disconnect();
    document.getElementById('pause').removeEventListener('click', direPause);
    demonter();
    dialogue.close();
    dialogue.remove();
  };
}
