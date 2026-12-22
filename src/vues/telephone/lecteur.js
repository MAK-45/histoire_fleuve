/**
 * Lecture au téléphone : tout un chapitre sur un rouleau peint, que l'on fait défiler.
 * L'image en cours et la suivante sont en direct, celle qu'on a quittée est rendue.
 */
import { studioOuRien } from '../../moteur/studio.js';
import { STYLES } from '../../styles/index.js';
import { suivreChargement } from '../../personnages/paquet.js';
import { CHAPITRES, chargerScene, STYLE } from '../../histoire/livre.js';
import { prisesDe } from '../../histoire/telephone/tournage.js';
import { calme, h } from '../dom.js';
import { affiche } from './affiches.js';
import { Chargeur } from './chargeur.js';
import { Rouleau } from './rouleau.js';
import { Vignette } from './vignette.js';

const chapitreDe = (scene) => CHAPITRES.findIndex((c) => c.scenes.includes(scene));

/**
 * ou : [scene, plan] où ouvrir le rouleau ; au(scene, plan) : prévient à chaque nouvelle image ; fermer() : ce que fait « Fermer ».
 * Renvoie une fonction qui range tout.
 */
export async function ouvrir(zone, { ou, encore, au, fermer }) {
  const st = studioOuRien();
  const numero = chapitreDe(ou[0]);
  const { titre, scenes } = CHAPITRES[numero];
  const pages = await Promise.all(
    scenes.map(async (id) => {
      const scene = await chargerScene(id);
      return { id, scene, prises: await prisesDe(id, scene.plans) };
    }),
  );
  if (!encore()) return null;

  const vignettes = pages.flatMap(({ id, scene, prises }) =>
    scene.plans.map((plan) => new Vignette({ st, style: STYLES[STYLE], scene: id, plan, prise: prises[plan.id], affiche: () => affiche(id, plan.id) })),
  );
  const rouleau = new Rouleau(vignettes);
  const { bande } = rouleau;
  // Un peu de toile nue sépare deux scènes ; le titre du chapitre s'écrit en haut du rouleau.
  vignettes.forEach((v, i) => (rouleau.blocs[i].bloc.dataset.ouvre = String(v.scene !== vignettes[i - 1]?.scene)));
  if (titre) bande.prepend(h('h2.tel-titre', {}, titre));

  const suivant = CHAPITRES[numero + 1];
  const fin = h(
    'section.tel-fin',
    {},
    h('p', {}, suivant ? `Fin du ${titre.toLowerCase()}.` : 'La suite arrive avec les prochaines pages.'),
    suivant ? h('button', { type: 'button', onclick: () => (location.hash = `telephone/${suivant.scenes[0]}`) }, suivant.titre) : null,
    h('button', { type: 'button', onclick: () => fermer() }, 'Revenir à la liste des scènes'),
  );
  const ruban = h('div.tel-ruban', { tabindex: '0', 'aria-label': 'Fais défiler pour lire la suite' }, bande, fin);
  rouleau.vetir(ruban);

  const fil = h('div.tel-fil', { 'aria-hidden': 'true' }, h('i'));
  const attente = h('p.tel-attente', { role: 'status' });
  const sommaire = h(
    'select',
    { 'aria-label': 'Aller à une scène', onchange: () => sauter(vignettes.findIndex((v) => v.scene === sommaire.value)) },
    pages.map(({ id, scene }, i) => h('option', { value: id }, `${i + 1}. ${scene.titre}`)),
  );
  const bouger = h('button', { type: 'button', hidden: !st, onclick: () => document.getElementById('pause').click() });
  const barre = h('div.tel-barre', {}, attente, h('button', { type: 'button', onclick: () => fermer() }, 'Fermer'), sommaire, bouger);
  const dialogue = h('dialog.tel', { 'aria-label': `Lecture au téléphone, ${titre}` }, ruban, fil, barre);
  zone.append(dialogue);

  const chargeur = new Chargeur(vignettes);
  let courante = -1;
  let sens = 1;
  let vues = '';
  let prevu = 0;
  let depart = performance.now();

  // ---------------------------------------------------------------- suivre le défilement
  const prevoir = () => (prevu ||= requestAnimationFrame(suivre));

  function suivre() {
    prevu = 0;
    const { places } = rouleau;
    const y = ruban.scrollTop;
    const H = ruban.clientHeight;
    // L'image en cours : celle qui occupe le milieu de l'écran, un peu plus haut que son centre.
    const ligne = y + H * 0.45;
    let i = places.findIndex((q) => q.haut + q.h > ligne);
    if (i < 0) i = places.length - 1;
    if (i !== courante) {
      if (courante >= 0) sens = i > courante ? 1 : -1;
      courante = i;
      const { scene, plan } = vignettes[i];
      sommaire.value = scene;
      au(scene, plan.id);
    }
    const enVue = [];
    places.forEach((q, k) => {
      const v = vignettes[k];
      const part = Math.min(q.haut + q.h, y + H) - Math.max(q.haut, y);
      v.vivante = part > 0.35 * Math.min(H, q.h) || (v.vivante && part > 0);
      if (part > 1 && k !== i) enVue.push(k);
      // Les affiches arrivent deux écrans à l'avance, et repartent quand elles sont loin.
      if (part > -2 * H) v.annoncer();
      else if (part < -8 * H) v.oublier();
    });
    rouleau.maj(y, H);
    const { haut } = places[0];
    const bas = places.at(-1).haut + places.at(-1).h;
    fil.style.setProperty('--part', String(Math.min(1, Math.max(0, (y - haut) / Math.max(1, bas - haut - H)))));
    // La suivante est celle vers où l'on va ; revenu à la première, c'est la deuxième.
    const suite = i + sens < 0 ? 1 : i + sens;
    const ordre = [i, ...enVue, ...(places[suite] && !enVue.includes(suite) ? [suite] : [])];
    if (vues !== ordre.join()) {
      vues = ordre.join();
      chargeur.viser(ordre);
    }
  }

  // ---------------------------------------------------------------- gestes
  function sauter(i, doux = false) {
    const place = rouleau.places[i];
    // La première image laisse voir le titre du chapitre.
    ruban.scrollTo({ top: i === 0 ? 0 : (place?.haut ?? ruban.scrollHeight), behavior: doux && !calme() ? 'smooth' : 'instant' });
  }

  let barreA = 0;
  ruban.addEventListener(
    'scroll',
    () => {
      chargeur.bouger();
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
  // Au clavier, les flèches de côté passent d'une image à l'autre ; le reste défile comme partout.
  ruban.addEventListener('keydown', (e) => {
    const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!n) return;
    e.preventDefault();
    sauter(Math.max(0, courante + n), true);
  });
  // La souris penche la caméra ; au doigt, c'est le défilement.
  ruban.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || calme()) return;
    const v = vignettes[courante];
    const r = v?.boite.getBoundingClientRect();
    if (r?.width) v.vise.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
  });
  dialogue.addEventListener('cancel', (e) => {
    e.preventDefault();
    fermer();
  });

  /** L'écran tourne, change de taille, ou la police du livre arrive : on reste au même endroit de la même image. */
  function remesurer() {
    const q = rouleau.places[Math.max(0, courante)];
    const part = q ? (ruban.scrollTop - q.haut) / Math.max(1, q.h) : 0;
    rouleau.mesurer();
    const r = rouleau.places[Math.max(0, courante)];
    if (q && (Math.abs(r.h - q.h) > 1 || Math.abs(r.haut - q.haut) > 1) && ruban.scrollTop > 0) ruban.scrollTop = r.haut + part * r.h;
    prevoir();
  }

  const direPause = () => (bouger.textContent = st?.pause ? 'Animer' : 'Pause');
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
  rouleau.mesurer();
  sauter(
    Math.max(
      0,
      vignettes.findIndex((v) => v.scene === ou[0] && (!ou[1] || v.plan.id === ou[1])),
    ),
  );
  suivre();
  const mesureur = new ResizeObserver(remesurer);
  mesureur.observe(bande);

  return () => {
    clearInterval(horloge);
    cancelAnimationFrame(prevu);
    prevu = -1;
    cesser();
    mesureur.disconnect();
    document.getElementById('pause').removeEventListener('click', direPause);
    chargeur.liberer();
    dialogue.close();
    dialogue.remove();
  };
}
