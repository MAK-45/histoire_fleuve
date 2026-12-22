import * as THREE from 'three';
import { KitPeinture, materiaux } from './kit.js';
import { V } from '../../moteur/geo.js';
import { projecteur } from '../../moteur/lumiere.js';
import personnage from '../../personnages/modeles/peinture.js';

export default {
  id: 'peinture',
  nom: 'Peinture',
  accroche: 'Une gouache dans laquelle on entre.',
  modelage:
    'Chaque objet est peint en volume : une sous-couche sombre, puis des centaines de coups de brosse 3D posés dans le sens de la forme.',
  atouts: ['Le plus « livre illustré », le plus singulier', 'L’image peut se peindre sous les yeux du lecteur', 'Ambiances et souvenirs très forts, flou volontaire'],
  limites: ['Petits détails et textes difficiles à lire', 'Très gros plans moins précis'],
  fond: ['#f3ead8', '#dccdb2'],
  cadence: 12,
  tonalite: THREE.NoToneMapping,
  exposition: 1,
  kit: (cible, graine) => new KitPeinture(cible, graine),
  personnage,
  materiaux,
  eclairer(scene, { rayon = 1.6, vers = [0, 0.4, 0], depuis = [1.8, 2.9, 2.2] } = {}) {
    return projecteur(scene, { depuis, vers, rayon, intensite: 1, carte: 1024, flou: 4, biaisNormal: 0.02, biais: -0.002 });
  },
  /** Le sol est une flaque de peinture posée à grands coups, aux bords inachevés. */
  socle(rayon, { x = rayon, z = rayon } = {}) {
    const g = new THREE.Group();
    const k = new KitPeinture(g, 'socle-peinture');
    const A = k.alea;
    const tons = ['#cdb07a', '#d6bb86', '#c4a56e', '#dcc796', '#bfa67d'];
    const large = Math.min(0.24, 0.12 + rayon * 0.06);
    const rangs = Math.ceil((z * 2) / (large * 0.55));
    for (let j = 0; j < rangs; j++) {
      const zz = ((j + 0.5) / rangs) * 2 - 1;
      const demi = x * Math.sqrt(Math.max(0, 1 - zz * zz)) + 0.02;
      let px = -demi + A.entre(-0.12, 0.06);
      while (px < demi) {
        const l = A.entre(0.3, 0.7) * Math.max(0.5, rayon * 0.6);
        const pente = A.entre(-0.12, 0.12);
        const pts = [];
        for (let i = 0; i <= 5; i++) {
          const u = i / 5 - 0.5;
          pts.push(V(px + (u + 0.5) * l, 0, zz * z + u * l * pente + Math.sin(u * 3) * 0.02 + A.entre(-0.004, 0.004)));
        }
        k.coup(pts, [0, 1, 0], large * A.entre(0.85, 1.3), A.choix(tons), { poils: 8, leve: A.entre(0.0004, 0.0024), valeur: -0.12, varie: 0.55 });
        px += l * A.entre(0.62, 0.92);
      }
    }
    k.fin();
    return g;
  },
};
