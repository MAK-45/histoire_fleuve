/** Comparateur : le même objet, remodelé dans chaque style. Les six vues tournent ensemble. */
import { studio } from '../moteur/studio.js';
import { creerPresentoir } from '../moteur/presentoir.js';
import { compterTriangles, liberer } from '../moteur/geo.js';
import { compterPieces } from '../moteur/etabli.js';
import { STYLES } from '../styles/index.js';
import { ASSETS, construireAsset } from '../assets/registre.js';
import { clarte } from '../moteur/couleurs.js';
import { calme, choix, copier, h, memoire, orbite } from './dom.js';

const OBJETS = ['chaise', 'table', 'lit', 'canoe', 'pagaie', 'tasse'];

export function monter(zone, { etat }) {
  const st = studio();
  const s = (etat.styles ??= { objet: 'chaise', style: memoire.lire('style') || 'peinture', fil: false });
  const vue = { az: 0.6, el: 0.3, zoom: 1 };
  const cases = new Map();
  let depart = null;

  const grille = h('div.styles-grille');
  const fiche = h('section.styles-fiche', { 'aria-live': 'polite' });
  const objets = choix({ nom: 'objet', legende: 'Objet à comparer', options: OBJETS.map((o) => [o, ASSETS.get(o).nom]), valeur: s.objet, au: changerObjet });

  for (const style of Object.values(STYLES)) {
    const toile = h('canvas');
    const b = h(
      'button.style-case',
      {
        type: 'button',
        style: { '--sur': clarte([style.fond].flat().at(-1)) > 0.3 ? '#16201f' : '#ffffff' },
        'aria-pressed': 'false',
        'aria-label': `${style.nom} : ${style.accroche}`,
        onclick: () => !main.aBouge() && choisir(style.id),
      },
      toile,
      h('span', {}, h('strong', {}, style.nom), h('em', {}, style.accroche)),
    );
    grille.append(b);
    cases.set(style.id, { style, bouton: b, toile, vue: null });
  }
  const main = orbite(grille, vue, { au: salir, zoom: false });

  zone.append(h('div.bandeau', {}, h('h1', {}, 'Le même objet, modélisé six fois'), objets), h('div.styles', {}, grille, fiche));

  function salir() {
    depart = null;
    for (const c of cases.values()) if (c.vue) c.vue.sale = true;
  }

  function changerObjet(id) {
    s.objet = id;
    const a = ASSETS.get(id);
    Object.assign(vue, { az: a.vue?.az ?? 0.6, el: a.vue?.el ?? 0.3 });
    depart = null;
    for (const c of cases.values()) {
      vider(c);
      const objet = construireAsset(id, c.style);
      const p = creerPresentoir(c.style, objet, { studio: st, marge: 1.12, legende: 0.2 });
      c.objet = objet;
      c.presentoir = p;
      c.infos = { triangles: compterTriangles(objet), pieces: compterPieces(objet) };
      c.vue = st.ajouter({
        toile: c.toile,
        scene: p.scene,
        camera: p.camera,
        style: c.style,
        maj: (t, dt) => {
          objet.userData.animer?.(t, dt);
          // Va-et-vient lent : on voit le volume sans jamais tourner le dos à l'objet.
          depart ??= t;
          const az = calme() || main.tient() ? 0 : Math.sin((t - depart) * 0.45) * 0.5;
          p.cadrer(vue.az + az, vue.el, 1, c.toile.clientWidth / Math.max(1, c.toile.clientHeight));
        },
      });
    }
    maillage(s.fil);
    choisir(s.style);
  }

  function maillage(oui) {
    s.fil = oui;
    for (const c of cases.values()) {
      c.objet?.traverse((o) => {
        for (const m of [o.material].flat()) if (m && 'wireframe' in m) m.wireframe = oui;
      });
      if (c.vue) c.vue.sale = true;
    }
  }

  function choisir(id) {
    s.style = id;
    for (const [k, c] of cases) c.bouton.setAttribute('aria-pressed', String(k === id));
    const { style, infos } = cases.get(id);
    const retenu = memoire.lire('style') === id;
    const phrase = `Je valide le style ${style.nom}.`;
    const valider = h('button.principal', { type: 'button', id: 'valider-style' }, retenu ? 'Style retenu' : `Retenir ${style.nom}`);
    const note = h('p.note', {}, retenu ? 'Écris-le-moi dans la conversation : c’est le signal pour commencer l’histoire.' : '');
    valider.addEventListener('click', () => {
      memoire.ecrire('style', id);
      choisir(id);
    });
    fiche.replaceChildren(
      h('h2', {}, style.nom),
      h('p', {}, style.modelage),
      h('h3', {}, 'Ce qu’il apporte'),
      h(
        'ul',
        {},
        style.atouts.map((x) => h('li', {}, x)),
      ),
      h('h3', {}, 'Ce qu’il coûte'),
      h(
        'ul',
        {},
        style.limites.map((x) => h('li', {}, x)),
      ),
      h('p.mesure', {}, `${ASSETS.get(s.objet).nom} : ${infos.pieces} pièces, ${infos.triangles.toLocaleString('fr-FR')} triangles.`),
      h(
        'div.actions',
        {},
        valider,
        retenu ? h('button', { type: 'button', onclick: (e) => copier(phrase, e.currentTarget) }, 'Copier la phrase') : null,
        h('label.coche', {}, h('input', { type: 'checkbox', id: 'fil', checked: s.fil, onchange: (e) => maillage(e.target.checked) }), 'Voir le maillage'),
      ),
      note,
    );
  }

  function vider(c) {
    st.retirer(c.vue);
    if (c.objet) liberer(c.objet);
    c.vue = c.objet = null;
  }

  changerObjet(s.objet);
  return () => {
    maillage(false);
    for (const c of cases.values()) vider(c);
  };
}
