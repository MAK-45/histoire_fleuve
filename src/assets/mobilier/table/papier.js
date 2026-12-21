import * as THREE from 'three';
import { papier, percer, rectangle } from '../../../styles/papier/kit.js';
import tasse from '../../cuisine/tasse/papier.js';

/** Table en carton : deux piètements découpés en arche, plateau à nappe dentelée, tiroir plié. */
export default function tablePapier(k, { tasse: avecTasse }) {
  const bois = papier('#c98f5c', { motif: 'bois', encre: '#9a6238', cote: 0.3 });
  const bois2 = papier('#dba877', { motif: 'bois', encre: '#b47c4d', cote: 0.3 });
  // Piètement latéral en une feuille, arche et cœur évidés.
  const cote = () => {
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0);
    s.quadraticCurveTo(-0.33, 0.06, -0.285, 0.12);
    s.quadraticCurveTo(-0.265, 0.4, -0.3, 0.725);
    s.lineTo(0.3, 0.725);
    s.quadraticCurveTo(0.265, 0.4, 0.285, 0.12);
    s.quadraticCurveTo(0.33, 0.06, 0.32, 0);
    s.lineTo(0.235, 0);
    s.quadraticCurveTo(0.215, 0.12, 0.2, 0.36);
    s.quadraticCurveTo(0.14, 0.52, 0, 0.53);
    s.quadraticCurveTo(-0.14, 0.52, -0.2, 0.36);
    s.quadraticCurveTo(-0.215, 0.12, -0.235, 0);
    s.closePath();
    const c = new THREE.Path();
    c.moveTo(0, 0.575);
    c.bezierCurveTo(-0.06, 0.62, -0.045, 0.685, 0, 0.655);
    c.bezierCurveTo(0.045, 0.685, 0.06, 0.62, 0, 0.575);
    return percer(s, [c]);
  };
  for (const s of [-1, 1]) {
    k.feuille(cote(), bois, { ep: 0.012, pos: [s * 0.5, 0, 0], rot: [0, Math.PI / 2, 0], seg: 14 });
    k.feuille(rectangle(0.56, 0.05, 0.02), bois2, { ep: 0.005, pos: [s * 0.51, 0.7, 0], rot: [0, Math.PI / 2, 0] });
    for (const z of [-0.22, 0.22]) k.attache([s * 0.515, 0.7, z], [0, (s * Math.PI) / 2, 0], 0.011);
  }
  // Traverse basse emboîtée, dont les tenons dépassent.
  k.feuille(rectangle(1.1, 0.075, 0.03), bois2, { ep: 0.01, pos: [0, 0.2, 0] });
  k.feuille(rectangle(0.98, 0.11, 0.012), bois, { ep: 0.008, pos: [0, 0.665, -0.255] });
  const facade = percer(rectangle(0.98, 0.11, 0.012), [rectangle(0.36, 0.075, 0.008)]);
  k.feuille(facade, bois, { ep: 0.008, pos: [0, 0.665, 0.255] });
  // Tiroir plié, à moitié sorti.
  k.boitePliee(0.35, 0.068, 0.2, bois2, { pos: [0, 0.664, 0.24], ep: 0.004, fond: true, dessus: false });
  k.feuille(rectangle(0.39, 0.086, 0.014), bois2, { ep: 0.006, pos: [0, 0.665, 0.345] });
  k.attache([0, 0.665, 0.349], [0, 0, 0], 0.016);
  // Plateau, nappe à bord festonné et napperon ajouré.
  k.feuille(rectangle(1.24, 0.74, 0.05), bois2, { ep: 0.012, pos: [0, 0.732, 0], rot: [-Math.PI / 2, 0, 0] });
  const nappe = new THREE.Shape();
  const [X, Z, n] = [0.36, 0.33, 9];
  nappe.moveTo(-X, -Z);
  const festonner = (x0, y0, x1, y1, m) => {
    for (let i = 0; i < m; i++) {
      const a = [x0 + ((x1 - x0) * (i + 1)) / m, y0 + ((y1 - y0) * (i + 1)) / m];
      const mi = [x0 + ((x1 - x0) * (i + 0.5)) / m, y0 + ((y1 - y0) * (i + 0.5)) / m];
      const nx = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0);
      const ny = -(x1 - x0) / Math.hypot(x1 - x0, y1 - y0);
      nappe.quadraticCurveTo(mi[0] + nx * 0.055, mi[1] + ny * 0.055, a[0], a[1]);
    }
  };
  festonner(-X, -Z, X, -Z, n);
  festonner(X, -Z, X, Z, 8);
  festonner(X, Z, -X, Z, n);
  festonner(-X, Z, -X, -Z, 8);
  const trous = [];
  for (let i = 0; i < n; i++) {
    for (const s of [-1, 1]) {
      const t = new THREE.Path();
      t.absarc(-X + ((i + 0.5) * 2 * X) / n, s * (Z - 0.004), 0.011, 0, Math.PI * 2);
      trous.push(t);
    }
  }
  percer(nappe, trous);
  k.feuille(nappe, papier('#f3e3c3', { motif: 'vichy', encre: '#d9503f', cote: 0.075 }), {
    ep: 0.003,
    pos: [0, 0.7405, 0],
    rot: [-Math.PI / 2, 0, 0],
    seg: 5,
    maille: 0.07,
    plier: (p) => {
      // Le bout de la nappe retombe devant et derrière le plateau.
      const d = Math.abs(p.y) - 0.368;
      if (d > 0) {
        p.y = Math.sign(p.y) * (0.368 + d * 0.15);
        p.z -= d;
      }
      p.z += 0.0015 * Math.sin(p.x * 40);
    },
  });
  if (avecTasse) k.en([0.17, 0.744, 0.05], [0, -0.6, 0], 1.12, () => tasse(k));
}
