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

/** Ce que l'on a regardé et accepté : scène, plan, début de la phrase, et pourquoi. Une exception qui ne sert plus se retire. */
const ADMIS = {
  'ch01-s01': [
    ['etreinte', 'le corps d', 'un corps à corps : ils se serrent l’un contre l’autre'],
    ['cri', 'le corps d', 'un corps à corps'],
    ['porte', 'le corps d', 'un corps à corps'],
    ['mort', 'le corps d', 'un corps à corps'],
  ],
  'ch01-s05': [['mains', 'le corps d', 'deux fois le même homme, en surimpression']],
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
      const admis = ADMIS[id] ?? [];
      const servis = new Set();
      for (const plan of scene.plans) {
        const p = await A.monter(id, plan);
        const noter = (qui, phrase, t) => {
          const permis = admis.find(([nom, debut]) => nom === plan.id && phrase.startsWith(debut));
          if (permis) servis.add(permis);
          else maux.push(`${plan.id}, à ${t} s : ${qui}${phrase}`);
        };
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
      const inutiles = admis.filter((x) => !servis.has(x)).map(([nom, debut]) => `${nom} : ${debut}`);
      assert.deepEqual(inutiles, [], `${id} : exception devenue inutile, à retirer`);
    });
}
