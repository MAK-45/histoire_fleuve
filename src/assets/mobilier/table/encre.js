import tasse from '../../cuisine/tasse/encre.js';
import { ellipsoide, placer } from '../../../moteur/geo.js';

/** Table à la plume : quatre planches disjointes, pieds fuselés, tiroir entrouvert. */
export default function tableEncre(k, { tasse: avecTasse }) {
  const bois = '#b9794a';
  const clair = '#dba768';
  const A = k.alea;
  for (let i = 0; i < 4; i++) {
    const z = -0.27 + i * 0.18;
    k.planche(1.22 + A.entre(-0.018, 0.018), 0.036, 0.172, [A.entre(-0.006, 0.006), 0.742, z], clair, { veines: 3, ep: 0.005 });
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      k.barre([sx * 0.545, 0, sz * 0.292], [sx * 0.52, 0.722, sz * 0.27], [0.036, 0.07], [0.036, 0.07], bois, { veines: 2, ep: 0.005 });
    }
    k.planche(0.026, 0.1, 0.48, [sx * 0.52, 0.668, 0], bois, { veines: 1 });
  }
  k.planche(0.98, 0.1, 0.026, [0, 0.668, -0.272], bois, { veines: 2 });
  k.planche(0.29, 0.1, 0.026, [-0.35, 0.668, 0.272], bois, { veines: 1 });
  k.planche(0.29, 0.1, 0.026, [0.35, 0.668, 0.272], bois, { veines: 1 });
  // Tiroir entrouvert et son bouton.
  k.planche(0.4, 0.092, 0.024, [0, 0.665, 0.335], clair, { veines: 2 });
  k.planche(0.37, 0.012, 0.12, [0, 0.63, 0.265], bois, { veines: 0 });
  k.planche(0.012, 0.07, 0.12, [-0.18, 0.665, 0.268], bois, { veines: 0 });
  k.planche(0.012, 0.07, 0.12, [0.18, 0.665, 0.268], bois, { veines: 0 });
  k.aplat(placer(ellipsoide(0.018, 0.018, 0.014, { nu: 14, nv: 10 }), [0, 0.665, 0.358]), '#e8c15a', { materiau: 'brillant' });
  // Barre de repose-pieds.
  k.barre([-0.535, 0.14, 0], [0.535, 0.14, 0], 0.032, 0.045, bois, { veines: 1 });
  for (const s of [-1, 1]) k.barre([s * 0.541, 0.14, -0.285], [s * 0.541, 0.14, 0.285], 0.03, 0.04, bois, { veines: 1, avant: [1, 0, 0] });
  // Nœuds du bois et entailles.
  for (const [x, z] of [
    [-0.38, 0.07],
    [0.42, -0.1],
    [0.1, 0.27],
  ]) {
    for (const r of [0.012, 0.024]) {
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push([x + Math.cos(i * 0.55) * r * 1.9, 0.761, z + Math.sin(i * 0.55) * r]);
      k.trait(pts, 0.0028, { tremble: 0.001 });
    }
  }
  if (avecTasse) k.en([0.3, 0.76, 0.02], [0, -0.7, 0], () => tasse(k));
}
