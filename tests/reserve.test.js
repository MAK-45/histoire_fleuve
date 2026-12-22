import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Reserve } from '../src/moteur/reserve.js';

test('ce qui sert reste, ce qui ne sert plus laisse la place au-delà du nombre permis', () => {
  const detruits = [];
  const r = new Reserve(2, (x) => detruits.push(x));
  let faits = 0;
  const prendre = (cle) => r.prendre(cle, () => (faits++, cle));
  prendre('a');
  prendre('a');
  assert.equal(faits, 1, 'une seule fabrication pour deux prises');
  for (const cle of ['b', 'c', 'd']) prendre(cle);
  for (const cle of ['b', 'c', 'd']) r.rendre(cle);
  assert.deepEqual(detruits, ['b'], 'le plus ancien des trois inutilisés');
  r.rendre('a');
  assert.deepEqual(detruits, ['b'], '« a » sert encore à quelqu’un');
  prendre('c');
  r.rendre('a');
  assert.deepEqual(detruits, ['b'], 'deux places libres suffisent pour « a » et « d »');
  r.rendre('c');
  assert.deepEqual(detruits, ['b', 'a'], '« c » vient de servir : c’est « a » qui part');
  prendre('b');
  assert.equal(faits, 5, 'une chose détruite se refait à la demande');
});

test('une fabrication ratée ne reste pas en réserve', async () => {
  const r = new Reserve(2, () => {});
  await assert.rejects(r.prendre('x', () => Promise.reject(new Error('raté'))));
  assert.equal(await r.prendre('x', () => Promise.resolve('réussi')), 'réussi');
});
