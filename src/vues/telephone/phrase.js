/**
 * Le texte du livre posé sur l'image. C'est toujours du vrai texte : il se sélectionne et se lit à voix haute.
 * Ce qui le porte (bande peinte, cartouche, bulle) est dessiné derrière lui, à sa mesure, et se redessine s'il change de taille.
 */
import { creerAlea } from '../../moteur/alea.js';
import { h, soigner } from '../dom.js';
import { poser, preparer } from './pinceau.js';

export const CREME = ['#f6eedd', '#f1e7d2', '#fbf5e8', '#ece0c8', '#f4ebd8'];
export const VERMILLON = ['#c5371f', '#d0432a', '#b52f1a', '#cb3c23', '#bd331d'];
const ENCRE = '#1d1826';

/** Un paragraphe, mot par mot : chaque mot a sa place à l'écran, et peut paraître à son tour. */
export const paragraphe = (texte) =>
  h(
    'p',
    {},
    soigner(texte)
      .split(' ')
      .flatMap((mot, i) => [i ? ' ' : null, h('span', {}, mot)]),
  );

/** Sépare le récit des paroles : « … » devient une parole, sans ses guillemets. Aucun mot ne change ni ne se déplace. */
export const paroles = (texte) =>
  texte
    .split(/(«[^»]*»)/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith('«') ? { parole: true, texte: t.slice(1, -1).trim() } : { parole: false, texte: t }));

/** Lignes du texte tel qu'il est mis en page : [{ x, y, l, h }]. offsetLeft ignore les rotations, contrairement à getClientRects. */
function lignesDe(element) {
  const lignes = [];
  for (const m of element.querySelectorAll('p > span')) {
    const y = m.offsetTop;
    const ligne = lignes.find((q) => Math.abs(q.y - y) < m.offsetHeight / 2);
    const [x0, x1] = [m.offsetLeft, m.offsetLeft + m.offsetWidth];
    if (!ligne) lignes.push({ x: x0, y, l: x1 - x0, h: m.offsetHeight });
    else {
      const fin = Math.max(ligne.x + ligne.l, x1);
      ligne.x = Math.min(ligne.x, x0);
      ligne.l = fin - ligne.x;
    }
  }
  return lignes;
}

/**
 * Un texte et son support. dessiner(g, { w, h, lignes }, part) peint le support dans un canvas qui dépasse le texte de `marge` pixels ;
 * l'origine est le coin du texte. Renvoie { element, regler(part), liberer() }.
 */
function habiller(classe, textes, dessiner, marge) {
  const toile = h('canvas', { 'aria-hidden': 'true' });
  const element = h(`div.tel-phrase.${classe}`, { style: { '--debord': `${marge}px` } }, toile, textes.map(paragraphe));
  const g = toile.getContext('2d');
  let part = 1;
  const peindre = () => {
    const [w, haut] = [element.offsetWidth, element.offsetHeight];
    if (!w || !haut) return;
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    toile.width = Math.round((w + 2 * marge) * dpr);
    toile.height = Math.round((haut + 2 * marge) * dpr);
    g.setTransform(dpr, 0, 0, dpr, marge * dpr, marge * dpr);
    dessiner(g, { w, h: haut, lignes: lignesDe(element) }, part);
  };
  const mesureur = new ResizeObserver(peindre);
  mesureur.observe(element);
  // La police du livre arrive parfois après la première mesure.
  document.fonts?.ready.then(peindre);
  return {
    element,
    regler(p) {
      part = p;
      peindre();
    },
    liberer: () => mesureur.disconnect(),
  };
}

