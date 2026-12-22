/** Lecture au format téléphone : quatre propositions à comparer sur les premières images du livre. */
import './telephone/telephone.css';
import { h } from './dom.js';
import { affiche, ouvrir, PROPOSITIONS } from './telephone/lecteur.js';

export async function monter(zone, { etat, suite, encore }) {
  const s = (etat.telephone ??= { rang: 0 });
  zone.append(
    h(
      'header.ouverture',
      {},
      h('h1', {}, 'Lire au téléphone'),
      h(
        'p',
        {},
        'Quatre façons de lire les huit premières images, en faisant défiler. Ouvre-les, puis dis-moi le numéro que tu préfères. Tu peux aussi mélanger : le défilement de l’une avec le texte d’une autre.',
      ),
    ),
    h(
      'ul.tel-propositions',
      {},
      PROPOSITIONS.map((p, i) => {
        const vue = affiche(`apercus/${p.id}`);
        return h(
          'li',
          {},
          h(
            'a',
            { href: `#telephone/${i + 1}`, onclick: () => (s.rang = 0) },
            h('span.tel-apercu', { 'aria-hidden': 'true' }, vue ? h('img', { src: vue, alt: '' }) : null),
            h('strong', {}, `${i + 1}. ${p.nom}`),
            h('span', {}, p.resume),
          ),
        );
      }),
    ),
  );
  const numero = Number(suite) - 1;
  if (!PROPOSITIONS[numero]) return null;
  return ouvrir(zone, {
    etat: s,
    numero,
    encore,
    fermer: () => (location.hash = 'telephone'),
    // Changer de proposition sans quitter la lecture : l'adresse suit, la page ne se recharge pas.
    changer(n) {
      try {
        history.replaceState(null, '', `#telephone/${n + 1}`);
      } catch {
        /* Page dans un cadre qui refuse de changer d'adresse : la lecture n'en dépend pas. */
      }
    },
  });
}
