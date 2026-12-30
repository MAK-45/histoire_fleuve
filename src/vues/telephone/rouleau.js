/**
 * Le rouleau peint : une longue toile brute. Les images s'y peignent à mesure qu'on descend,
 * et le texte s'écrit à l'encre là où la toile reste nue.
 */
import { creerAlea } from '../../moteur/alea.js';
import { calme, h } from '../dom.js';
import { paragraphes } from './phrase.js';
import { Toile } from './pinceau.js';

const ECRU = '#eee6d6';
const TRAME = 96;
const borner = (x) => Math.min(1, Math.max(0, x));

/** Un carré de toile brute : des fils croisés, à peine visibles, qui se raccordent d'un carré à l'autre. */
export function tisser() {
  const c = document.createElement('canvas');
  c.width = c.height = TRAME * 2;
  const g = c.getContext('2d');
  const r = creerAlea('toile-ecrue');
  g.fillStyle = ECRU;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < TRAME; i++) {
    g.fillStyle = `rgb(94 74 44 / ${r.entre(0.015, 0.075).toFixed(3)})`;
    g.fillRect(i * 2, 0, 1, c.height);
    g.fillStyle = `rgb(94 74 44 / ${r.entre(0.015, 0.075).toFixed(3)})`;
    g.fillRect(0, i * 2, c.width, 1);
  }
  return c;
}

/**
 * Bords de la peinture à chaque hauteur v (de 0 à 1) : toute la largeur, sauf autour du texte, où la toile reste nue.
 * Mesurés sur le texte tel qu'il est mis en page : aucune ligne ne passe jamais sur l'image, quel que soit l'écran.
 */
function bordsAutour({ texte, mots, enHaut }, w, haut) {
  const coins = (v) => borner(1 - Math.min(v, 1 - v) / 0.09);
  if (!mots.length) return (v) => (v < 0.03 || v > 0.965 ? null : [-0.06 + 0.12 * coins(v), 1.06 - 0.1 * coins(v)]);
  const jeu = w * 0.05;
  const droite = (texte.offsetLeft + Math.max(...mots.map((m) => m.offsetLeft + m.offsetWidth)) + jeu * 1.6) / w;
  const gauche = (texte.offsetLeft + Math.min(...mots.map((m) => m.offsetLeft)) - jeu * 1.6) / w;
  const limite = enHaut ? texte.offsetTop + texte.offsetHeight + jeu : texte.offsetTop - jeu;
  // Le texte laisse de la place à droite ou à gauche : la peinture descend de ce côté.
  const aDroite = 1 - droite > gauche;
  return (v) => {
    if (v < 0.03 || v > 0.965) return null;
    const b = [-0.06 + 0.12 * coins(v), 1.06 - 0.1 * coins(v)];
    const dedans = borner(1 + (enHaut ? limite - v * haut : v * haut - limite) / (w * 0.15));
    if (aDroite) b[0] += (droite - b[0]) * dedans;
    else b[1] += (gauche - b[1]) * dedans;
    return b[1] - b[0] > 0.07 ? b : null;
  };
}

/** Une image du rouleau : la place de son texte, puis (ou d'abord) celle de l'image prévue. Dessous, la peinture va d'un bout à l'autre. */
function tendre(vignette) {
  const { plan, prise } = vignette;
  const { x, l, haut, bas, parole = false } = prise.texte;
  const enHaut = bas === undefined;
  const bache = h('canvas.tel-bache', { 'aria-hidden': 'true' });
  const lignes = paragraphes(plan, parole);
  const texte = h('div.tel-encre', { style: { '--x': `${x}cqw`, '--l': `${l}cqw`, '--bord': `${haut ?? bas}cqw` } }, lignes);
  const jour = h('div.tel-jour', { style: { '--format': String(prise.format) } });
  const reste = lignes.length ? texte : null;
  const bloc = h('section.tel-toile', { 'data-texte': enHaut ? 'haut' : 'bas' }, vignette.boite, bache, enHaut ? [reste, jour] : [jour, reste]);
  return { vignette, bloc, bache, texte, enHaut, mots: [...texte.querySelectorAll('span')], lignes: [], toile: null, fait: -1, elan: 1, tire: null };
}

