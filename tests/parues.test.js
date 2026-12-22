import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aspect, citations, pareils, transformes } from '../scripts/parues.js';
import { RACINE } from '../scripts/fiches.js';
import { creerAdn } from '../src/personnages/adn.js';
import { convoquer } from '../src/histoire/personnages.js';

test('une scène cite ses assets, sa troupe et ceux des lieux qu’elle partage', () => {
  const fichiers = {
    'src/histoire/scenes/ch01-s01.js': "import { berge } from '../berge.js';\nimport { creerAdn } from '../../personnages/adn.js';\np.poser('table'); p.acteur('lea', {});",
    'src/histoire/berge.js': "p.poser('canoe');",
  };
  const c = citations('ch01-s01', (f) => fichiers[f]);
  assert.deepEqual(
    ['table', 'lea', 'canoe', 'porte'].map((x) => c.has(x)),
    [true, true, true, false],
  );
});

test('un asset garde le même aspect d’une fois à l’autre, et une couleur changée se voit', async () => {
  const table = await aspect(RACINE, 'src/assets/mobilier/table');
  assert.ok(table[0] > 1, 'la surface peinte se mesure');
  assert.ok(pareils(table, await aspect(RACINE, 'src/assets/mobilier/table')));
  assert.ok(!pareils(table, [...table.slice(0, 3), table[3] * 1.01, ...table.slice(4)]));
  assert.ok(!pareils(table, []));
});

test('un personnage peut gagner une tenue ou évoluer plus tard ; retoucher son passé se signale', () => {
  const troupe = (change = {}) => {
    const PERSONNAGES = [
      { id: 'lea', nom: 'Léa', role: 'exemple', adn: creerAdn('exemple', { genre: 'f', tranche: 'jeune' }), tenues: { ville: { haut: 'a' } }, evolutions: [], ...change },
    ];
    return { PERSONNAGES, convoquer: (id, scene) => convoquer(id, scene, PERSONNAGES) };
  };
  const scenes = ['ch01-s01', 'ch01-s02'].map((id) => ({ id, cites: new Set(['lea']) }));
  const touchees = (change, l = scenes) => transformes(troupe(), troupe(change), l).map((m) => m.scene);
  const age = (depuis) => ({ evolutions: [{ depuis, pourquoi: 'elle vieillit', changements: { age: 40 } }] });
  assert.deepEqual(touchees({ tenues: { ville: { haut: 'a' }, pluie: { haut: 'b' } } }), []);
  assert.deepEqual(touchees(age('ch01-s03')), []);
  assert.deepEqual(touchees(age('ch01-s02')), ['ch01-s02']);
  assert.deepEqual(touchees({ tenues: { ville: { haut: 'c' } } }), ['ch01-s01', 'ch01-s02']);
  assert.deepEqual(touchees({ tenues: { ville: { haut: 'c' } } }, [{ id: 'ch01-s01', cites: new Set() }]), [], 'elle n’y paraît pas');
  assert.deepEqual(touchees({ id: 'autre' }), ['ch01-s01', 'ch01-s02'], 'elle a disparu de la troupe');
});
