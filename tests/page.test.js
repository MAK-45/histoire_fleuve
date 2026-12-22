import { test } from 'node:test';
import assert from 'node:assert/strict';
import { soigner } from '../src/vues/dom.js';

test('les légendes prennent la typographie du livre sans changer un mot', () => {
  const brut = "Il dit : « C'est l'heure ! » Qui ? Lui ; personne d'autre.";
  const mis = soigner(brut);
  assert.equal(mis, 'Il dit\u00a0: «\u00a0C’est l’heure\u202f!\u00a0» Qui\u202f? Lui\u202f; personne d’autre.');
  assert.equal(mis.replace(/[\u00a0\u202f]/g, ' ').replace(/’/g, "'"), brut);
  assert.equal(soigner(mis), mis, 'refaire le travail ne change plus rien');
});
