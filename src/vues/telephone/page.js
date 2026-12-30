/** Une seule image à la fois, son cadre d'origine et sa légende dans la place restante. */
import { calme, h } from '../dom.js';
import { paragraphes } from './phrase.js';
import { Toile } from './pinceau.js';

export function preparerPage(v, description) {
  const { texte, format } = v.prise;
  const haut = texte.bas === undefined;
  const cadre = h('div.tel-jour', { style: { '--format': String(format) } }, v.boite);
  const image = h('div.tel-place', {}, cadre);
  const lignes = paragraphes(description ? { texte: v.plan.alt } : v.plan, texte.parole);
  const encre = h('div.tel-encre', {}, lignes);
  const bloc = h('section.tel-page', { 'data-texte': haut ? 'haut' : 'bas' }, image, lignes.length ? encre : null);
  const pinceau = new Toile(v.scene + '/' + v.plan.id, { rangs: Math.round(18 / format), bords: () => [-0.06, 1.06] });
  return { bloc, cadre, encre, pinceau };
}

/** Dévoile le plan quand son affiche ou son premier rendu est prêt, dans le sens du geste. */
export function peindre(cadre, pinceau, sens) {
  if (calme()) return () => {};
  const bache = h('canvas.tel-bache', { 'aria-hidden': 'true' });
  const g = bache.getContext('2d');
  const finesse = Math.min(2, devicePixelRatio);
  const w = (bache.width = Math.round(cadre.clientWidth * finesse));
  const hgt = (bache.height = Math.round(cadre.clientHeight * finesse));
  g.fillStyle = '#eee6d6';
  g.fillRect(0, 0, w, hgt);
  cadre.append(bache);
  let frame, debut;
  function dessiner(t) {
    debut ??= t;
    const part = Math.min(1, (t - debut) / 590);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#eee6d6';
    g.fillRect(0, 0, w, hgt);
    g.globalCompositeOperation = 'destination-out';
    pinceau.dessiner(g, w, hgt, (v) => Math.min(1, part * 3.5 - 2.5 * (sens > 0 ? 1 - v : v)));
    if (part < 1) frame = requestAnimationFrame(dessiner);
    else bache.remove();
  }
  frame = requestAnimationFrame(dessiner);
  return () => {
    cancelAnimationFrame(frame);
    bache.remove();
  };
}
