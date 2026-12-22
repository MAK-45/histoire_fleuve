/** Proposition 2. Un long ruban de cases de toutes tailles, comme un manhwa : gouttières, cartouches qui débordent, bulle. */
import { calme, h } from '../dom.js';
import { cartouche, cri, paragraphe, paroles } from './phrase.js';

const cqw = (x) => `${x}cqw`;

export default {
  id: 'manhwa',
  nom: 'Manhwa',
  resume: 'Un long ruban qu’on fait glisser librement. Cases de toutes tailles, cartouches qui débordent, bulle pour les paroles.',
  parPages: false,
  // La caméra monte et descend avec le défilement : chaque case est une fenêtre sur un décor.
  vue: (d) => ({ cadre: { ampleur: 0.11, ...(d.manhwa.cadre ?? d.cadre) }, ajuster: d.ajuster, format: d.manhwa.format }),

  composer({ ruban, vignettes, donnees }) {
    const supports = [];
    const cases = vignettes.map((v) => {
      const d = donnees[v.plan.id].manhwa;
      const morceaux = [v.plan.texte].flat().filter(Boolean).flatMap(paroles);
      const boites = morceaux.map((m, i) => {
        const place = d.textes[i] ?? d.textes.at(-1);
        const graine = `${v.scene}/${v.plan.id}/${i}`;
        const s = m.parole ? cri(m.texte, { graine, vers: place.vers }) : place.nu ? null : cartouche(m.texte, { graine });
        if (s) supports.push(s);
        const e = s?.element ?? h('div.tel-phrase.tel-nu', {}, paragraphe(m.texte));
        e.style.setProperty('left', cqw(place.x));
        e.style.setProperty('width', cqw(place.l));
        // y se compte depuis le haut de la case ; négatif, le texte déborde au-dessus d'elle.
        e.style.setProperty('top', cqw(place.y));
        return e;
      });
      const image = h('div.tel-decoupe', { style: { 'clip-path': d.coupe ?? 'none' } }, v.boite);
      const bloc = h(
        'section.tel-vignette',
        {
          style: {
            '--l': cqw(d.large ?? 100),
            '--x': cqw(d.gauche ?? 0),
            '--haut': cqw(d.avant ?? 0),
            '--bas': cqw(d.apres ?? 0),
            '--format': String(d.format),
            'z-index': String(d.dessus ?? 0),
          },
          'data-cernee': !!d.cernee,
        },
        image,
        boites,
      );
      return { bloc, fond: d.fond };
    });
    const bande = h(
      'div.tel-bande-m',
      {},
      cases.map((c) => c.bloc),
    );
    ruban.append(bande);

    return {
      reperes: cases.map((c) => c.bloc),
      /** La couleur des gouttières passe d'une case à l'autre : la nuit de la chambre, la braise du désert, puis le noir. */
      mesurer(places) {
        const arrets = places.flatMap((q, i) => [
          [cases[i].fond[0], q.haut],
          [cases[i].fond.at(-1), q.haut + q.h],
        ]);
        bande.style.background = `linear-gradient(${arrets.map(([c, y]) => `${c} ${Math.round(y)}px`).join(', ')})`;
        ruban.style.background = cases.at(-1).fond.at(-1);
      },
      maj({ y, H, places }) {
        if (calme()) return;
        places.forEach((q, i) => {
          const milieu = (q.haut + q.h / 2 - (y + H / 2)) / ((H + q.h) / 2);
          if (Math.abs(milieu) <= 1) vignettes[i].vise.y = -milieu;
        });
      },
      liberer() {
        ruban.style.background = '';
        supports.forEach((s) => s.liberer());
      },
    };
  },
};
