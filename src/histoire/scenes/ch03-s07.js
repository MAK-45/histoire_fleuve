/** Chapitre 3, p. 13. Burton court droit devant lui, en hurlant, le cylindre dans les jambes. */
import * as THREE from 'three';
import { tendre } from '../../personnages/prises.js';
import { attacher, GENS, plaine, semerGens } from '../plaine.js';
import { TERREUR } from './ch03-s05.js';

/** Il court en rond sur place : c'est la plaine qui tourne sous ses pieds, sans couture. Rayon du cercle, en mètres. */
const R = 15;
const VITESSE = 4.6;
const CRI = {
  'bouche.ouverte': 0.55,
  'bouche.triste': 0.3,
  'oeilG.grand': 0.9,
  'oeilD.grand': 0.9,
  'sourcilG.interne': 1,
  'sourcilD.interne': 1,
  'cou.tendu': 0.6,
};

/**
 * Burton à l'origine, courant vers +Z ; le monde tourne autour de (-R, 0, 0).
 * pres : ceux qu'il croise, [qui, geste, angle sur le cercle, écart au passage, rot, expression].
 */
async function course(p, { pres = [], bras = true, ballant = true, foule = {}, ...decor } = {}) {
  const monde = new THREE.Group();
  monde.position.set(-R, 0, 0);
  p.scene.add(monde);
  plaine(p, {
    vues: [
      [0, 3.3],
      [Math.PI, 3.3],
    ],
    dans: monde,
    gazon: { centre: [R, 0] },
    vers: [0, 0.9, 0],
    rayon: 2.6,
    ...decor,
  });
  p.action((t) => (monde.rotation.y = (t * VITESSE) / R));
  const a = await p.acteur('triestin', { geste: 'sprint' });
  a.exprimer(CRI);
  a.regarder([0, 1.5, 6], { tete: 0.5 });
  if (bras) {
    const [g, d] = [new THREE.Vector3(), new THREE.Vector3()];
    p.action((t) => {
      const u = t * 7;
      g.set(0.44 + 0.08 * Math.sin(u * 0.7), 1.54 + 0.26 * Math.sin(u), 0.4 + 0.16 * Math.cos(u));
      d.set(-0.44 - 0.08 * Math.sin(u * 0.6), 1.54 + 0.26 * Math.sin(u + 2.4), 0.4 + 0.16 * Math.cos(u + 2.4));
    });
    a.saisir('l', tendre({ point: g, main: 'ouverte', coude: [0.8, -0.9, -0.1] }));
    a.saisir('r', tendre({ point: d, main: 'ouverte', coude: [-0.8, -0.9, -0.1] }));
  }
  attacher(p, a, ballant ? { ballant: (t) => 0.5 * Math.sin(t * 9) + 0.2 * Math.sin(t * 5.3) } : {});
  for (const [qui, geste, angle, ecart, rot, expression] of pres) {
    const r = R + ecart;
    const b = await p.acteur(qui, { geste, dans: monde, pos: [r * Math.cos(angle), 0, r * Math.sin(angle)], rot: rot - angle, expression });
    const { cylindre, bracelet } = attacher(p, b, { fin: false });
    // Loin derrière ou de l'autre côté du cercle, on ne le voit pas : inutile de le peindre.
    p.action((t) => {
      const e = Math.atan2(Math.sin(angle - (t * VITESSE) / R), Math.cos(angle - (t * VITESSE) / R));
      b.objet.visible = cylindre.visible = bracelet.visible = e > -0.5 && e < 1.6;
    });
  }
  return {
    a,
    monde,
    /** La foule, une fois la caméra placée : partout, sauf sur son passage. */
    async semer() {
      // Le monde tourne : chacun passera au plus près de la caméra en gardant sa distance au centre.
      const rayon = Math.hypot(p.camera.position.x + R, p.camera.position.z);
      const vides = Array.from({ length: 40 }, (_, i) => [R * Math.cos((i / 40) * Math.PI * 2), R * Math.sin((i / 40) * Math.PI * 2), 1.9]);
      const distance = (x, z) => Math.abs(Math.hypot(x, z) - rayon);
      await semerGens(p, { dans: monde, distance, zone: [-34, 34, -34, 34], pas: 3.7, poses: TERREUR, cylindres: true, vides, paliers: [0, 6, 11], ...foule });
    },
  };
}

