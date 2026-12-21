import * as THREE from 'three';
import { KitCinema, M } from './kit.js';
import { ambiance, projecteur } from '../../moteur/lumiere.js';
import { studio } from '../../moteur/studio.js';
import personnage from '../../personnages/modeles/cinema.js';

/** Plateau de prise de vue : grande boîte à lumière au plafond, principale chaude, contre froid. */
function plateau() {
  const s = new THREE.Scene();
  const boite = (w, h, d, x, y, z, couleur, force) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(force) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#5d5a58', side: THREE.BackSide })));
  const sol = new THREE.Mesh(new THREE.CircleGeometry(19, 32), new THREE.MeshBasicMaterial({ color: '#7d6c5c' }));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = -4;
  s.add(sol);
  boite(8, 8, 0.1, 0, 10, 0, '#fff6ea', 5);
  boite(5, 7, 0.1, 9, 4, 6, '#ffdcb0', 6.5);
  boite(3, 8, 0.1, -10, 3, 3, '#a9c8ff', 3.2);
  boite(7, 2.5, 0.1, -2, 4, -10, '#ffffff', 5);
  return s;
}

export default {
  id: 'cinema',
  nom: 'Cinéma',
  accroche: 'Un film d’animation : vraies matières, lumière de plateau.',
  modelage:
    'Pièces tournées, cintrées et assemblées comme en atelier ; bois veiné, toile tramée, passepoil, capitons, laiton.',
  atouts: ['Le plus immersif et le plus « 3D »', 'La lumière raconte l’heure et l’humeur d’une scène', 'Idéal pour les gros plans et les mouvements de caméra'],
  limites: ['Le plus long à fabriquer par scène', 'Le plus exigeant pour un téléphone'],
  fond: ['#a3937f', '#40352d'],
  cadence: 60,
  tonalite: THREE.NeutralToneMapping,
  exposition: 1.05,
  kit: (cible, graine) => new KitCinema(cible, graine),
  personnage,
  materiaux: M,
  eclairer(scene, { rayon = 1.6, vers = [0, 0.4, 0], depuis = [2.2, 3.2, 2.2] } = {}) {
    scene.environment = studio().environnement('cinema', plateau);
    scene.environmentIntensity = 0.42;
    ambiance(scene, '#ffe9d2', '#4a3b52', 0.25);
    // Contre-jour froid : il détache la silhouette du fond.
    projecteur(scene, { depuis: [-depuis[0] * 1.2, depuis[1] * 0.75, -depuis[2] * 1.1], vers, rayon, intensite: 1.5, couleur: '#a8c4ff', ombre: false });
    return projecteur(scene, { depuis, vers, rayon, intensite: 3.3, couleur: '#ffdfb8', n: 6, etendue: 0.2, carte: 1024, flou: 4.5, biaisNormal: 0.008 });
  },
  socle(rayon) {
    const g = new THREE.Group();
    const sol = new THREE.Mesh(new THREE.CircleGeometry(rayon * 3, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#1a0f0a', opacity: 0.6 }));
    sol.receiveShadow = true;
    g.add(sol);
    return g;
  },
};
