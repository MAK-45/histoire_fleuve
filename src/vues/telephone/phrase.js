/** Le texte du livre écrit sur la toile. C'est toujours du vrai texte : il se sélectionne et se lit à voix haute. */
import { h, soigner } from '../dom.js';

/** Un paragraphe, mot par mot : chaque mot a sa place à l'écran, et paraît à son tour. */
const paragraphe = (texte) =>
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

/** Les paragraphes d'un plan. detacher : ce qui est dit a son paragraphe, plus grand, à l'encre rouge. */
export function paragraphes(plan, detacher) {
  const textes = [plan.texte].flat().filter(Boolean);
  if (!detacher) return textes.map(paragraphe);
  return textes.flatMap(paroles).map((m) => {
    const p = paragraphe(m.parole ? `« ${m.texte} »` : m.texte);
    p.classList.toggle('tel-dite', m.parole);
    return p;
  });
}
