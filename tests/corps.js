/**
 * Les bras et les mains de tout le livre : rien d'impossible, à aucun moment, dans aucune scène ni dans les planches d'essai des gestes.
 * Le travail est partagé entre deux fichiers, corps-1 et corps-2, qui tournent ensemble.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { atelier } from '../scripts/atelier.js';
import { RACINE } from '../scripts/fiches.js';

/** Ce que l'on a regardé et accepté : scène, plan, début de la phrase, et pourquoi. */
const ADMIS = {
  'ch01-s01': [
    ['etreinte', 'le corps de', 'un corps à corps : ils se serrent l’un contre l’autre'],
    ['cri', 'le corps de', 'un corps à corps'],
    ['porte', 'le corps de', 'un corps à corps'],
    ['mort', 'le corps de', 'un corps à corps'],
    ['*', 'les doigts de la main droite entrent', 'ses doigts s’enfoncent dans la manche'],
  ],
  'ch01-s05': [['mains', 'le corps de', 'deux fois le même homme, en surimpression']],
  'ch01-s07': [['trieste', '', 'il se débat, à demi couché sur ses bras']],
  'ch03-s07': [['court', 'la main', 'un bras jeté en l’air dans la course, qui ne tient rien']],
  'ch03-s11': [
    ['religions', 'les doigts', 'les doigts dans les plis du pagne'],
    ['monde', '', 'la même attitude que ch01-s07'],
  ],
};
const INSTANTS = [0, 1.3, 2.9];
const COTES = { l: 'gauche', r: 'droite' };

/** Surveille une scène sur `parts`, à partir de la `rang`-ième. */
export function surveiller(rang, parts) {
  let A;
  before(async () => (A = await atelier()));
  after(() => A?.fermer());
  const scenes = readdirSync(join(RACINE, 'src/histoire/scenes'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => f.slice(0, -3))
    .sort();
  for (const id of scenes.filter((_, i) => i % parts === rang))
    test(`${id} : bras et mains tiennent debout`, async () => {
      const scene = await A.lireScene(id);
      const maux = [];
      for (const plan of scene.plans) {
        const p = await A.monter(id, plan);
        const admis = (ADMIS[id] ?? []).filter(([nom]) => nom === plan.id || nom === '*').map(([, debut]) => debut);
        const noter = (qui, phrase, t) => admis.some((debut) => phrase.startsWith(debut)) || maux.push(`${plan.id}, à ${t} s : ${qui}${phrase}`);
        let avant = 0;
        for (const t of INSTANTS) {
          A.avancer(p, avant, t, 0.2);
          avant = t;
          const { mains, corps } = A.controler(p);
          for (const m of mains) if (m.visible && m.taille > 0.02) for (const x of m.maux) noter(`${m.qui}, main ${COTES[m.cote]} : `, x, t);
          for (const x of corps) noter('', x, t);
        }
        p.liberer();
      }
      assert.deepEqual(maux, [], `npm run mains -- ${id} dit comment y remédier (skill tenir-et-toucher)`);
    });
}
