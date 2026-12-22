/** Proposition 1. Une image remplit l'écran ; un geste, et la suivante la recouvre. Le texte est posé dessus au pinceau. */
import { MARGE } from '../../histoire/telephone/tournage.js';
import { calme, h } from '../dom.js';
import { bande, CREME, paroles, VERMILLON } from './phrase.js';

const placer = ({ haut, bas, gauche = 7, large = 82, penche = 0 }) => ({
  ...(bas === undefined ? { top: `${haut}%` } : { bottom: `${bas}%` }),
  left: `${gauche}%`,
  'max-width': `${large}%`,
  rotate: `${penche}deg`,
});

export default {
  id: 'ecran',
  nom: 'Plein écran',
  resume: 'Une image remplit tout l’écran. Un geste, et la suivante la recouvre. Le texte est posé dessus au pinceau.',
  parPages: true,
  vue: (d) => ({ cadre: d.cadre, ajuster: d.ajuster, marge: MARGE, cadence: 60 }),

  composer({ ruban, vignettes, donnees }) {
    const lues = new Set();
    const pages = vignettes.map((v) => {
      const { place, parole } = donnees[v.plan.id].ecran;
      const textes = [v.plan.texte].flat().filter(Boolean);
      // Une parole se détache du récit : sa place, sa taille et sa couleur.
      const morceaux = parole ? textes.flatMap(paroles) : textes.map((texte) => ({ texte }));
      const phrases = morceaux.map((m, i) => {
        const dite = parole && m.parole;
        const b = bande(dite ? `« ${m.texte} »` : m.texte, { graine: `${v.scene}/${v.plan.id}/${i}`, tons: dite ? VERMILLON : CREME });
        for (const [k, x] of Object.entries(placer(dite ? parole : place))) b.element.style.setProperty(k, x);
        b.element.classList.toggle('tel-dite', !!dite);
        return b;
      });
      const page = h(
        'section.tel-page',
        {},
        v.boite,
        h(
          'div.tel-cadre',
          {},
          phrases.map((b) => b.element),
        ),
      );
      return { page, phrases };
    });
    ruban.append(...pages.map((p) => p.page));

    /** Les coups d'abord, les mots ensuite : en une demi-seconde. */
    function peindre(i) {
      if (lues.has(i)) return;
      lues.add(i);
      const { page, phrases } = pages[i];
      page.dataset.lue = '';
      if (calme()) return phrases.forEach((b) => b.regler(1));
      const debut = performance.now();
      const pas = (t) => {
        const u = Math.min(1, (t - debut) / 560);
        phrases.forEach((b, k) => b.regler(Math.min(1, Math.max(0, u * (1 + 0.4 * (phrases.length - 1)) - 0.4 * k))));
        if (u < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }
    pages.forEach(({ phrases }) => phrases.forEach((b) => b.regler(0)));

    return {
      reperes: pages.map((p) => p.page),
      maj({ y, H, places }) {
        places.forEach((q, i) => {
          if (Math.min(q.haut + q.h, y + H) - Math.max(q.haut, y) > 0.55 * H) peindre(i);
        });
      },
      liberer: () => pages.forEach(({ phrases }) => phrases.forEach((b) => b.liberer())),
    };
  },
};
