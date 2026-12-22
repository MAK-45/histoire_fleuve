import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerAlea } from '../src/moteur/alea.js';

const liste = (n) => Array.from({ length: n }, (_, i) => i);

test('un mélange garde tout le monde et ne touche pas à la liste donnée', () => {
  for (const n of [0, 1, 2, 7, 15, 16, 40, 133]) {
    const avant = liste(n);
    const m = creerAlea(`essai-${n}`).melanger(avant);
    assert.deepEqual(avant, liste(n));
    assert.deepEqual(
      [...m].sort((a, b) => a - b),
      avant,
    );
  }
});

// Ces ordres sont ceux des scènes déjà parues : s'ils changent, toutes leurs touches de peinture changent de place.
test('un mélange ne dépend que de la graine, pas du navigateur ni du nombre de fois', () => {
  const attendus = {
    'tige/0': '1 8 3 5 7 2 4 6 0',
    'piece/0': '5 18 4 3 9 17 13 8 15 14 11 2 7 10 19 16 12 1 0 6',
  };
  for (const [graine, ordre] of Object.entries(attendus))
    for (let i = 0; i < 3000; i++) {
      const m = creerAlea(graine).melanger(liste(ordre.split(' ').length));
      assert.equal(m.join(' '), ordre, `fois n° ${i + 1}`);
    }
});
