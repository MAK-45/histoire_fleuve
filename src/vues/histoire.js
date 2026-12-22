/** Lecture : chaque scène est une planche de cases animées ; toute case s'ouvre en plein cadre, avec son texte. */
import { studio } from '../moteur/studio.js';
import { STYLES } from '../styles/index.js';
import { Plateau } from '../histoire/plateau.js';
import { suivreChargement } from '../personnages/paquet.js';
import { CHAPITRES, chargerScene, ESSAIS, STYLE } from '../histoire/livre.js';
import { calme, h, soigner } from './dom.js';

/** Le studio, ou rien si l'appareil refuse la 3D : l'histoire doit rester lisible. */
function studioOuRien() {
  try {
    return studio();
  } catch (e) {
    console.warn(e);
    return null;
  }
}

export async function monter(zone, { etat, suite, encore }) {
  const st = studioOuRien();
  const style = STYLES[STYLE];
  const s = (etat.histoire ??= { ouverte: null });
  const cases = [];
  let fini = false;

  // ---------------------------------------------------------------- mise en page
  const chapitres = CHAPITRES.length ? CHAPITRES : [{ titre: null, scenes: ESSAIS }];
  if (!CHAPITRES.length)
    zone.append(
      h(
        'header.ouverture',
        {},
        h('h1', {}, 'Le style Peinture, en scène'),
        h('p', {}, 'Le style du livre est choisi. Cette scène d’essai, hors du récit, laissera sa place aux premières pages. Touche une case pour l’ouvrir en plein cadre.'),
      ),
    );
  if (!st) zone.append(h('p.ouverture', {}, 'Cet appareil n’affiche pas la 3D. Voici l’histoire en texte, avec la description de chaque case.'));
  for (const c of chapitres) {
    if (c.titre) zone.append(h('header.ouverture', {}, h('h1', {}, c.titre)));
    for (const id of c.scenes) {
      const scene = await chargerScene(id);
      if (!encore()) return null;
      zone.append(planche(id, scene));
    }
  }
  if (!st) return null;

  function planche(id, scene) {
    const parId = new Map(scene.plans.map((p) => [p.id, p]));
    const rangs = scene.rangs || scene.plans.map((p) => [p.id]);
    return h(
      'article.planche',
      { id: `scene-${id}`, 'aria-label': scene.titre, 'data-texte': !st },
      scene.titre ? h('h2', {}, scene.titre) : null,
      rangs.map((rang) =>
        h(
          'div.rang',
          {},
          rang.map((pid) => unCase(id, parId.get(pid))),
        ),
      ),
    );
  }

  function unCase(scene, plan) {
    if (!st) return h('figure.case', {}, h('p.case-decrite', {}, plan.alt), legende(plan));
    const toile = h('canvas', { role: 'img', 'aria-label': plan.alt });
    const attente = h('span.case-attente', { 'aria-hidden': 'true' }, 'Cette case attend son tour…');
    const bouton = h('button.case-image', { type: 'button', 'aria-label': `Ouvrir en plein cadre. ${plan.alt}`, onclick: () => ouvrir(k) }, toile, attente);
    const figure = h('figure.case', { style: { '--format': String(plan.format) }, 'data-etroit': plan.format < 1 }, bouton, legende(plan));
    const k = { scene, plan, toile, figure, bouton, attente, plateau: null, vue: null, vise: { x: 0, y: 0 } };
    suivrePointeur(bouton, k);
    cases.push(k);
    return figure;
  }

  /** Le texte du livre, mot pour mot ; à défaut, le nom du plan. */
  function legende(plan) {
    const textes = [plan.texte].flat().filter(Boolean);
    if (textes.length)
      return h(
        'figcaption.recit',
        {},
        textes.map((t) => h('p', {}, soigner(t))),
      );
    return plan.nom ? h('figcaption', {}, plan.nom) : null;
  }

  /** La souris penche légèrement la caméra : la case devient une fenêtre. */
  function suivrePointeur(element, k) {
    if (calme()) return;
    element.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && !element.dataset.libre) return;
      const r = element.getBoundingClientRect();
      k.vise = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
      if (st.pause && k.vue) k.vue.sale = true;
    });
    element.addEventListener('pointerleave', () => {
      k.vise = { x: 0, y: 0 };
    });
  }

  // ---------------------------------------------------------------- tournage : un plan à la fois, à l'approche de la case
  const file = [];
  let occupe = false;
  let enCours = null;
  // La première case attend les morphologies (une vingtaine de Mo) : on montre qu'elles arrivent.
  const cesser = suivreChargement((n) => {
    if (enCours) enCours.attente.textContent = `Les personnages arrivent : ${Math.round(n / 1e6)} Mo reçus`;
  });
  async function tourner() {
    if (occupe) return;
    occupe = true;
    while (file.length && !fini) {
      const k = file.shift();
      if (k.plateau || !k.voulue) continue;
      try {
        await installer(k);
      } catch (e) {
        console.error(e);
        k.figure.dataset.panne = '';
        k.bouton.append(h('span.panne', {}, `Cette case n’a pas pu se peindre : ${e.message}`));
        k.voulue = false;
      }
      await new Promise((r) => setTimeout(r));
    }
    occupe = false;
  }

  async function installer(k) {
    enCours = k;
    k.attente.textContent = 'Cette case se peint…';
    const p = new Plateau(style, { format: k.plan.format, scene: k.scene });
    try {
      await k.plan.tourner(p);
    } catch (e) {
      p.liberer();
      throw e;
    }
    if (fini || !k.voulue) return p.liberer();
    k.plateau = p;
    // Plusieurs cases bougent ensemble : 30 images par seconde suffisent, sauf quand tout file dans l'image.
    k.vue = filmer(k, k.toile, k.plan.cadence ?? 30);
    k.vue.suspendue = !!grand;
    st.montrer(k.vue);
    k.figure.dataset.prete = '';
    return p;
  }

  function filmer(k, toile, cadence = 60) {
    const p = k.plateau;
    return st.ajouter({
      toile,
      scene: p.scene,
      camera: p.camera,
      style,
      cadence,
      maj: (t, dt) => {
        p.camera.aspect = toile.clientWidth / Math.max(1, toile.clientHeight);
        const f = dt > 0 ? Math.min(1, dt * 5) : 1;
        p.coup.x += (k.vise.x - p.coup.x) * f;
        p.coup.y += (k.vise.y - p.coup.y) * f;
        p.maj(t, dt);
      },
    });
  }

  function ranger(k) {
    if (!k.plateau) return;
    st.retirer(k.vue);
    k.plateau.liberer();
    k.plateau = k.vue = null;
    delete k.figure.dataset.prete;
  }

  const parFigure = new Map(cases.map((k) => [k.figure, k]));
  // On installe un écran et demi à l'avance, on range les plateaux restés loin derrière.
  const approche = new IntersectionObserver(
    (l) => {
      for (const e of l) {
        const k = parFigure.get(e.target);
        k.voulue = e.isIntersecting;
        if (e.isIntersecting && !k.plateau) file.push(k);
        else if (!e.isIntersecting && k !== grand?.k) ranger(k);
      }
      tourner();
    },
    { rootMargin: '150% 0px' },
  );
  for (const k of cases) approche.observe(k.figure);

  // ---------------------------------------------------------------- plein cadre
  let grand = null;
  const image = h('div.cinema-image', { 'data-libre': 'oui' });
  const texte = h('div.cinema-texte', { 'aria-live': 'polite' });
  const avancee = h('p.cinema-rang');
  const avant = h('button', { type: 'button', onclick: () => passer(-1) }, 'Précédente');
  const apres = h('button', { type: 'button', onclick: () => passer(1) }, 'Suivante');
  const bouger = h('button', { type: 'button', onclick: () => document.getElementById('pause').click() });
  const cinema = h(
    'dialog.cinema',
    { 'aria-label': 'Lecture en plein cadre' },
    image,
    h('div.cinema-bas', {}, texte, h('div.cinema-boutons', {}, avant, avancee, apres, bouger, h('button', { type: 'button', onclick: () => cinema.close() }, 'Fermer'))),
  );
  zone.append(cinema);
  const direPause = () => (bouger.textContent = st.pause ? 'Animer' : 'Pause');
  document.getElementById('pause').addEventListener('click', direPause);

  async function ouvrir(k) {
    fermerImage();
    const toile = h('canvas', { role: 'img', 'aria-label': k.plan.alt });
    image.replaceChildren(toile);
    dimensionner(k);
    texte.replaceChildren(legende(k.plan) || '');
    const rang = cases.indexOf(k);
    avancee.textContent = `${rang + 1} / ${cases.length}`;
    // aria-disabled plutôt que disabled : le bouton garde le focus du clavier en bout de course.
    avant.setAttribute('aria-disabled', String(rang === 0));
    apres.setAttribute('aria-disabled', String(rang === cases.length - 1));
    direPause();
    grand = { k, toile, vue: null };
    s.ouverte = k.plan.id;
    if (!cinema.open) cinema.showModal();
    for (const c of cases) if (c.vue) c.vue.suspendue = true;
    k.voulue = true;
    const moi = grand;
    try {
      while (occupe && !k.plateau) await new Promise((r) => setTimeout(r, 30));
      if (!k.plateau) await installer(k);
    } catch (e) {
      texte.replaceChildren(h('p', {}, `Cette case n’a pas pu se peindre : ${e.message}`));
      return;
    }
    if (grand !== moi || !k.plateau) return;
    k.vue.suspendue = true;
    grand.vue = filmer(k, toile);
  }

  /** L'image occupe l'écran sans trop s'écarter du cadrage prévu : le hors-champ reste hors champ. */
  function dimensionner(k) {
    const [l, haut] = [image.clientWidth || innerWidth, image.clientHeight || innerHeight * 0.8];
    const a = Math.min(k.plan.format * 1.28, Math.max(k.plan.format * 0.52, l / haut));
    const w = Math.min(l, haut * a);
    image.style.setProperty('--w', `${Math.floor(w)}px`);
    image.style.setProperty('--h', `${Math.floor(w / a)}px`);
  }
  const redimensionner = () => grand && dimensionner(grand.k);
  addEventListener('resize', redimensionner);

  function passer(n) {
    const i = cases.indexOf(grand.k) + n;
    if (cases[i]) ouvrir(cases[i]);
  }
  function fermerImage() {
    if (!grand) return;
    st.retirer(grand.vue);
    const { k } = grand;
    grand = null;
    if (!k.voulue) ranger(k);
  }
  cinema.addEventListener('close', () => {
    const k = grand?.k;
    fermerImage();
    s.ouverte = null;
    for (const c of cases)
      if (c.vue) {
        c.vue.suspendue = false;
        c.vue.sale = true;
      }
    k?.bouton.focus({ preventScroll: true });
    k?.figure.scrollIntoView({ block: 'nearest' });
  });
  cinema.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') passer(1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') passer(-1);
    else return;
    e.preventDefault();
  });
  // Glisser du doigt : horizontalement pour changer de case.
  let doigt = null;
  image.addEventListener('pointerdown', (e) => (doigt = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null));
  image.addEventListener('pointerup', (e) => {
    if (!doigt) return;
    const dx = e.clientX - doigt.x;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - doigt.y) * 1.5) passer(dx < 0 ? 1 : -1);
    doigt = null;
  });
  suivrePointeur(image, {
    get vue() {
      return grand?.vue;
    },
    set vise(v) {
      if (grand) grand.k.vise = v;
    },
  });

  const demande = suite && cases.find((k) => `${k.scene}/${k.plan.id}` === suite || k.plan.id === s.ouverte);
  if (demande) ouvrir(demande);

  return () => {
    fini = true;
    cesser();
    approche.disconnect();
    removeEventListener('resize', redimensionner);
    document.getElementById('pause').removeEventListener('click', direPause);
    fermerImage();
    if (cinema.open) cinema.close();
    for (const k of cases) ranger(k);
  };
}