/** Un coup de pinceau par ligne, un peu plus large que les mots. */
export function bande(textes, { graine, tons = CREME }) {
  const r = creerAlea(`bande/${graine}`);
  const coups = Array.from({ length: 14 }, (_, i) => ({ poils: preparer(r, 11), sens: i % 2 ? -1 : 1, pente: r.entre(-0.008, 0.012), jeu: r.entre(0, 9) }));
  return habiller(
    'tel-bande',
    [textes].flat(),
    (g, { w, lignes }, part) => {
      lignes.forEach((q, i) => {
        const c = coups[i % coups.length];
        const p = Math.min(1, Math.max(0, part * (lignes.length * 0.55 + 0.45) - i * 0.55));
        g.save();
        if (c.sens < 0) {
          g.translate(w, 0);
          g.scale(-1, 1);
        }
        const x = c.sens < 0 ? w - q.x - q.l : q.x;
        poser(g, c.poils, { x: x - 15 - c.jeu, y: q.y + q.h / 2, l: q.l + 32 + 2 * c.jeu, e: q.h * 1.16, angle: c.pente * c.sens, part: p, depart: 12, fin: 20, couleurs: tons });
        g.restore();
      });
    },
    40,
  );
}

/** Ferme un contour, le cerne d'encre puis le remplit : ce que deux formes ont en commun ne garde aucun trait. */
function cerner(g, formes, fond, trait) {
  g.lineJoin = 'round';
  g.strokeStyle = ENCRE;
  g.lineWidth = trait * 2;
  g.fillStyle = fond;
  const chemins = formes.map((points) => {
    const c = new Path2D();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    return c;
  });
  chemins.forEach((c) => g.stroke(c));
  chemins.forEach((c) => g.fill(c));
}

/** Cartouche de récit : un papier un peu de travers, cerné d'encre, à la mesure des lignes. */
export function cartouche(textes, { graine }) {
  const r = creerAlea(`cartouche/${graine}`);
  const jeu = Array.from({ length: 8 }, () => r.entre(-2.4, 2.4));
  return habiller(
    'tel-cartouche',
    [textes].flat(),
    (g, { h: haut, lignes }) => {
      const [x0, x1] = [Math.min(...lignes.map((q) => q.x)) - 13, Math.max(...lignes.map((q) => q.x + q.l)) + 13];
      const [y0, y1] = [-8, haut + 8];
      const coins = [
        [x0 + jeu[0], y0 + jeu[1]],
        [x1 + jeu[2], y0 + jeu[3]],
        [x1 + jeu[4], y1 + jeu[5]],
        [x0 + jeu[6], y1 + jeu[7]],
      ];
      cerner(g, [coins], CREME[0], 2.2);
    },
    22,
  );
}

/**
 * Bulle d'un cri : un éclat hérissé, et une longue pointe vers la bouche.
 * vers : [x, y] de la bouche, en fractions de la bulle (0,5 et 1,4 : au milieu, sous elle).
 */
export function cri(textes, { graine, vers = [0.5, 1.5] }) {
  const r = creerAlea(`cri/${graine}`);
  const N = 20;
  const pointes = Array.from({ length: N }, () => [r.entre(0.95, 1.04), r.entre(1.18, 1.4)]);
  return habiller(
    'tel-cri',
    [textes].flat(),
    (g, { w, h: haut, lignes }) => {
      const large = Math.max(...lignes.map((q) => q.l));
      const [cx, cy] = [w / 2, haut / 2];
      // L'éclat contient le rectangle du texte.
      const [rx, ry] = [large * 0.64, haut * 0.76];
      const eclat = pointes.flatMap(([creux, bout], i) => {
        const [a, b] = [(i / N) * Math.PI * 2, ((i + 0.5) / N) * Math.PI * 2];
        return [
          [cx + Math.cos(a) * rx * creux, cy + Math.sin(a) * ry * creux],
          [cx + Math.cos(b) * rx * bout, cy + Math.sin(b) * ry * bout],
        ];
      });
      const [bx, by] = [vers[0] * w, vers[1] * haut];
      const a = Math.atan2(by - cy, bx - cx);
      const pied = Math.min(rx, ry) * 0.34;
      const base = [cx + Math.cos(a) * rx * 0.62, cy + Math.sin(a) * ry * 0.62];
      const pointe = [
        [base[0] - Math.sin(a) * pied, base[1] + Math.cos(a) * pied],
        [bx, by],
        [base[0] + Math.sin(a) * pied, base[1] - Math.cos(a) * pied],
      ];
      cerner(g, [eclat, pointe], '#fffdf6', 2.4);
    },
    160,
  );
}
