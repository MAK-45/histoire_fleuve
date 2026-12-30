/** Une seule image à la fois, son cadre d'origine et sa légende dans la place restante. */
import { calme, h } from '../dom.js';
import { paragraphes } from './phrase.js';
import { Toile } from './pinceau.js';

export function preparerPage(v) {
  const { texte, format } = v.prise;
  const haut = texte.bas === undefined;
  const cadre = h('div.tel-jour', { style: { '--format': String(format) } }, v.boite);
  const image = h('div.tel-place', {}, cadre);
  // Comme sur le rouleau, seul le texte du livre s'écrit. Un plan muet reste muet.
  const lignes = paragraphes(v.plan, texte.parole);
  const encre = h('div.tel-encre', { style: { '--x': texte.x + '%', '--l': texte.l + '%' } }, lignes);
  const bloc = h('section.tel-page', { 'data-texte': haut ? 'haut' : 'bas' }, image, lignes.length ? encre : null);
  const pinceau = new Toile(v.scene + '/' + v.plan.id, { rangs: Math.round(18 / format), bords: () => [-0.06, 1.06] });
  return { bloc, cadre, encre, pinceau };
}

/** L'encre rejoint les mots de chaque ligne, comme sur le rouleau.
 * Mesurer avant de modifier les styles pour ne pas recalculer la page à chaque mot. */
export function ecrire(encre) {
  const mots = [...encre.querySelectorAll('span')];
  const gauche = encre.scrollLeft;
  const droite = gauche + encre.clientWidth;
  let y,
    rang = 0;
  const delais = mots.map((m) => {
    if (m.offsetLeft < gauche - 1 || m.offsetLeft >= droite - 1) return null;
    if (m.offsetTop !== y) {
      y = m.offsetTop;
      rang = 0;
    }
    return Math.min(550, 55 * rang++);
  });
  mots.forEach((m, i) => {
    m.toggleAttribute('data-ecrit', delais[i] !== null);
    m.style.animationDelay = (delais[i] ?? 0) + 'ms';
  });
}

/** Dévoile le plan quand son affiche ou son premier rendu est prêt, dans le sens du geste. */
export function peindre(cadre, pinceau, sens, fini) {
  if (calme()) {
    const id = requestAnimationFrame(fini);
    return () => cancelAnimationFrame(id);
  }
  const bache = h('canvas.tel-bache', { 'aria-hidden': 'true' });
  const g = bache.getContext('2d');
  const finesse = Math.min(1.25, devicePixelRatio);
  const w = (bache.width = Math.round(cadre.clientWidth * finesse));
  const hgt = (bache.height = Math.round(cadre.clientHeight * finesse));
  g.fillStyle = '#eee6d6';
  g.fillRect(0, 0, w, hgt);
  cadre.append(bache);
  let frame, debut;
  function dessiner(t) {
    debut ??= t;
    const part = Math.min(1, (t - debut) / 460);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#eee6d6';
    g.fillRect(0, 0, w, hgt);
    g.globalCompositeOperation = 'destination-out';
    pinceau.dessiner(g, w, hgt, (v) => Math.min(1, part * 3.5 - 2.5 * (sens > 0 ? 1 - v : v)));
    if (part < 1) frame = requestAnimationFrame(dessiner);
    else {
      bache.remove();
      frame = requestAnimationFrame(fini);
    }
  }
  frame = requestAnimationFrame(dessiner);
  return () => {
    cancelAnimationFrame(frame);
    bache.remove();
  };
}
