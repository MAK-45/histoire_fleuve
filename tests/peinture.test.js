import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STYLES } from '../src/styles/index.js';

test('la peinture tient en place : aucune touche ne dépend de l’heure', () => {
  const { coup, fond } = STYLES.peinture.materiaux();
  for (const m of [coup, fond]) {
    assert.deepEqual(
      Object.keys(m.uniforms).filter((u) => /temps|time/i.test(u)),
      [],
    );
    assert.doesNotMatch(m.vertexShader + m.fragmentShader, /uTemps|uTime/);
  }
});
