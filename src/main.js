import { studio } from './moteur/studio.js';
import { calme, h, memoire } from './vues/dom.js';

const VUES = {
  histoire: () => import('./vues/histoire.js'),
  personnages: () => import('./vues/personnages.js'),
  assets: () => import('./vues/assets.js'),
  styles: () => import('./vues/styles.js'),
};

const zone = document.getElementById('vue');
const boutonPause = document.getElementById('pause');
/** État partagé entre les vues ; survit au remplacement de la page par une nouvelle version. */
const etat = {};
let demonter = null;
let tour = 0;

function mettreEnPause(oui) {
  studio().pause = oui;
  boutonPause.setAttribute('aria-pressed', String(oui));
  boutonPause.textContent = oui ? 'Animer' : 'Pause';
}
boutonPause.addEventListener('click', () => mettreEnPause(!studio().pause));

async function aller() {
  const [nom, ...suite] = decodeURIComponent(location.hash.slice(1)).split('/');
  const vue = VUES[nom] ? nom : 'histoire';
  const moi = ++tour;
  for (const a of document.querySelectorAll('.tete nav a')) a.toggleAttribute('aria-current', a.hash === `#${vue}`);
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
