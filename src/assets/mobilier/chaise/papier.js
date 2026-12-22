import * as THREE from 'three';
import { forme, percer, papier, rectangle } from '../../../styles/papier/kit.js';

/** Chaise en carton découpé : deux profils entiers glissés dans l'assise, dossier ajouré d'un cœur, coussin en strates. */
export default function chaisePapier(k) {
  const bois = papier('#c98f5c', { motif: 'bois', encre: '#9a6238', cote: 0.24 });
  const bois2 = papier('#dba877', { motif: 'bois', encre: '#b47c4d', cote: 0.24 });
  // Profil complet : pied avant, pied arrière et montant de dossier d'un seul tenant.
  const profil = () => {
    const s = new THREE.Shape();
    s.moveTo(0.21, 0);
    s.lineTo(0.175, 0);
    s.quadraticCurveTo(0.16, 0.2, 0.135, 0.3);
    s.quadraticCurveTo(0.0, 0.42, -0.135, 0.3);
    s.quadraticCurveTo(-0.17, 0.2, -0.215, 0);
    s.lineTo(-0.255, 0);
    s.quadraticCurveTo(-0.215, 0.25, -0.205, 0.45);
    s.quadraticCurveTo(-0.21, 0.72, -0.275, 0.93);
    s.quadraticCurveTo(-0.262, 0.962, -0.232, 0.945);
    s.quadraticCurveTo(-0.172, 0.75, -0.165, 0.485);
    s.lineTo(0.18, 0.485);
    s.quadraticCurveTo(0.2, 0.47, 0.195, 0.43);
    s.quadraticCurveTo(0.2, 0.2, 0.21, 0);
    return s;
  };
  for (const s of [-1, 1]) {
    k.feuille(profil(), bois, { ep: 0.011, pos: [s * 0.185, 0, 0], rot: [0, -Math.PI / 2, 0], seg: 14 });
    // Renfort extérieur, plus petit, décalé d'une épaisseur.
    const r = new THREE.Shape();
    r.moveTo(0.165, 0.44);
    r.quadraticCurveTo(0.0, 0.5, -0.165, 0.44);
    r.quadraticCurveTo(-0.12, 0.38, 0.0, 0.385);
    r.quadraticCurveTo(0.12, 0.38, 0.165, 0.44);
    k.feuille(r, bois2, { ep: 0.005, pos: [s * 0.1945, 0, 0], rot: [0, -Math.PI / 2, 0] });
    for (const z of [-0.12, 0, 0.12]) k.attache([s * 0.198, 0.425, z], [0, (s * Math.PI) / 2, 0], 0.009);
  }
  // Assise avec ses deux languettes rabattues.
  k.feuille(rectangle(0.44, 0.42, 0.03), bois2, { ep: 0.01, pos: [0, 0.478, 0], rot: [-Math.PI / 2, 0, 0] });
  k.feuille(rectangle(0.36, 0.055, 0.02), bois2, { ep: 0.005, pos: [0, 0.445, 0.203], rot: [0.05, 0, 0] });
  k.feuille(rectangle(0.355, 0.03, 0.012), bois, { ep: 0.006, pos: [0, 0.2, 0.17] });
  k.feuille(rectangle(0.355, 0.03, 0.012), bois, { ep: 0.006, pos: [0, 0.2, -0.205] });
  // Dossier d'une pièce, ajouré, légèrement cintré.
  const dos = forme(
    [
      [-0.2, 0],
      [-0.21, 0.15],
      [-0.19, 0.29],
      [-0.1, 0.345],
      [0, 0.36],
      [0.1, 0.345],
      [0.19, 0.29],
      [0.21, 0.15],
      [0.2, 0],
      [0.1, 0.018],
      [0, 0.026],
      [-0.1, 0.018],
    ],
    true,
  );
  const coeur = new THREE.Path();
  coeur.moveTo(0, 0.12);
  coeur.bezierCurveTo(-0.07, 0.17, -0.055, 0.245, 0, 0.21);
  coeur.bezierCurveTo(0.055, 0.245, 0.07, 0.17, 0, 0.12);
  const fente = (x) => {
    const f = new THREE.Path();
    f.moveTo(x - 0.012, 0.075);
    f.quadraticCurveTo(x, 0.055, x + 0.012, 0.075);
    f.lineTo(x + 0.012, 0.23);
    f.quadraticCurveTo(x, 0.25, x - 0.012, 0.23);
    f.closePath();
    return f;
  };
  percer(dos, [coeur, fente(-0.125), fente(0.125)]);
  k.feuille(dos, bois2, { ep: 0.009, pos: [0, 0.59, -0.198], rot: [-0.2, 0, 0], seg: 12, plier: (p) => (p.z += 0.45 * p.x * p.x), maille: 0.04 });
  // Coussin : quatre strates de plus en plus petites, comme une carte en relief, et sa couture imprimée.
  const rouge = papier('#d9503f', { motif: 'pois', encre: '#f7d9a8', cote: 0.075 });
  const strates = [
    [0.4, '#a93426'],
    [0.385, rouge],
    [0.33, '#e2604c'],
    [0.25, rouge],
    [0.15, '#ef8268'],
  ];
  strates.forEach(([c, m], i) => {
    k.feuille(rectangle(c, c * 0.95, c * 0.24), m, {
      ep: 0.006,
      pos: [0, 0.489 + i * 0.0125, 0.012],
      rot: [-Math.PI / 2, 0, i * 0.02 - 0.03],
      plier: (p) => (p.z -= 0.2 * (p.x * p.x + p.y * p.y) * (i ? 1 : -0.3)),
      maille: 0.05,
    });
  });
  for (const s of [-1, 1]) {
    k.bande(
      [
        [s * 0.17, 0.497, -0.16],
        [s * 0.205, 0.515, -0.19],
        [s * 0.235, 0.5, -0.2],
        [s * 0.225, 0.47, -0.195],
        [s * 0.23, 0.42, -0.19],
        [s * 0.245, 0.38, -0.185],
      ],
      0.016,
      '#a93426',
      { ep: 0.002, haut: [0, 0.2, 1] },
    );
  }
}
