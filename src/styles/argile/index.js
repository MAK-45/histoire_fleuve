import * as THREE from 'three';
import { KitArgile, fremir, pate } from './kit.js';
import { boite, deformer, teinter } from '../../moteur/geo.js';
import { fbm } from '../../moteur/bruit.js';
import { ambiance, projecteur } from '../../moteur/lumiere.js';
import { studio } from '../../moteur/studio.js';
import personnage from '../../personnages/modeles/argile.js';

function softbox() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#8f8a86', side: THREE.BackSide })));
  const plaque = (w, h, x, y, z, couleur, f) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(f), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  plaque(9, 9, 5, 9, 4, '#fff1dc', 4);
  plaque(4, 9, -11, 4, 3, '#cfe0ff', 2);
  return s;
}

export default {
  id: 'argile',
  nom: 'Argile',
  accroche: 'De la pâte à modeler animée image par image.',
  modelage:
    'Boudins roulés, boules aplaties, pavés pressés, veines gravées à l’ébauchoir. Les empreintes de doigts changent à chaque image.',
  atouts: ['Personnages très attachants, expressions franches', 'Tactile et drôle, adoucit les scènes dures', 'Mouvement saccadé fidèle au « stop motion »'],
  limites: ['Peu fait pour un ton sombre ou très réaliste', 'Les objets fins sont forcément épaissis'],
  fond: ['#7fb7b2', '#4c8a8a'],
  cadence: 12,
  tonalite: THREE.NeutralToneMapping,
  exposition: 1.02,
  kit: (cible, graine) => new KitArgile(cible, graine),
  personnage,
  avantImage: fremir,
  materiaux: { pate },
  eclairer(scene, { rayon = 1.6, vers = [0, 0.4, 0], depuis = [1.9, 3.1, 2.3] } = {}) {
    scene.environment = studio().environnement('argile', softbox);
    scene.environmentIntensity = 0.36;
    ambiance(scene, '#ffffff', '#a98f98', 0.38);
    projecteur(scene, { depuis: [-depuis[0], depuis[1] * 0.6, -depuis[2]], vers, rayon, intensite: 0.55, couleur: '#dfeaff', ombre: false });
    return projecteur(scene, { depuis, vers, rayon, intensite: 3.1, couleur: '#fff4e4', n: 5, etendue: 0.22, carte: 1024, flou: 5, biaisNormal: 0.012 });
  },
  /** Plaque de pâte étalée au rouleau. */
  socle(rayon, taille = { x: rayon * 1.6, z: rayon * 1.6 }) {
    const g = new THREE.Group();
    const marge = rayon * 0.55 + 0.1;
    const plaque = boite(taille.x + marge, 0.07, taille.z + marge, 0.034, { coin: 4, plat: 9 });
    deformer(plaque, (p) => {
      const a = Math.atan2(p.z, p.x);
      const k = 1 + 0.02 * Math.sin(a * 3 + 1) + 0.012 * Math.sin(a * 7);
      p.x *= k;
      p.z *= k;
      p.y += fbm(p.x * 3, 0, p.z * 3, 2) * 0.008;
    });
    plaque.translate(0, -0.037, 0);
    const c1 = new THREE.Color('#ecd6a6');
    const c2 = new THREE.Color('#dfc184');
    teinter(plaque, (p, n, c) => c.copy(c1).lerp(c2, 0.5 + fbm(p.x * 2.4, p.y, p.z * 2.4, 3)));
    const m = new THREE.Mesh(plaque, pate());
    m.receiveShadow = true;
    g.add(m);
    return g;
  },
};
