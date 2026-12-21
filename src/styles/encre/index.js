import * as THREE from 'three';
import { KitEncre, materiaux, ENCRE } from './kit.js';
import { projecteur } from '../../moteur/lumiere.js';
import personnage from '../../personnages/modeles/encre.js';

export default {
  id: 'encre',
  nom: 'Encre',
  accroche: 'Une planche de BD dans laquelle on peut tourner.',
  modelage:
    'Volumes à deux tons, silhouettes cernées, et de vrais traits de plume posés un par un : arêtes, veines du bois, plis du tissu.',
  atouts: [
    'Le plus proche d’une bande dessinée',
    'Visages et émotions très lisibles, même de loin',
    'Nuit, pluie et vitesse se dessinent au trait',
  ],
  limites: ['Moins de matière : un métal et un bois se distinguent surtout par le dessin'],
  fond: '#f2c14e',
  cadence: 24,
  tonalite: THREE.NoToneMapping,
  exposition: 1,
  kit: (cible, graine) => new KitEncre(cible, graine),
  personnage,
  eclairer(scene, { rayon = 1.6, vers = [0, 0.4, 0], depuis = [1.6, 3.4, 2.4] } = {}) {
    return projecteur(scene, { depuis, vers, rayon, intensite: 1, carte: 1536, flou: 1.2 });
  },
  /** Présentoir : une pastille de couleur et une ombre hachurée. */
  socle(rayon) {
    const g = new THREE.Group();
    const k = new KitEncre(g, 'socle-encre');
    const disque = new THREE.CircleGeometry(rayon, 72).rotateX(-Math.PI / 2);
    k.aplat(disque, '#f9dc8a', { cerne: false });
    const bord = [];
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 1.93 + 0.4;
      bord.push([Math.cos(a) * rayon, 0.002, Math.sin(a) * rayon]);
    }
    k.trait(bord, 0.012, { n: 90, tremble: 0.006, plume: [0, 0] });
    k.fin();
    return g;
  },
  materiaux,
  encre: ENCRE,
};
