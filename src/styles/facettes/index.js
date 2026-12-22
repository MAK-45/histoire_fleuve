import * as THREE from 'three';
import { KitFacettes, matiere } from './kit.js';
import { ambiance, projecteur } from '../../moteur/lumiere.js';
import { creerAlea } from '../../moteur/alea.js';
import personnage from '../../personnages/modeles/facettes.js';

export default {
  id: 'facettes',
  nom: 'Facettes',
  accroche: 'Un monde taillé au couteau, en grands plans de couleur.',
  modelage:
    'Prismes à cinq pans, blocs chanfreinés, gemmes : très peu de triangles, tous visibles, chacun avec sa nuance.',
  atouts: ['Paysages, reliefs et grands espaces superbes', 'Le plus rapide à produire et à afficher', 'Lumières de matin, soir et nuit très graphiques'],
  limites: ['Visages simplifiés : émotions portées surtout par la pose', 'Style très répandu dans le jeu vidéo'],
  fond: ['#c3cdf6', '#8492dc'],
  cadence: 60,
  tonalite: THREE.NoToneMapping,
  exposition: 1,
  kit: (cible, graine) => new KitFacettes(cible, graine),
  personnage,
  materiaux: { matiere },
  eclairer(scene, { rayon = 1.6, vers = [0, 0.4, 0], depuis = [2.3, 2.7, 1.7] } = {}) {
    ambiance(scene, '#cfdcff', '#a57f9e', 1.75);
    return projecteur(scene, { depuis, vers, rayon, intensite: 2.35, couleur: '#ffe3b8', n: 3, etendue: 0.1, carte: 1024, flou: 3, biaisNormal: 0.01 });
  },
  /** Îlot flottant : dalle herbeuse irrégulière sur un culot de terre. */
  socle(rayon) {
    const g = new THREE.Group();
    const k = new KitFacettes(g, 'socle-facettes');
    const A = creerAlea('ilot');
    const n = 11;
    const R = Array.from({ length: n }, () => rayon * A.entre(0.98, 1.13));
    const pt = (r, i, y) => {
      const a = (i / n) * Math.PI * 2 + 0.2;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    const anneaux = [[0.55, 0], [1, 0], [1.02, -0.045]];
    const couronne = (e0, y0, e1, y1) => {
      const P = [];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const a = pt(R[i] * e0, i, y0);
        const b = pt(R[j] * e0, i + 1, y0);
        const c = pt(R[i] * e1, i, y1);
        const d = pt(R[j] * e1, i + 1, y1);
        P.push(...a, ...b, ...c, ...b, ...d, ...c);
      }
      return P;
    };
    const centre = [];
    for (let i = 0; i < n; i++) centre.push(0, 0, 0, ...pt(R[(i + 1) % n] * 0.55, i + 1, 0), ...pt(R[i] * 0.55, i, 0));
    const poser = (P, couleur, o) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      k.tailler(geo, couleur, o);
    };
    poser([...centre, ...couronne(anneaux[0][0], 0, anneaux[1][0], 0)], '#9fd0a0', { jeu: 0, varie: 0.035, degrade: 0 });
    poser(couronne(1, 0, 1.02, -0.05 * rayon), '#7fba8c', { jeu: 0.004, varie: 0.05 });
    poser([...couronne(1.0, -0.05 * rayon, 0.8, -0.26 * rayon), ...couronne(0.8, -0.26 * rayon, 0.42, -0.42 * rayon)], '#a5785f', { jeu: rayon * 0.02, varie: 0.08 });
    k.fin();
    return g;
  },
};
