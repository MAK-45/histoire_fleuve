/** Rubrique « Téléphone » : la liste des scènes, et le rouleau peint où l'on lit en faisant défiler. */
import './telephone/telephone.css';
import { CHAPITRES, ouvrirScene } from '../histoire/livre.js';
import { h, memoire } from './dom.js';
import { affiche } from './telephone/affiches.js';
import { ouvrir } from './telephone/lecteur.js';

const connue = (scene) => CHAPITRES.some((c) => c.scenes.includes(scene));

/** Adresses : #telephone, #telephone/ch01-s03, #telephone/ch01-s03/doigts. */
export async function monter(zone, { etat, suite, encore }) {
  const s = (etat.telephone ??= { demande: null, ici: null });
  const garder = memoire.lire('rouleau');
  const [scene, plan] = (s.ici ?? garder ?? '').split('/');
  const reprise = connue(scene) && plan ? { scene, plan } : null;
  const premiere = CHAPITRES[0].scenes[0];
  const chapitres = await Promise.all(CHAPITRES.map(async (c) => ({ ...c, scenes: await Promise.all(c.scenes.map(async (id) => ({ id, ...(await ouvrirScene(id)) }))) })));
  if (!encore()) return null;
  const ou = reprise && chapitres.flatMap((c) => c.scenes).find((x) => x.id === reprise.scene);
  const lien = reprise ? `#telephone/${reprise.scene}/${reprise.plan}` : `#telephone/${premiere}`;

  const image = h('img', { alt: '' });
  affiche(reprise?.scene ?? premiere, reprise?.plan ?? chapitres[0].scenes[0].plans[0].id).then((url) => (url ? (image.src = url) : image.remove()));
  zone.append(
    h(
      'div.tel-accueil',
      {},
      h('a.tel-reprise', { href: lien, tabindex: '-1', 'aria-hidden': 'true' }, image),
      h(
        'header',
        {},
        h('h1', {}, 'Lire au téléphone'),
        h('p', {}, 'Une longue toile peinte. Fais défiler : les images s’y peignent et s’animent à mesure que tu descends.'),
        h('a.bouton.principal', { href: lien }, reprise ? `Reprendre à « ${ou.titre} »` : 'Commencer la lecture'),
      ),
      chapitres.map((c) =>
        h(
          'section',
          {},
          h('h2', {}, c.titre),
          h(
            'ol',
            {},
            c.scenes.map((x) =>
              h('li', {}, h('a', { href: `#telephone/${x.id}`, 'aria-current': x.id === reprise?.scene ? 'step' : null }, x.titre, h('small', {}, `p. ${x.plans[0].page}`))),
            ),
          ),
        ),
      ),
    ),
  );

  const demande = suite.split('/');
  if (!connue(demande[0])) return null;
  // La page s'est rechargée pendant la lecture : on reprend à l'image en cours, pas à celle de l'adresse.
  const enCours = s.demande === suite && s.ici ? s.ici.split('/') : demande;
  s.demande = suite;
  return ouvrir(zone, {
    ou: enCours,
    encore,
    au(id, p) {
      s.ici = `${id}/${p}`;
      memoire.ecrire('rouleau', s.ici);
    },
    fermer() {
      s.demande = null;
      location.hash = 'telephone';
    },
  });
}
