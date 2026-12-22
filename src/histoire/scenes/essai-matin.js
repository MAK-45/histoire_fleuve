/** Scène d'essai, hors récit : elle sert à juger si les personnages et les objets peints vont ensemble. */
import * as THREE from 'three';
import { creerAdn, retoucher } from '../../personnages/adn.js';

// La fenêtre est à gauche ; la pièce se prolonge derrière la caméra pour que le jour n'entre que par là.
const PIECE = { largeur: 4.4, profondeur: 5.6, hauteur: 2.6, murs: ['fond', 'gauche'], ouverture: { mur: 'gauche', a: 0.85, y: 0.92, l: 1.3, h: 1.35 } };
const CHAISE = [-1.3, 0, -0.98];
const TABLE = [-1.38, 0, -0.12];
const DESSUS = 0.7655;

/** Personnage d'essai : il n'appartient pas au livre. */
const MODELE = retoucher(creerAdn('troupe-116'), {
  age: 34,
  taille: 0.62,
  tenue: { haut: { piece: 'tshirtLong', couleur: '#c9732f' }, bas: { piece: 'jean', couleur: '#3f5877' }, chaussures: { piece: 'mocassins', couleur: '#4b3527' } },
});

/** Le décor est le même pour tous les plans. */
function chambre(p) {
  p.ambiance({ lumiere: '#f1f1ea', ombre: '#3f4c7c', penombre: 0.44 }).fond('#2c3340');
  p.lumiere({ depuis: [-3.6, 3.1, 1.75], vers: [-1.1, 1, -0.6], rayon: 2.7, carte: 2048 });
  p.poser('piece', { pos: [0, 0, 1], ...PIECE });
  p.poser('fenetre', { pos: [-2.2, 0.92, 0.15], rot: Math.PI / 2, pluie: true });
  const vue = p.poser('lointain', { pos: [-5.6, -0.6, -0.2], rot: Math.PI / 2, largeur: 15, hauteur: 4.4, temps: 'pluie' });
  vue.traverse((o) => (o.castShadow = false));
  p.poser('pluie', { pos: [-3.7, -0.6, -0.1], rot: Math.PI / 2, zone: [5, 1.6], hauteur: 4, densite: 1.6 });
  p.poser('lit', { pos: [1.3, 0, -0.62] });
  p.poser('table', { pos: TABLE, rot: Math.PI / 2, tasse: false });
  p.poser('chaise', { pos: CHAISE });
}

/** Elle est attablée, les deux mains autour de la tasse. */
async function attablee(p, { regard = [-3.6, 1.25, 1.2], tete = 0.8, expression = 'reverie' } = {}) {
  const a = await p.acteur(MODELE, { geste: 'attable', pos: [CHAISE[0], 0, CHAISE[2] + 0.03], assise: 0.545, expression });
  const tasse = new THREE.Group();
  tasse.position.set(CHAISE[0], DESSUS, -0.47);
  p.scene.add(tasse);
  p.poser('tasse', { dans: tasse, rot: Math.PI * 0.8, ech: 1.06 });
  a.regarder(regard, { tete });
  // La main longe la tasse, les doigts en font le tour.
  for (const [c, s] of [
    ['l', 1],
    ['r', -1],
  ])
    a.saisir(c, {
      objet: tasse,
      p: [s * 0.0535, 0.037 - s * 0.002, -0.006],
      doigts: [-s * 0.02, 0.05, 1],
      paume: [-s, 0, -0.02],
      coude: [s * 0.75, -0.75, -0.3],
      epaisseur: 0.013,
    });
  for (const [c, s] of [
    ['l', 1],
    ['r', -1],
  ])
    a.appuyer(c, { point: new THREE.Vector3(CHAISE[0] + s * 0.12, 0, CHAISE[2] + 0.48) });
  return { a, tasse };
}

export default {
  titre: 'Un matin de pluie',
  horsRecit: true,
  rangs: [['ensemble'], ['moyen', 'visage'], ['mains', 'epaule']],
  plans: [
    {
      id: 'ensemble',
      nom: 'Plan d’ensemble',
      format: 16 / 9,
      alt: 'Une chambre un jour de pluie. Une femme attablée devant la fenêtre tient une tasse à deux mains ; un lit bleu à étoiles jaunes occupe la droite.',
      async tourner(p) {
        chambre(p);
        await attablee(p);
        p.cadrer({ de: [1.2, 1.52, 2.15], vers: [-0.86, 0.95, -0.62], focale: 31, derive: [0.14, 0, -0.1] });
      },
    },
    {
      id: 'moyen',
      nom: 'Plan moyen',
      format: 4 / 3,
      alt: 'De trois quarts, la femme réchauffe ses mains sur la tasse et suit la pluie du regard.',
      async tourner(p) {
        chambre(p);
        const { tasse } = await attablee(p);
        p.poser('vapeur', { pos: [tasse.position.x, DESSUS + 0.1, tasse.position.z] });
        p.cadrer({ de: [-0.62, 1.34, 0.92], vers: [-1.4, 1.04, -0.72], focale: 44, derive: [0.06, 0, 0] });
      },
    },
    {
      id: 'visage',
      nom: 'Gros plan',
      format: 4 / 3,
      alt: 'Son visage de trois quarts, éclairé par la fenêtre.',
      async tourner(p) {
        chambre(p);
        await attablee(p, { regard: [-3.3, 1.12, 2.7], tete: 0.9 });
        p.cadrer({ de: [-1.36, 1.28, 0.4], vers: [-1.36, 1.235, -0.85], focale: 86, derive: [0.03, 0.01, 0] });
      },
    },
    {
      id: 'mains',
      nom: 'Insert',
      format: 4 / 3,
      alt: 'Les deux mains autour de la tasse fumante, sur la table de bois clair.',
      async tourner(p) {
        chambre(p);
        const { tasse } = await attablee(p);
        p.poser('vapeur', { pos: [tasse.position.x, DESSUS + 0.1, tasse.position.z] });
        p.cadrer({ de: [-1.5, 1.08, 0.2], vers: [-1.3, 0.865, -0.5], focale: 62, derive: [0.03, 0, 0] });
      },
    },
    {
      id: 'epaule',
      nom: 'Par-dessus l’épaule',
      format: 4 / 3,
      alt: 'Derrière son épaule, la fenêtre ruisselle ; au-dehors, le fleuve et les arbres sont gris de pluie.',
      async tourner(p) {
        chambre(p);
        await attablee(p, { regard: [-4, 1.5, 0.5], tete: 0.9 });
        p.cadrer({ de: [-0.62, 1.5, -1.5], vers: [-2.0, 1.33, 0.02], focale: 35, derive: [0, 0, 0.06] });
      },
    },
  ],
};
