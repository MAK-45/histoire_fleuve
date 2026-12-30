import { studio } from './moteur/studio.js';
import { calme, h, memoire } from './vues/dom.js';

const VUES = {
  histoire: () => import('./vues/histoire.js'),
  telephone: () => import('./vues/telephone.js'),
  personnages: () => import('./vues/personnages.js'),
  assets: () => import('./vues/assets.js'),
  styles: () => import('./vues/styles.js'),
};

const zone = document.getElementById('vue');
const boutonPause = document.getElementById('pause');
const rubriques = document.querySelector('.tete nav');
/** État partagé entre les vues ; survit au remplacement de la page par une nouvelle version. */
const etat = {};
let demonter = null;
let tour = 0;

let enPause = false;
function mettreEnPause(oui) {
  enPause = oui;
  boutonPause.setAttribute('aria-pressed', String(oui));
  boutonPause.textContent = oui ? 'Animer' : 'Pause';
  try {
    studio().pause = oui;
  } catch {
    /* L'appareil refuse la 3D : rien ne bouge, l'histoire se lit en texte. */
  }
}
boutonPause.addEventListener('click', () => mettreEnPause(!enPause));

async function aller() {
  const [nom, ...suite] = decodeURIComponent(location.hash.slice(1)).split('/');
  // Sur un téléphone, la page s'ouvre sur la lecture image par image ; ailleurs, sur les planches.
  const vue = VUES[nom] ? nom : innerWidth < 700 ? 'telephone' : 'histoire';
  const moi = ++tour;
  for (const a of rubriques.children) {
    const ici = a.hash === `#${vue}`;
    a.toggleAttribute('aria-current', ici);
    // Sur un téléphone, la barre dépasse : la rubrique ouverte y reste en vue.
    if (ici) rubriques.scrollLeft = a.offsetLeft - rubriques.offsetLeft - (rubriques.clientWidth - a.offsetWidth) / 2;
  }
  try {
    const { monter } = await VUES[vue]();
    if (moi !== tour) return;
    demonter?.();
    demonter = null;
    zone.replaceChildren();
    zone.dataset.vue = vue;
    etat.vue = vue;
    const fin = await monter(zone, { etat, suite: suite.join('/'), encore: () => moi === tour });
    if (moi === tour) demonter = fin;
    else fin?.();
  } catch (e) {
    console.error(e);
    if (moi === tour) zone.replaceChildren(h('p.attente', {}, `Cette rubrique n’a pas pu s’ouvrir : ${e.message}`));
  }
}

function demarrer(donnees) {
  Object.assign(etat, donnees);
  if (calme() || memoire.lire('pause')) mettreEnPause(true);
  addEventListener('hashchange', aller);
  aller();
}

const chaud = window.claude?.hot;
chaud?.snapshot?.(() => structuredClone(etat));
if (chaud?.ready) chaud.ready(demarrer);
else demarrer(chaud?.data ?? {});
