import * as THREE from 'three';
import { KitPapier, papier } from './kit.js';
import { ambiance, projecteur } from '../../moteur/lumiere.js';
import { rectangle } from '../../moteur/geo.js';
import personnage from '../../personnages/modeles/papier.js';

export default {
  id: 'papier',
  nom: 'Papier',
  accroche: 'Un livre pop-up dont les pages se dressent.',
  modelage:
    'Uniquement des feuilles : silhouettes découpées, plis, languettes, superpositions, tranches blanches et attaches parisiennes.',
  atouts: ['Un livre dans le livre : le support et l’histoire se répondent', 'Eau, forêts et nuages en couches superbes', 'Léger, fluide même sur téléphone'],
  limites: ['Les vues de côté montrent la minceur des feuilles', 'Émotions plus symboliques que réalistes'],
  fond: ['#f3b7a2', '#dc8574'],
  cadence: 24,
  tonalite: THREE.NoToneMapping,
  exposition: 1,
  kit: (cible, graine) => new KitPapier(cible, graine),
  personnage,
  materiaux: { papier },
  eclairer(scene, { rayon = 1.6, vers = [0, 0.4, 0], depuis = [-1.3, 2.9, 2.7] } = {}) {
    ambiance(scene, '#fff9f2', '#d9a79c', 1.85);
    return projecteur(scene, { depuis, vers, rayon, intensite: 2.3, couleur: '#fff2dd', n: 5, etendue: 0.13, carte: 1024, flou: 3, biaisNormal: 0.004, biais: -0.0008 });
  },
  /** Une double page ouverte, posée à plat. */
  socle(rayon, taille = { x: rayon * 1.6, z: rayon * 1.6 }) {
    const g = new THREE.Group();
    const k = new KitPapier(g, 'socle-papier');
    const w = taille.x + rayon * 0.6 + 0.12;
    const d = taille.z + rayon * 0.5 + 0.12;
    for (let i = 0; i < 4; i++) {
      for (const s of [-1, 1]) {
        k.feuille(rectangle(w / 2 - 0.004, d - i * 0.004, 0.006), i ? '#f2e8d4' : papier('#fbf3e2', { motif: 'lignes', encre: '#dccdb4', cote: Math.max(0.3, w / 5) }), {
          ep: 0.004,
          pos: [s * (w / 4 + i * 0.003), -0.003 - i * 0.0065, 0],
          rot: [-Math.PI / 2, 0, 0],
          plier: (p) => {
            // Le papier remonte puis plonge vers la reliure.
            const x = s > 0 ? p.x + w / 4 : w / 4 - p.x;
            p.z += 0.016 * Math.sin(Math.min(1, x / (w / 2)) * Math.PI) - 0.02 * Math.exp(-x / 0.03);
          },
          maille: Math.max(0.06, w / 14),
        });
      }
    }
    k.fin();
    return g;
  },
};
