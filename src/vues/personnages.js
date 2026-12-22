/** Éditeur de personnages : une graine donne quelqu'un, puis chaque groupe se verrouille, se relance ou se règle. */
import * as THREE from 'three';
import { studio } from '../moteur/studio.js';
import { STYLES } from '../styles/index.js';
import { graineAuHasard } from '../moteur/alea.js';
import { creerPersonnage } from '../personnages/personnage.js';
import { chargerPaquet, suivreChargement } from '../personnages/paquet.js';
import { creerAdn, decrire, GROUPES, retoucher, TRANCHES, verifierAdn } from '../personnages/adn.js';
import { BARBES, COULEURS_CHEVEUX, COULEURS_YEUX, COUPES, CURSEURS, PIECES, TEINTURES } from '../personnages/listes.js';
import { FAMILLES_GESTES } from '../personnages/gestes.js';
import { POSES } from '../personnages/poses.js';
import { EXPRESSIONS } from '../personnages/visage.js';
import { PERSONNAGES } from '../histoire/personnages.js';
import { STYLE } from '../histoire/livre.js';
import { calme, choix, copier, curseur, h, memoire, nuancier, orbite } from './dom.js';

const CHAMPS = {
  silhouette: ['genre', 'age', 'origines', 'taille', 'muscle', 'corpulence', 'proportions', 'buste'],
  visage: ['traits'],
  peau: ['teint', 'yeux', 'levres'],
  cheveux: ['cheveux', 'sourcils', 'cils', 'barbe'],
  tenue: ['tenue'],
};
const OCCASIONS = { quotidien: 'Quotidien', ville: 'Ville', voyage: 'Voyage', soiree: 'Soirée', sport: 'Sport', chantier: 'Chantier' };
const NOMS_EXPRESSIONS = {
  neutre: 'Neutre',
  sourire: 'Sourire',
  rire: 'Rire',
  fouRire: 'Rire aux éclats',
  tristesse: 'Tristesse',
  colere: 'Colère',
  determination: 'Détermination',
  peur: 'Peur',
  cri: 'Cri',
  surprise: 'Surprise',
  degout: 'Dégoût',
  mefiance: 'Méfiance',
  effort: 'Effort',
  douleur: 'Douleur',
  fatigue: 'Fatigue',
  concentration: 'Concentration',
  reverie: 'Rêverie',
  sommeil: 'Sommeil',
};
const CADRES = { visage: 'Visage', buste: 'Buste', pied: 'En pied' };
const PLACES = { haut: 'Haut', bas: 'Bas', chaussures: 'Chaussures', couvreChef: 'Chapeau' };
/** Fond d'atelier, du vert d'eau au bleu sourd : il fait ressortir toutes les carnations. */
const FOND = ['#9cb9b2', '#3f5d5f'];