export class Rouleau {
  constructor(vignettes) {
    this.trame = tisser();
    this.blocs = vignettes.map(tendre);
    this.bande = h(
      'div.tel-bande',
      {},
      this.blocs.map((b) => b.bloc),
    );
    /** Où est chaque image dans le rouleau, en pixels : [{ haut, h }]. */
    this.places = [];
  }

  /** Le motif de la toile, pour ce qui l'entoure : il se raccorde à celui des images. */
  vetir(element) {
    element.style.setProperty('--trame', `url(${this.trame.toDataURL()})`);
    element.style.setProperty('--maille', `${TRAME}px`);
  }

  mesurer() {
    this.places = this.blocs.map(({ bloc }) => ({ haut: bloc.offsetTop, h: bloc.offsetHeight }));
    this.blocs.forEach((b, i) => {
      const [w, haut] = [b.bloc.clientWidth, this.places[i].h];
      b.toile = new Toile(`${b.vignette.scene}/${b.vignette.plan.id}`, { rangs: Math.round((16 * haut) / w), bords: bordsAutour(b, w, haut) });
      b.tire = null;
      // Ligne par ligne, et dans une ligne mot après mot : jamais une phrase coupée au milieu d'une ligne.
      b.lignes = [];
      for (const m of b.mots) {
        const l = b.lignes.at(-1);
        if (l && Math.abs(l.y - m.offsetTop) < m.offsetHeight / 2) l.mots.push(m);
        else b.lignes.push({ y: m.offsetTop, mots: [m] });
      }
      for (const l of b.lignes) l.mots.forEach((m, k) => m.style.setProperty('transition-delay', `${k * 55}ms`));
    });
  }

  /** Toile brute partout, sauf là où l'on a peint : l'image vivante, dessous, paraît dans les coups. */
  peindre(b, { haut, h: H }) {
    const g = b.bache.getContext('2d');
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const w = b.bloc.clientWidth;
    const [L, M] = [Math.round(w * dpr), Math.round(H * dpr)];
    if (b.bache.width !== L || b.bache.height !== M) [b.bache.width, b.bache.height] = [L, M];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    const motif = g.createPattern(this.trame, 'repeat');
    motif.setTransform(new DOMMatrix([dpr / 2, 0, 0, dpr / 2, -b.bloc.offsetLeft * dpr, -haut * dpr]));
    g.fillStyle = motif;
    g.fillRect(0, 0, L, M);
    g.globalCompositeOperation = 'destination-out';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#000';
    // Chaque rang se peint quand il monte dans le bas de l'écran.
    b.toile.dessiner(g, w, H, (v) => borner((b.fait - v * H) / b.elan));
  }

  /** y : haut de l'écran dans le rouleau ; H : hauteur de l'écran. */
  maj(y, H) {
    this.places.forEach((q, i) => {
      const b = this.blocs[i];
      if (q.haut > y + H * 1.6 || q.haut + q.h < y - H * 0.6) {
        if (b.bache.width) b.bache.width = b.bache.height = 0;
        b.tire = null;
        return;
      }
      b.elan = H * 0.3;
      // On ne dépeint pas en remontant.
      const atteint = calme() ? Infinity : y + H * 0.97 - q.haut;
      if (atteint > b.fait) b.fait = Math.min(atteint, q.h + b.elan + 1);
      const cle = Math.round(b.fait);
      if (cle !== b.tire) {
        b.tire = cle;
        this.peindre(b, q);
      }
      const encre = y + H * 0.88 - q.haut - b.texte.offsetTop;
      for (const l of b.lignes) if (encre > l.y) for (const m of l.mots) m.dataset.ecrit = '';
      if (calme()) return;
      // La caméra monte ou descend un peu avec le doigt.
      const milieu = (q.haut + q.h / 2 - (y + H / 2)) / ((H + q.h) / 2);
      if (Math.abs(milieu) <= 1) b.vignette.vise.y = -milieu;
    });
  }
}