export default {
  titre: 'La fuite',
  rangs: [['fuite'], ['court'], ['non', 'cylindre']],
  plans: [
    {
      id: 'fuite',
      nom: 'Droit devant lui',
      format: 1.8,
      cadence: 60,
      page: 13,
      alt: 'Le ciel est vide. Burton s’enfuit à toutes jambes au milieu de la foule qui hurle, le cylindre volant à son poignet.',
      async tourner(p) {
        const { semer } = await course(p, { bras: false });
        p.cadrer({ de: [-3.6, 1.3, 3.1], vers: [0.3, 0.98, 0.1], focale: 38, derive: [0.3, 0.1, 0.3] });
        await semer();
      },
    },
    {
      id: 'court',
      nom: 'À travers la foule',
      format: 1.8,
      cadence: 60,
      page: 13,
      alt: 'De dos, il fonce entre les gens, contourne les uns, frôle les autres, saute par-dessus ceux qui roulent dans l’herbe.',
      async tourner(p) {
        const pres = [
          [GENS.brun, 'debout', 0.35, 0.75, Math.PI, 'peur'],
          [GENS.coreen, 'platVentre', 1.35, 0.1, 1.5, 'douleur'],
          [GENS.blonde, 'debout', 2.3, -0.7, Math.PI, 'cri'],
          [GENS.menue, 'allonge', 3.4, 0, 1.4, 'peur'],
          [GENS.noire, 'implorer', 4.6, 0.95, 2.8, 'cri'],
        ];
        const { a, semer } = await course(p, { pres, rayon: 4 });
        // Il s'écarte de ceux qui sont debout et bondit au-dessus de ceux qui sont couchés.
        p.action((t) => {
          const u = (t * VITESSE) / R;
          let [dx, dy] = [0, 0];
          for (const [, geste, angle, ecart] of pres) {
            const e = ((((angle - u + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
            const f = Math.exp(-((e * R) ** 2) / 1.6);
            if (geste === 'platVentre' || geste === 'allonge') dy += 0.42 * f;
            else dx -= 0.22 * Math.sign(ecart) * f;
          }
          a.objet.position.set(dx, dy, 0);
          a.objet.rotation.y = 0;
        });
        p.cadrer({ de: [1.4, 1.95, -3.9], vers: [-0.1, 1.05, 2], focale: 34, derive: [0.4, 0.1, 0] });
        await semer();
      },
    },
    {
      id: 'non',
      nom: 'Non !',
      format: 1.1,
      page: 13,
      alt: 'De face, la bouche grande ouverte, il court en battant l’air de ses deux bras.',
      async tourner(p) {
        const { semer } = await course(p, { rayon: 1.8, soleil: [2.5, 4, 5] });
        p.cadrer({ de: [0.45, 1.3, 3.2], vers: [0.05, 1.3, 0], focale: 41, derive: [0.15, 0.06, 0] });
        await semer();
      },
    },
    {
      id: 'cylindre',
      nom: 'Dans ses jambes',
      format: 1.1,
      page: 13,
      alt: 'Au ras du sol : ses jambes lancées en pleine course et le cylindre qui cogne et rebondit contre elles.',
      async tourner(p) {
        const { semer } = await course(p, { bras: false, rayon: 1.8, soleil: [4, 4, 2] });
        p.cadrer({ de: [2.7, 0.45, 1.5], vers: [0.14, 0.52, 0], focale: 42, derive: [0.1, 0.05, 0.15] });
        await semer();
      },
    },
  ],
};