export async function monter(zone, { etat, encore }) {
  const st = studio();
  const style = { ...STYLES[STYLE], fond: FOND };
  const s = (etat.perso ??= {
    graine: memoire.lire('graine') || 'lomira-482',
    relances: {},
    verrous: {},
    genre: null,
    tranche: null,
    adn: memoire.lire('adn'),
    onglet: 'silhouette',
    cadre: 'pied',
    geste: 'debout',
    expression: 'neutre',
    os: false,
    regard: true,
    planche: 1,
  });
  if (!s.adn || verifierAdn(s.adn).length) s.adn = creerAdn(s.graine);
  const passe = [];

  // ---------------------------------------------------------------- chargement
  const jauge = h('p.attente', { role: 'status' }, 'Les morphologies arrivent…');
  zone.append(jauge);
  const cesser = suivreChargement((n) => (jauge.textContent = `Les morphologies arrivent : ${(n / 1e6).toFixed(1).replace('.', ',')} Mo reçus`));
  const paquet = await chargerPaquet().finally(cesser);
  if (!encore()) return null;
  jauge.remove();

  // ---------------------------------------------------------------- plateau
  const toile = h('canvas', { tabindex: '0', 'aria-label': 'Personnage en 3D : glisser pour tourner' });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 40);
  let lampes = null;
  let perso = null;
  let os = null;
  const vue = { az: 0.35, el: 0.04, zoom: 1 };
  const visee = { centre: new THREE.Vector3(0, 0.9, 0), haut: 1.9 };
  /** Pixels occupés par les boutons du haut et par la phrase du bas : le personnage se tient entre les deux. */
  const marges = { haut: 66, bas: 70 };
  scene.add(style.socle(0.9));
  orbite(toile, vue, { au: () => (vueStudio.sale = true) });

  function eclairer(rayon, y) {
    if (lampes) for (const l of lampes) scene.remove(l);
    const avant = new Set(scene.children);
    style.eclairer(scene, { rayon, vers: [0, y, 0], depuis: [2.1, y + 1.9, 2.5] });
    lampes = scene.children.filter((o) => !avant.has(o));
  }

  function but() {
    const H = perso.taille;
    const tete = perso.os.get('Head');
    tete.updateWorldMatrix(true, false);
    const p = new THREE.Vector3().setFromMatrixPosition(tete.matrixWorld);
    if (s.cadre === 'visage') return { centre: new THREE.Vector3(p.x, p.y + H * 0.012, p.z), haut: H * 0.215 };
    if (s.cadre === 'buste') return { centre: new THREE.Vector3(p.x, p.y - H * 0.1, p.z), haut: H * 0.47 };
    return { centre: new THREE.Vector3(p.x * 0.5, Math.max(p.y + H * 0.1, H * 0.5) / 2, p.z * 0.5), haut: Math.max(p.y + H * 0.17, H * 0.75) * 1.03 };
  }

  const vueStudio = st.ajouter({
    toile,
    scene,
    camera,
    style,
    maj: (t, dt) => {
      if (!perso) return;
      perso.regarder(s.regard ? camera.position : null);
      perso.maj(t, dt);
      const b = but();
      const f = dt > 0 ? 1 - Math.exp(-dt * 5) : 1;
      visee.centre.lerp(b.centre, f);
      visee.haut += (b.haut - visee.haut) * f;
      const [l, haut] = [toile.clientWidth, Math.max(1, toile.clientHeight)];
      const libre = Math.max(0.4, (haut - marges.haut - marges.bas) / haut);
      const large = s.cadre === 'pied' ? 0.62 : 0.8;
      const d = Math.max(visee.haut / libre, (visee.haut * large * haut) / l) / (2 * Math.tan((camera.fov * Math.PI) / 360)) / vue.zoom;
      camera.setViewOffset(l, haut, 0, (marges.bas - marges.haut) / 2, l, haut);
      camera.position
        .set(Math.sin(vue.az) * Math.cos(vue.el), Math.sin(vue.el), Math.cos(vue.az) * Math.cos(vue.el))
        .multiplyScalar(d + 0.08)
        .add(visee.centre);
      camera.position.y = Math.max(0.05, camera.position.y);
      camera.lookAt(visee.centre);
      camera.updateMatrixWorld();
    },
  });

  // ---------------------------------------------------------------- construction
  let tour = 0;
  const phrase = h('p.portrait');
  const mesurer = new ResizeObserver(() => {
    marges.bas = Math.max(20, phrase.offsetHeight - 44);
    vueStudio.sale = true;
  });
  mesurer.observe(phrase);
  async function rebatir() {
    const moi = ++tour;
    const neuf = await creerPersonnage(s.adn, { geste: s.geste, style: STYLE });
    if (moi !== tour || !encore()) {
      neuf.detruire();
      return;
    }
    const debut = perso?.geste?.nom === s.geste ? perso.geste.action.time : 0;
    if (perso) perso.detruire();
    const premier = !perso;
    perso = neuf;
    perso.geste.action.time = debut;
    perso.exprimer(s.expression === 'neutre' ? s.adn.expression || 'neutre' : s.expression);
    scene.add(perso.objet);
    squelette();
    if (premier) recadrer(true);
    phrase.textContent = decrire(s.adn, perso.taille);
    vueStudio.sale = true;
    memoire.ecrire('adn', s.adn);
    memoire.ecrire('graine', s.graine);
  }
  let attente = 0;
  function bientot() {
    clearTimeout(attente);
    attente = setTimeout(rebatir, 60);
  }
  function squelette() {
    os?.removeFromParent();
    os?.dispose();
    os = null;
    if (!s.os || !perso) return;
    os = new THREE.SkeletonHelper(perso.sq.racine);
    os.material.depthTest = false;
    os.material.linewidth = 2;
    os.renderOrder = 20;
    scene.add(os);
  }
  function recadrer(net = false) {
    const y = s.cadre === 'pied' ? perso.taille * 0.5 : perso.taille * 0.88;
    eclairer(s.cadre === 'visage' ? 0.32 : s.cadre === 'buste' ? 0.55 : 1.25, y);
    vue.zoom = 1;
    if (net || calme()) Object.assign(visee, but());
    vueStudio.sale = true;
  }

  function changer(adn, { garder = true } = {}) {
    if (garder) {
      passe.push(structuredClone(s.adn));
      if (passe.length > 60) passe.shift();
      annuler.disabled = false;
    }
    s.adn = adn;
  }
  const regler = (changements) => {
    changer(retoucher(s.adn, changements));
    bientot();
  };

  /** Nouveau tirage : les groupes verrouillés gardent leurs valeurs. */
  function tirer(graine, groupes = Object.keys(GROUPES)) {
    const frais = creerAdn(graine, { relances: s.relances, genre: s.genre, tranche: s.tranche });
    const adn = structuredClone(s.adn);
    adn.graine = graine;
    for (const g of groupes) if (!s.verrous[g]) for (const c of CHAMPS[g]) adn[c] = frais[c];
    changer(adn);
    s.graine = graine;
    champGraine.value = graine;
    rebatir();
    afficherOnglet();
  }

  // ---------------------------------------------------------------- panneau
  const champGraine = h('input', {
    type: 'text',
    id: 'graine',
    value: s.graine,
    autocomplete: 'off',
    spellcheck: false,
    onchange: () => {
      s.relances = {};
      tirer(champGraine.value.trim() || graineAuHasard());
    },
  });
  const annuler = h(
    'button',
    {
      type: 'button',
      disabled: true,
      onclick: () => {
        s.adn = passe.pop();
        annuler.disabled = !passe.length;
        s.graine = s.adn.graine;
        champGraine.value = s.graine;
        rebatir();
        afficherOnglet();
      },
    },
    'Annuler',
  );
  const corpsOnglet = h('div.onglet', { role: 'tabpanel', id: 'onglet' });
  const onglets = { ...GROUPES, jeu: 'Jeu', fiche: 'Fiche' };
  const barre = h(
    'div.onglets',
    { role: 'tablist', 'aria-label': 'Réglages' },
    Object.entries(onglets).map(([k, t]) =>
      h(
        'button',
        {
          type: 'button',
          role: 'tab',
          id: `onglet-${k}`,
          'aria-controls': 'onglet',
          onclick: () => {
            s.onglet = k;
            afficherOnglet();
          },
        },
        t,
      ),
    ),
  );

  const lire = (chemin) => (chemin.startsWith('traits.') ? s.adn.traits[chemin.slice(7)] || 0 : chemin.split('.').reduce((o, m) => o?.[m], s.adn));
  const glissiere = (chemin, titre, o = {}) => curseur({ id: `r-${chemin}`, titre, min: 0, max: 1, valeur: lire(chemin) ?? 0, au: (v) => regler({ [chemin]: v }), ...o });
  const traits = (liste) => liste.map(([cle, titre, bas, haut, positif]) => glissiere(`traits.${cle}`, titre, { min: positif ? 0 : -1, max: 1, bas, haut }));
  const liste = (id, titre, options, valeur, au) =>
    h(
      'label.liste',
      { for: id },
      titre,
      h(
        'select',
        { id, onchange: (e) => au(e.target.value) },
        options.map(([v, t]) => h('option', { value: v, selected: v === valeur }, t)),
      ),
    );

  function outilsGroupe(g) {
    const verrou = h('input', {
      type: 'checkbox',
      id: `verrou-${g}`,
      checked: !!s.verrous[g],
      onchange: () => {
        s.verrous[g] = verrou.checked;
        relance.disabled = verrou.checked;
      },
    });
    const relance = h(
      'button',
      {
        type: 'button',
        disabled: !!s.verrous[g],
        onclick: () => {
          s.relances[g] = (s.relances[g] || 0) + 1;
          tirer(s.graine, [g]);
        },
      },
      'Relancer ce groupe',
    );
    return h('div.actions', {}, relance, h('label.coche', {}, verrou, 'Verrouiller'));
  }

  const PANNEAUX = {
    silhouette: () => [
      choix({
        nom: 'genre',
        legende: 'Genre',
        options: [
          ['0', 'Femme'],
          ['1', 'Homme'],
        ],
        valeur: String(Math.round(s.adn.genre)),
        au: (v) => {
          regler({ genre: +v });
          afficherOnglet();
        },
      }),
      glissiere('age', 'Âge', { min: 4, max: 90, pas: 1, lire: (v) => `${v} ans` }),
      glissiere('taille', 'Stature', { bas: 'petite', haut: 'grande' }),
      glissiere('corpulence', 'Corpulence', { bas: 'mince', haut: 'forte' }),
      glissiere('muscle', 'Musculature', { bas: 'douce', haut: 'athlétique' }),
      glissiere('proportions', 'Proportions', { bas: 'irrégulières', haut: 'harmonieuses' }),
      s.adn.genre < 0.5 && s.adn.age >= 18 ? glissiere('buste', 'Buste', { bas: 'menu', haut: 'généreux' }) : null,
      h('h3', {}, 'Origines'),
      glissiere('origines.europe', 'Europe'),
      glissiere('origines.afrique', 'Afrique'),
      glissiere('origines.asie', 'Asie'),
      h('h3', {}, 'Allure'),
      traits(CURSEURS.Corps.filter(([k]) => k !== 'ventre.grossesse' || (s.adn.genre < 0.5 && s.adn.age >= 18))),
    ],
    visage: () =>
      Object.entries(CURSEURS)
        .filter(([n]) => n !== 'Corps')
        .map(([n, l], i) => h('details', { open: i === 0 }, h('summary', {}, n), traits(l))),
    peau: () => [
      glissiere('teint.clarte', 'Carnation', { bas: 'foncée', haut: 'claire' }),
      glissiere('teint.chaleur', 'Sous-ton', { min: -1, max: 1, bas: 'rosé', haut: 'doré' }),
      glissiere('teint.rougeurs', 'Joues', { bas: 'pâles', haut: 'rouges' }),
      glissiere('teint.taches', 'Taches de rousseur', { bas: 'aucune', haut: 'nombreuses' }),
      nuancier({ id: 'n-yeux', legende: 'Yeux', couleurs: COULEURS_YEUX, valeur: s.adn.yeux, au: (c) => regler({ yeux: c }) }),
      s.adn.age >= 16
        ? [
            glissiere('levres.force', 'Rouge à lèvres', { bas: 'aucun', haut: 'soutenu' }),
            nuancier({
              id: 'n-levres',
              legende: 'Teinte des lèvres',
              couleurs: { rouge: '#a4443f', carmin: '#8c3040', brique: '#b35b52', prune: '#7a2a35', rose: '#c0705f' },
              valeur: s.adn.levres?.couleur || '#a4443f',
              au: (c) => regler({ 'levres.couleur': c }),
            }),
          ]
        : null,
    ],
    cheveux: () => [
      liste(
        'coupe',
        'Coupe',
        Object.entries(COUPES).map(([k, c]) => [k, c.titre]),
        s.adn.cheveux.coupe,
        (v) => regler({ 'cheveux.coupe': v }),
      ),
      nuancier({ id: 'n-cheveux', legende: 'Couleur', couleurs: COULEURS_CHEVEUX, valeur: s.adn.cheveux.couleur, au: (c) => regler({ 'cheveux.couleur': c }) }),
      glissiere('cheveux.gris', 'Cheveux gris', { bas: 'aucun', haut: 'blancs' }),
      glissiere('sourcils.forme', 'Forme des sourcils', { min: 1, max: 12, pas: 1, lire: (v) => `n° ${v}` }),
      glissiere('sourcils.densite', 'Densité des sourcils', { min: 0.3, bas: 'légers', haut: 'fournis' }),
      s.adn.genre >= 0.5 && s.adn.age >= 16
        ? liste(
            'barbe',
            'Barbe',
            Object.entries(BARBES).map(([k, b]) => [k, b.titre]),
            s.adn.barbe?.modele || 'aucune',
            (v) => {
              const { titre: _t, ...b } = BARBES[v];
              regler({ barbe: { modele: v, ombre: 0.12, ...b } });
            },
          )
        : null,
    ],
    tenue: () => [
      choix({
        nom: 'occasion',
        legende: 'Tirer une tenue pour',
        cache: false,
        options: Object.entries(OCCASIONS),
        valeur: s.adn.tenue.occasion,
        au: (v) => {
          s.relances.tenue = (s.relances.tenue || 0) + 1;
          regler({
            tenue: creerAdn(s.graine, {
              relances: s.relances,
              genre: s.adn.genre >= 0.5 ? 'h' : 'f',
              tranche: Object.keys(TRANCHES).find((t) => s.adn.age <= TRANCHES[t].ages[1]) || 'ancien',
              occasion: v,
            }).tenue,
          });
          afficherOnglet();
        },
      }),
      Object.entries(PLACES).map(([place, titre]) => {
        const porte = s.adn.tenue[place];
        const entier = place === 'bas' && PIECES.haut[s.adn.tenue.haut?.piece]?.entier;
        if (entier) return null;
        const options = Object.entries(PIECES[place]).map(([k, p]) => [k, p.titre]);
        if (place === 'couvreChef') options.unshift(['', 'Aucun']);
        const panneaux = porte && PIECES[place][porte.piece]?.panneaux;
        const teindre = (chemin, valeur, legende) =>
          nuancier({ id: `n-${chemin.replace(/\./g, '-')}`, legende, couleurs: TEINTURES, valeur: valeur || '#7f8489', au: (c) => regler({ [chemin]: c }) });
        return h(
          'div.piece',
          {},
          liste(`p-${place}`, titre, options, porte?.piece || '', (v) => {
            const p = PIECES[place][v];
            const c = porte?.couleur || porte?.teintes?.tissu?.couleur || '#4a5560';
            const neuf = !v
              ? null
              : p.rayures
                ? { piece: v, fonce: '#26334d', couleur: '#8b93a3', accent: '#dfe4ea' }
                : p.panneaux && place === 'haut'
                  ? { piece: v, teintes: { tissu: { couleur: c }, chemise: { couleur: '#a7a7ae', accent: '#f1eee8', fonce: '#5f2a33' }, tshirt: { couleur: '#e0d8c7' } } }
                  : { piece: v, couleur: c };
            const plus =
              place === 'haut' && !p?.entier && !s.adn.tenue.bas
                ? { 'tenue.bas': { piece: 'jean', couleur: '#3f5877', accent: '#a9b7c4' } }
                : place === 'haut' && p?.entier
                  ? { 'tenue.bas': null }
                  : {};
            regler({ [`tenue.${place}`]: neuf, ...plus });
            afficherOnglet();
          }),
          !porte
            ? null
            : panneaux && porte.teintes
              ? Object.entries(panneaux)
                  .filter(([k]) => porte.teintes[k])
                  .map(([k, t]) => teindre(`tenue.${place}.teintes.${k}.${k === 'chemise' ? 'fonce' : 'couleur'}`, porte.teintes[k][k === 'chemise' ? 'fonce' : 'couleur'], t))
              : teindre(`tenue.${place}.${PIECES[place][porte.piece].rayures ? 'fonce' : 'couleur'}`, PIECES[place][porte.piece].rayures ? porte.fonce : porte.couleur, 'Couleur'),
        );
      }),
    ],
    jeu: () => [
      liste(
        'expression',
        'Expression',
        Object.keys(EXPRESSIONS).map((k) => [k, NOMS_EXPRESSIONS[k] || k]),
        s.expression,
        (v) => {
          s.expression = v;
          perso.exprimer(v === 'neutre' ? s.adn.expression || 'neutre' : v);
          if (st.pause) perso.visage.maj(0);
          vueStudio.sale = true;
        },
      ),
      h(
        'label.coche',
        {},
        h('input', {
          type: 'checkbox',
          id: 'regard',
          checked: s.regard,
          onchange: (e) => {
            s.regard = e.target.checked;
            vueStudio.sale = true;
          },
        }),
        'Me suivre du regard',
      ),
      h(
        'label.coche',
        {},
        h('input', {
          type: 'checkbox',
          id: 'os',
          checked: s.os,
          onchange: (e) => {
            s.os = e.target.checked;
            squelette();
            vueStudio.sale = true;
          },
        }),
        'Montrer le squelette du Héros de Projet Vie 3D',
      ),
      [
        [
          'Poses du livre',
          Object.fromEntries(
            Object.entries(POSES)
              .filter(([k]) => k !== 'assisCanoe')
              .map(([k, p]) => [k, p.titre]),
          ),
        ],
        ...Object.entries(FAMILLES_GESTES),
      ].map(([famille, gestes], i) =>
        h(
          'details',
          { open: i === 0 || s.geste in gestes },
          h('summary', {}, famille),
          h(
            'div.gestes',
            {},
            Object.entries(gestes).map(([k, t]) => h('button', { type: 'button', value: k, 'aria-pressed': String(k === s.geste), onclick: (e) => jouer(k, e.currentTarget) }, t)),
          ),
        ),
      ),
    ],
    fiche: () => {
      const texte = h('textarea', { id: 'fiche', rows: '14', spellcheck: false });
      texte.value = JSON.stringify(s.adn, null, 1);
      const avis = h('p.note', { role: 'status' });
      const nom = h('input', { type: 'text', id: 'nom-perso', placeholder: 'Nom du personnage', autocomplete: 'off', value: s.adn.nom || '' });
      return [
        h('p', {}, 'Cette fiche suffit à recréer le personnage à l’identique, partout dans le livre. Colle-la-moi dans la conversation pour lui donner un rôle.'),
        h('label.liste', { for: 'nom-perso' }, 'Nom', nom),
        h('label.liste', { for: 'fiche' }, 'Fiche', texte),
        h(
          'div.actions',
          {},
          h('button.principal', { type: 'button', onclick: (e) => copier(texte.value, e.currentTarget) }, 'Copier la fiche'),
          h(
            'button',
            {
              type: 'button',
              onclick: () => {
                try {
                  const adn = JSON.parse(texte.value);
                  const p = verifierAdn(adn, paquet.corps);
                  if (p.length) throw new Error(p.join(' '));
                  changer(adn);
                  s.graine = champGraine.value = adn.graine || s.graine;
                  rebatir();
                  avis.textContent = 'Fiche appliquée.';
                } catch (e) {
                  avis.textContent = `Fiche refusée : ${e.message}`;
                }
              },
            },
            'Appliquer la fiche',
          ),
          h(
            'button',
            {
              type: 'button',
              onclick: () => {
                const n = nom.value.trim();
                if (!n) return (avis.textContent = 'Donne-lui d’abord un nom.');
                const adn = { ...structuredClone(s.adn), nom: n };
                const gardes = memoire.lire('gardes', []).filter((x) => x.nom !== n);
                memoire.ecrire('gardes', [...gardes, adn]);
                avis.textContent = `${n} est gardé dans ce navigateur.`;
                troupe();
              },
            },
            'Garder dans ce navigateur',
          ),
        ),
        avis,
      ];
    },
  };

  function jouer(nom, bouton) {
    s.geste = nom;
    for (const b of corpsOnglet.querySelectorAll('.gestes button')) b.setAttribute('aria-pressed', String(b === bouton));
    perso.jouer(nom, { fondu: st.pause ? 0 : 0.35 });
    vueStudio.sale = true;
  }

  function afficherOnglet() {
    for (const b of barre.children) b.setAttribute('aria-selected', String(b.id === `onglet-${s.onglet}`));
    const y = corpsOnglet.scrollTop;
    const meme = corpsOnglet.dataset.de === s.onglet;
    corpsOnglet.replaceChildren(...[GROUPES[s.onglet] ? outilsGroupe(s.onglet) : null, PANNEAUX[s.onglet]()].flat(3).filter(Boolean));
    corpsOnglet.dataset.de = s.onglet;
    corpsOnglet.scrollTop = meme ? y : 0;
  }

  // ---------------------------------------------------------------- distribution
  const grille = h('div.distribution', { id: 'distribution' });
  let serie = 0;
  async function distribuer() {
    const moi = ++serie;
    const graines = Array.from({ length: 12 }, (_, i) => `${s.graine.replace(/-\d+$/, '')}-${s.planche * 12 + i + 100}`);
    const cases = graines.map((g) => {
      const adn = creerAdn(g, { genre: s.genre, tranche: s.tranche });
      const toile2 = h('canvas', { width: '300', height: '380' });
      const b = h(
        'button',
        {
          type: 'button',
          'aria-label': decrire(adn),
          title: decrire(adn),
          onclick: () => {
            s.relances = {};
            changer(adn);
            s.graine = champGraine.value = g;
            rebatir();
            afficherOnglet();
            toile.scrollIntoView({ behavior: calme() ? 'auto' : 'smooth', block: 'center' });
          },
        },
        toile2,
        h('span', {}, g),
      );
      return { adn, toile2, b };
    });
    grille.replaceChildren(...cases.map((c) => c.b));
    for (const c of cases) {
      await new Promise((r) => setTimeout(r, 30));
      if (moi !== serie || !encore()) return;
      const p = await portrait(c.adn);
      c.toile2.getContext('2d').drawImage(p, 0, 0);
      c.b.classList.add('pret');
    }
  }
  async function portrait(adn) {
    const p = await creerPersonnage(adn, { style: STYLE });
    const sc = new THREE.Scene();
    sc.add(p.objet);
    const oeil = p.sq.joints.eye_l.y - p.sq.sol;
    style.eclairer(sc, { rayon: 0.42, vers: [0, oeil - 0.08, 0], depuis: [2.1, oeil + 1.6, 2.5] });
    const cam = new THREE.PerspectiveCamera(20, 300 / 380, 0.05, 20);
    const k = p.taille / 1.7;
    cam.position.set(0.52 * k, oeil + 0.03, 1.5 * k);
    cam.lookAt(0, oeil - 0.075 * k, 0.02);
    p.regarder(cam.position);
    p.vivant = 0;
    p.maj(0, 0);
    const image = st.photographier({ scene: sc, camera: cam, style, w: 300, h: 380 });
    p.detruire();
    return image;
  }

  // ---------------------------------------------------------------- troupe
  const rang = h('div.troupe');
  function troupe() {
    const gardes = memoire.lire('gardes', []);
    const tous = [
      ...PERSONNAGES.map((p) => ({ nom: p.nom, adn: p.adn, note: p.role, tenues: p.tenues })),
      ...gardes.map((adn) => ({ nom: adn.nom, adn, note: 'gardé dans ce navigateur' })),
    ];
    rang.replaceChildren(
      ...(tous.length
        ? tous.map((p) => {
            const c = h('canvas', { width: '300', height: '380' });
            portrait(p.adn).then((i) => c.getContext('2d').drawImage(i, 0, 0));
            return h(
              'button',
              {
                type: 'button',
                onclick: () => {
                  changer(structuredClone(p.adn));
                  s.graine = champGraine.value = p.adn.graine;
                  rebatir();
                  afficherOnglet();
                },
              },
              c,
              h('strong', {}, p.nom),
              h('span', {}, p.note),
            );
          })
        : [
            h(
              'p',
              {},
              'Aucun personnage de l’histoire pour l’instant. Dès les premières pages, chacun aura ici sa fiche, ses tenues et son évolution ; toutes les scènes viendront y puiser.',
            ),
          ]),
    );
  }

  const filtre = () => {
    s.planche = 1;
    distribuer();
  };
  zone.append(
    h(
      'div.perso',
      {},
      h(
        'div.plateau',
        {},
        toile,
        phrase,
        choix({
          nom: 'cadre',
          legende: 'Cadrage',
          options: Object.entries(CADRES),
          valeur: s.cadre,
          au: (v) => {
            s.cadre = v;
            recadrer();
          },
        }),
      ),
      h(
        'section.reglages',
        { 'aria-label': 'Réglages du personnage' },
        h(
          'div.graine',
          {},
          h('label', { for: 'graine' }, 'Graine'),
          champGraine,
          h(
            'button.principal',
            {
              type: 'button',
              id: 'hasard',
              onclick: () => {
                s.relances = {};
                tirer(graineAuHasard());
              },
            },
            'Au hasard',
          ),
          annuler,
        ),
        barre,
        corpsOnglet,
      ),
    ),
    h(
      'section.bande',
      {},
      h(
        'div.bandeau',
        {},
        h('h2', {}, 'Distribution'),
        choix({
          nom: 'f-genre',
          legende: 'Genre',
          options: [
            ['', 'Tous'],
            ['f', 'Femmes'],
            ['h', 'Hommes'],
          ],
          valeur: s.genre || '',
          au: (v) => {
            s.genre = v || null;
            filtre();
          },
        }),
        choix({
          nom: 'f-age',
          legende: 'Âge',
          options: [['', 'Tous les âges'], ...Object.entries(TRANCHES).map(([k, t]) => [k, t.titre])],
          valeur: s.tranche || '',
          au: (v) => {
            s.tranche = v || null;
            filtre();
          },
        }),
        h(
          'button',
          {
            type: 'button',
            id: 'autres',
            onclick: () => {
              s.planche++;
              distribuer();
            },
          },
          'Douze autres',
        ),
      ),
      grille,
    ),
    h('section.bande', {}, h('div.bandeau', {}, h('h2', {}, 'Troupe de l’histoire')), rang),
  );
  afficherOnglet();
  await rebatir();
  troupe();
  distribuer();

  return () => {
    serie++;
    tour++;
    clearTimeout(attente);
    mesurer.disconnect();
    st.retirer(vueStudio);
    perso?.detruire();
    os?.dispose();
  };
}
