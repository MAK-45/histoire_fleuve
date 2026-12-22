/** Bibliothèque : tous les assets, retrouvés par mots-clés français ou anglais. */
import { studio } from '../moteur/studio.js';
import { creerPresentoir } from '../moteur/presentoir.js';
import { compterTriangles, liberer } from '../moteur/geo.js';
import { STYLES } from '../styles/index.js';
import { ASSETS, construireAsset } from '../assets/registre.js';
import { classer } from '../assets/recherche.js';
import { STYLE } from '../histoire/livre.js';
import { calme, choix, copier, h, memoire, orbite } from './dom.js';

const CATEGORIES = {
  mobilier: 'Mobilier',
  embarcation: 'Embarcations',
  cuisine: 'Cuisine',
  nature: 'Nature',
  vehicule: 'Véhicules',
  architecture: 'Architecture',
  meteo: 'Météo',
  effet: 'Effets',
  accessoire: 'Accessoires',
};
const vignettes = new Map();

export function monter(zone, { etat, suite }) {
  const st = studio();
  const s = (etat.assets ??= { mots: '', categorie: 'toutes', style: memoire.lire('style') || STYLE, ouvert: 'canoe' });
  if (ASSETS.has(suite)) s.ouvert = suite;
  const liste = [...ASSETS.values()];
  const categories = [...new Set(liste.map((a) => a.categorie))].sort();

  const recherche = h('input', {
    type: 'search',
    id: 'recherche',
    placeholder: 'chaise, sleep, eau, voyage…',
    value: s.mots,
    autocomplete: 'off',
    oninput: () => {
      s.mots = recherche.value;
      filtrer();
    },
  });
  const compte = h('p.compte', { role: 'status' });
  const rayons = h('div.assets-grille', { id: 'liste-assets' });
  const detail = h('section.asset-detail');

  zone.append(
    h(
      'div.bandeau',
      {},
      h('h1', {}, 'Bibliothèque d’assets'),
      h('label.recherche', { for: 'recherche' }, h('span.lecteur', {}, 'Chercher un asset'), recherche),
      choix({
        nom: 'categorie',
        legende: 'Catégorie',
        options: [['toutes', 'Tout'], ...categories.map((c) => [c, CATEGORIES[c] || c])],
        valeur: s.categorie,
        au: (v) => {
          s.categorie = v;
          filtrer();
        },
      }),
    ),
    h('div.assets', {}, h('div', {}, compte, rayons), detail),
  );

  /** Le style choisi s'il existe pour cet asset ; certains n'ont été modelés que dans le style du livre. */
  const styleDe = (a) => STYLES[a.modeles[s.style] ? s.style : Object.keys(a.modeles)[0]];

  function vignette(a, toile) {
    const style = styleDe(a);
    const cle = `${a.id}/${style.id}`;
    if (!vignettes.has(cle)) {
      const objet = construireAsset(a.id, style, a.exemple);
      const p = creerPresentoir(style, objet, { studio: st, marge: 1.2, fond: a.fond, socle: !a.fond });
      p.cadrer(a.vue?.az ?? 0.6, a.vue?.el ?? 0.3, 1, 4 / 3);
      objet.userData.animer?.(0.4, 0);
      vignettes.set(cle, st.photographier({ scene: p.scene, camera: p.camera, style, w: 400, h: 300 }));
      liberer(objet);
    }
    toile.getContext('2d').drawImage(vignettes.get(cle), 0, 0);
  }

  function filtrer() {
    const trouves = classer(liste, s.mots).filter((a) => s.categorie === 'toutes' || a.categorie === s.categorie);
    compte.textContent = trouves.length
      ? `${trouves.length} asset${trouves.length > 1 ? 's' : ''}`
      : 'Aucun asset pour ces mots. Essaie un synonyme, ou demande-moi de le modeler.';
    rayons.replaceChildren(
      ...trouves.map((a) => {
        const toile = h('canvas', { width: '400', height: '300' });
        queueMicrotask(() => vignette(a, toile));
        return h(
          'button.asset',
          { type: 'button', id: `asset-${a.id}`, 'aria-pressed': String(a.id === s.ouvert), onclick: () => ouvrir(a.id) },
          toile,
          h('strong', {}, a.nom),
          h('span', {}, a.motsCles.slice(1, 5).join(', ')),
        );
      }),
    );
  }

  let vueDetail = null;
  let objet = null;
  function fermer() {
    st.retirer(vueDetail);
    if (objet) liberer(objet);
    vueDetail = objet = null;
  }

  function ouvrir(id) {
    s.ouvert = id;
    for (const b of rayons.children) b.setAttribute('aria-pressed', String(b.id === `asset-${id}`));
    fermer();
    const a = ASSETS.get(id);
    const style = styleDe(a);
    objet = construireAsset(id, style, a.exemple);
    const p = creerPresentoir(style, objet, { studio: st, marge: 1.16, fond: a.fond, socle: !a.fond });
    const vue = { az: a.vue?.az ?? 0.6, el: a.vue?.el ?? 0.3, zoom: 1 };
    const toile = h('canvas', { tabindex: '0', 'aria-label': `${a.nom} en 3D : glisser pour tourner` });
    const main = orbite(toile, vue, { au: () => vueDetail && (vueDetail.sale = true) });
    let depart = null;
    vueDetail = st.ajouter({
      toile,
      scene: p.scene,
      camera: p.camera,
      style,
      maj: (t, dt) => {
        objet?.userData.animer?.(t, dt);
        depart ??= t;
        const az = calme() || main.tient() ? 0 : Math.sin((t - depart) * 0.4) * 0.35;
        p.cadrer(vue.az + az, vue.el, vue.zoom, toile.clientWidth / Math.max(1, toile.clientHeight));
      },
    });
    const { l, h: haut, p: prof } = a.dimensions;
    const m = (x) => `${String(x).replace('.', ',')} m`;
    const code = `import { construireAsset } from './assets/registre.js';\n\nconst ${id} = construireAsset('${id}', style);\n${Object.entries(a.ancres || {})
      .slice(0, 1)
      .map(([n, v]) => `// ${n} : [${v.join(', ')}]\n`)
      .join('')}scene.add(${id});`;
    detail.replaceChildren(
      h('div.scene', {}, toile),
      h('h2', {}, a.nom),
      choix({
        nom: 'style-asset',
        legende: 'Style',
        options: Object.keys(STYLES)
          .filter((k) => a.modeles[k])
          .map((k) => [k, STYLES[k].nom]),
        valeur: style.id,
        au: (v) => {
          s.style = v;
          filtrer();
          ouvrir(id);
        },
      }),
      h('p', {}, a.description),
      h(
        'dl',
        {},
        h('dt', {}, 'Taille réelle'),
        h('dd', {}, `${m(l)} × ${m(haut)} × ${m(prof)}`),
        h('dt', {}, 'Poids'),
        h('dd', {}, `${compterTriangles(objet).toLocaleString('fr-FR')} triangles`),
        h('dt', {}, 'Points d’ancrage'),
        h('dd', {}, Object.keys(a.ancres || {}).join(', ') || 'aucun'),
      ),
      h('h3', {}, 'Mots-clés'),
      h(
        'p.mots',
        {},
        [...a.motsCles, ...a.keywords].map((x) =>
          h(
            'button',
            {
              type: 'button',
              onclick: () => {
                recherche.value = s.mots = x;
                filtrer();
              },
            },
            x,
          ),
        ),
      ),
      h('h3', {}, 'Le réutiliser'),
      h('pre', {}, h('code', {}, code)),
      h('button', { type: 'button', onclick: (e) => copier(code, e.currentTarget) }, 'Copier le code'),
    );
  }

  filtrer();
  ouvrir(s.ouvert);
  const exporter = (e) =>
    e.detail.setRows(
      '#liste-assets',
      liste.map((a) => ({ Asset: a.nom, Identifiant: a.id, Description: a.description, 'Mots-clés': [...a.motsCles, ...a.keywords].join(', ') })),
    );
  addEventListener('claude:export', exporter);
  return () => {
    fermer();
    removeEventListener('claude:export', exporter);
  };
}
