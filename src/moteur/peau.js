import * as THREE from 'three';
import { borne, V } from './geo.js';

/** Écrit les poids de peau d'une géométrie déjà placée dans la pose de construction. */
export function peser(geo, attache) {
  const pos = geo.attributes.position;
  const n = pos.count;
  const ind = new Uint16Array(n * 4);
  const pds = new Float32Array(n * 4);
  const p = V();
  for (let i = 0; i < n; i++) {
    const w = attache(p.fromBufferAttribute(pos, i));
    for (let k = 0; k < w.length / 2; k++) {
      ind[i * 4 + k] = w[k * 2];
      pds[i * 4 + k] = borne(w[k * 2 + 1]);
    }
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(ind, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(pds, 4));
  return geo;
}
