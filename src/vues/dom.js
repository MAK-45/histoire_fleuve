/** Petits outils d'interface. Tout texte passe par textContent : rien n'est jamais interprété comme du HTML. */

/** h('button.principal', { onclick }, 'Texte') ; les propriétés inconnues du DOM deviennent des attributs. */
export function h(type, props = {}, ...enfants) {
  const [nom, ...classes] = type.split('.');
  const e = document.createElement(nom || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...enfants.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}

/** Typographie du livre : apostrophes courbes ; une ligne ne se coupe ni avant « ; : ! ? » ni juste après un guillemet ouvrant. */
export const soigner = (t) =>
  t
    .replace(/'/g, '’')
    .replace(/ ([;!?])/g, '\u202f$1')
    .replace(/ ([:»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0');

/** Groupe de choix exclusifs : boutons radio présentés en ligne. */
export function choix({ nom, legende, options, valeur, au, cache = true }) {
  const f = h('fieldset.choix', { id: nom }, h(`legend${cache ? '.lecteur' : ''}`, {}, legende));
  for (const [v, titre] of options) {
    const id = `${nom}-${v}`;
    f.append(h('input', { type: 'radio', name: nom, id, value: v, checked: String(v) === String(valeur), onchange: () => au(v) }), h('label', { for: id }, titre));
  }
  f.regler = (v) => {
    const i = f.querySelector(`#${CSS.escape(`${nom}-${v}`)}`);
    if (i) i.checked = true;
  };
  return f;
}

/** Curseur avec son étiquette et ses deux extrêmes. */
export function curseur({ id, titre, min = -1, max = 1, pas = 0.01, valeur = 0, bas = '', haut = '', au, lire = null }) {
  const sortie = h('output', { for: id }, lire ? lire(valeur) : '');
  const i = h('input', {
    type: 'range',
    id,
    min: String(min),
    max: String(max),
    step: String(pas),
    value: String(valeur),
    oninput: () => {
      if (lire) sortie.textContent = lire(+i.value);
      au(+i.value);
    },
  });
  i.value = valeur;
  const e = h('div.curseur', {}, h('label', { for: id }, titre), sortie, i, bas || haut ? h('small', {}, h('span', {}, bas), h('span', {}, haut)) : null);
  e.regler = (v) => {
    i.value = v;
    if (lire) sortie.textContent = lire(+v);
  };
  return e;
}

/** Nuancier : pastilles de couleur, plus une couleur libre. */
export function nuancier({ id, legende, couleurs, valeur, au }) {
  const f = h('fieldset.nuancier', { id }, h('legend', {}, legende));
  const libre = h('input', {
    type: 'color',
    id: `${id}-libre`,
    value: valeur,
    title: 'Autre couleur',
    'aria-label': `${legende} : autre couleur`,
    oninput: () => marquer(libre.value, true),
  });
  const marquer = (c, dire) => {
    for (const b of f.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.value === c));
    if (/^#[0-9a-f]{6}$/i.test(c)) libre.value = c;
    if (dire) au(c);
  };
  for (const [nom, c] of Object.entries(couleurs))
    f.append(h('button', { type: 'button', value: c, title: nom, 'aria-label': nom, style: { '--c': c }, onclick: () => marquer(c, true) }));
  f.append(libre);
  marquer(valeur, false);
  f.regler = (c) => marquer(c, false);
  return f;
}

/** Copie un texte ; le bouton dit ce qui s'est passé. */
export async function copier(texte, bouton) {
  const avant = bouton.textContent;
  try {
    await navigator.clipboard.writeText(texte);
    bouton.textContent = 'Copié';
  } catch {
    bouton.textContent = 'Copie refusée : sélectionne le texte';
  }
  setTimeout(() => (bouton.textContent = avant), 1600);
}

export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mémoire du navigateur, muette si elle est interdite. */
export const memoire = {
  lire(cle, defaut = null) {
    try {
      return JSON.parse(localStorage.getItem(`fleuve.${cle}`)) ?? defaut;
    } catch {
      return defaut;
    }
  },
  ecrire(cle, v) {
    try {
      localStorage.setItem(`fleuve.${cle}`, JSON.stringify(v));
    } catch {
      /* Navigation privée : tant pis, rien n'est perdu à l'écran. */
    }
  },
};

/**
 * Tourner autour d'un sujet : glisser (doigt ou souris), flèches du clavier, molette avec Ctrl.
 * Au doigt, un geste vertical continue de faire défiler la page.
 */
export function orbite(element, vue, { au = () => {}, zoom = true, vertical = false } = {}) {
  let p = null;
  let bouge = 0;
  element.style.touchAction = vertical ? 'none' : 'pan-y';
  const doigts = new Map();
  let ecart = 0;
  const bas = (e) => {
    doigts.set(e.pointerId, e);
    p = { x: e.clientX, y: e.clientY };
    bouge = 0;
    ecart = 0;
  };
  const mouvement = (e) => {
    if (!p || !doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, e);
    if (doigts.size === 2 && zoom) {
      const [a, b] = [...doigts.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (ecart) vue.zoom = Math.min(4, Math.max(0.6, vue.zoom * (d / ecart)));
      ecart = d;
      au();
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    bouge += Math.abs(dx) + Math.abs(dy);
    if (bouge > 4 && !element.hasPointerCapture(e.pointerId)) element.setPointerCapture(e.pointerId);
    vue.az -= dx * 0.009;
    if (e.pointerType === 'mouse' || vertical) vue.el = Math.min(1.35, Math.max(-0.1, vue.el + dy * 0.006));
    p = { x: e.clientX, y: e.clientY };
    au();
  };
  const fin = (e) => {
    doigts.delete(e.pointerId);
    if (!doigts.size) p = null;
  };
  const touche = (e) => {
    const pas = { ArrowLeft: [0.18, 0], ArrowRight: [-0.18, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (pas) {
      vue.az += pas[0];
      vue.el = Math.min(1.35, Math.max(-0.1, vue.el + pas[1]));
    } else if (zoom && (e.key === '+' || e.key === '-')) vue.zoom = Math.min(4, Math.max(0.6, vue.zoom * (e.key === '+' ? 1.15 : 0.87)));
    else return;
    e.preventDefault();
    au();
  };
  const molette = (e) => {
    if (!zoom || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    vue.zoom = Math.min(4, Math.max(0.6, vue.zoom * Math.exp(-e.deltaY * 0.004)));
    au();
  };
  element.addEventListener('pointerdown', bas);
  element.addEventListener('pointermove', mouvement);
  element.addEventListener('pointerup', fin);
  element.addEventListener('pointercancel', fin);
  element.addEventListener('keydown', touche);
  element.addEventListener('wheel', molette, { passive: false });
  /** Vrai si le dernier appui était un déplacement et non un clic. */
  return { aBouge: () => bouge > 6, tient: () => !!p };
}
