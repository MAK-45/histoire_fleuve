import * as THREE from 'three';
import { forme, papier, percer, rectangle } from '../../../styles/papier/kit.js';
import { drape, LIT } from './gabarit.js';
import { deformer } from '../../../moteur/geo.js';

/** Lit pop-up : tête et pied chantournés, matelas en boîte pliée, couverture de papier imprimé plissée en éventail. */
export default function litPapier(k) {
  const bois = papier('#b97f50', { motif: 'bois', encre: '#8a5531', cote: 0.34 });
  const bois2 = papier('#d49e6c', { motif: 'bois', encre: '#ad7547', cote: 0.34 });
  const { p } = LIT;
  const zT = -p / 2 - 0.02;
  const zP = p / 2 + 0.05;
  const etoile = (x, y, r) => {
    const t = new THREE.Path();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const q = i % 2 ? r * 0.45 : r;
      if (i === 0) t.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      else t.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    t.closePath();
    return t;
  };
  const lune = new THREE.Path();
  lune.absarc(0, 0.88, 0.085, 0.9, 5.4, false);
  lune.absarc(0.045, 0.9, 0.066, 5.0, 1.25, true);
  lune.closePath();
  // Tête : deux feuilles superposées, la plus grande derrière, percées d'une lune et d'étoiles.
  const tete = (m) => {
    const s = new THREE.Shape();
    s.moveTo(-0.78, 0);
    s.lineTo(-0.78, 0.8 + m);
    s.quadraticCurveTo(-0.76, 0.93 + m, -0.62, 0.9 + m);
    s.quadraticCurveTo(-0.45, 0.88 + m, -0.36, 1.0 + m);
    s.quadraticCurveTo(-0.2, 1.14 + m, 0, 1.13 + m);
    s.quadraticCurveTo(0.2, 1.14 + m, 0.36, 1.0 + m);
    s.quadraticCurveTo(0.45, 0.88 + m, 0.62, 0.9 + m);
    s.quadraticCurveTo(0.76, 0.93 + m, 0.78, 0.8 + m);
    s.lineTo(0.78, 0);
    s.lineTo(0.68, 0);
    s.quadraticCurveTo(0.66, 0.22, 0.5, 0.24);
    s.lineTo(-0.5, 0.24);
    s.quadraticCurveTo(-0.66, 0.22, -0.68, 0);
    s.closePath();
    return s;
  };
  k.feuille(tete(0.03), bois, { ep: 0.012, pos: [0, 0, zT - 0.03], seg: 12 });
  k.feuille(percer(tete(-0.03), [lune, etoile(-0.3, 0.84, 0.045), etoile(0.32, 0.8, 0.05), etoile(-0.5, 0.74, 0.034), etoile(0.5, 0.7, 0.03), etoile(0.2, 0.98, 0.028)]), bois2, {
    ep: 0.012,
    pos: [0, 0, zT],
    seg: 12,
  });
  k.feuille(rectangle(1.14, 0.36, 0.02), '#f6d98b', { ep: 0.004, pos: [0, 0.72, zT - 0.018] });
  k.feuille(rectangle(0.56, 0.2, 0.02), '#f6d98b', { ep: 0.004, pos: [0, 0.95, zT - 0.016] });
  const pied = (m) =>
    forme(
      [
        [-0.78, 0],
        [-0.78, 0.42 + m],
        [-0.7, 0.5 + m],
        [-0.45, 0.47 + m],
        [0, 0.56 + m],
        [0.45, 0.47 + m],
        [0.7, 0.5 + m],
        [0.78, 0.42 + m],
        [0.78, 0],
        [0.69, 0],
        [0.64, 0.18],
        [0.45, 0.22],
        [-0.45, 0.22],
        [-0.64, 0.18],
        [-0.69, 0],
      ],
      false,
    );
  k.feuille(pied(0), bois, { ep: 0.012, pos: [0, 0, zP] });
  k.feuille(rectangle(1.2, 0.15, 0.05), bois2, { ep: 0.006, pos: [0, 0.36, zP + 0.01] });
  for (const s of [-1, 1]) {
    k.attache([s * 0.52, 0.36, zP + 0.013], [0, 0, 0], 0.017);
    k.attache([s * 0.7, 0.3, zT + 0.007], [0, 0, 0], 0.017);
    k.feuille(rectangle(p + 0.1, 0.16, 0.02), bois2, { ep: 0.01, pos: [s * 0.735, 0.28, 0.015], rot: [0, Math.PI / 2, 0] });
  }
  k.boitePliee(1.4, 0.2, p - 0.02, '#f7eedb', { pos: [0, 0.4, 0], ep: 0.005 });
  // Oreillers : trois feuilles bombées cousues en tirets.
  for (const s of [-1, 1]) {
    k.en([s * 0.345, 0.6, -0.71], [0.42, s * -0.07, s * 0.04], () => {
      const bomber = (f) => (q) => (q.z += f * (1 - (q.x / 0.36) ** 2) * (1 - (q.y / 0.26) ** 2));
      k.feuille(rectangle(0.62, 0.42, 0.06), '#fffaf0', { ep: 0.004, rot: [-Math.PI / 2, 0, 0], plier: bomber(-0.05), maille: 0.07 });
      k.feuille(rectangle(0.62, 0.42, 0.06), '#fffaf0', { ep: 0.004, pos: [0, 0.006, 0], rot: [-Math.PI / 2, 0, 0], plier: bomber(0.075), maille: 0.07 });
      k.feuille(rectangle(0.47, 0.28, 0.05), papier('#fdf3df', { motif: 'croisillons', encre: '#e2a08a', cote: 0.12 }), {
        ep: 0.003,
        pos: [0, 0.014, 0],
        rot: [-Math.PI / 2, 0, 0],
        plier: bomber(0.075),
        maille: 0.07,
      });
    });
  }
  // Couverture en papier imprimé : dessus tendu, pans plissés en accordéon.
  const plis = (o, mat, ep) => {
    const g = drape({ nu: 110, nv: 60, r: 0.045, ...o });
    deformer(
      g,
      (q, n) => {
        const cote = Math.max(0, Math.abs(n.x) - 0.5) * 2;
        if (cote > 0) q.x += Math.sign(q.x) * (Math.abs(((q.z * 11) % 2) + (q.z < 0 ? 2 : 0) - 1) - 0.5) * 0.02 * cote;
      },
      { normales: false },
    );
    g.computeVertexNormals();
    const d = g.clone();
    deformer(d, (q, n) => q.addScaledVector(n, -ep), { normales: false });
    k.poser(g, mat);
    k.poser(d, papier('#fdf8ec'), { piece: false });
  };
  plis(
    { l: 1.56, y: 0.525, z0: -0.38, z1: p / 2 + 0.02, tombe: 0.24, tombePied: 0.1, gonfle: 0.022, onde: 0 },
    papier('#3d7f9a', { motif: 'croisillons', encre: '#f6d98b', cote: 0.19 }),
    0.005,
  );
  plis(
    { l: 1.585, y: 0.538, z0: -0.46, z1: -0.2, tombe: 0.2, gonfle: 0.022, onde: 0, pied: false, nv: 10 },
    papier('#fffaf0', { motif: 'rayures', encre: '#e2604c', cote: 0.07 }),
    0.004,
  );
}
