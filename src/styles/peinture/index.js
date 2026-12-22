import * as THREE from 'three';
import { KitPeinture, materiaux, palette } from './kit.js';
import { etager } from '../../moteur/alea.js';
import { V } from '../../moteur/geo.js';
import { projecteur } from '../../moteur/lumiere.js';

/**
 * Ambiances : la couleur du jour et celle de l'ombre changent tout le tableau.
 * penombre : clarté gardée dans une ombre portée (0 à 0.55) ; diffus : part de lumière qui vient de partout (0 par défaut, 1 : plus de modelé).
 */
export const AMBIANCES = {
  jour: { lumiere: '#fff1cf', ombre: '#4a3f78', penombre: 0.34 },
  pluie: { lumiere: '#e6eef2', ombre: '#3d4a78', penombre: 0.36 },
  matin: { lumiere: '#ffe3b8', ombre: '#51507f', penombre: 0.36 },
  soir: { lumiere: '#ffc98a', ombre: '#4b2f6e', penombre: 0.3 },
  nuit: { lumiere: '#b9cdf5', ombre: '#1f2656', penombre: 0.22 },
  lampe: { lumiere: '#ffcf8f', ombre: '#3c2456', penombre: 0.22 },
};

export default {
  id: 'peinture',
  nom: 'Peinture',
  accroche: 'Une gouache dans laquelle on entre.',
  modelage: 'Chaque objet est peint en volume : une sous-couche sombre, puis des centaines de coups de brosse 3D posés dans le sens de la forme.',
  atouts: ['Le plus « livre illustré », le plus singulier', 'L’image peut se peindre sous les yeux du lecteur', 'Ambiances et souvenirs très forts, flou volontaire'],
  limites: ['Petits détails et textes difficiles à lire', 'Très gros plans moins précis'],
  fond: ['#f3ead8', '#dccdb2'],
  // La peinture tient en place : seuls bougent la caméra, les personnages et les effets, sans saccade ni scintillement.
  cadence: 60,
  remanence: 0.045,
  tonalite: THREE.NoToneMapping,
  exposition: 1,
  kit: (cible, graine) => new KitPeinture(cible, graine),
  materiaux,
  ambiances: AMBIANCES,
  /** Avant chaque image : la palette de la scène (scene.userData.ambiance, nom ou réglages). */
  avantImage(t, scene) {
    const choix = scene?.userData.ambiance;
    const a = typeof choix === 'string' ? AMBIANCES[choix] : { ...AMBIANCES.jour, ...choix };
    if (!a) throw new Error(`Ambiance inconnue : ${choix}. Choix : ${Object.keys(AMBIANCES).join(', ')}`);
    palette.uLumiere.value.set(a.lumiere);
    palette.uOmbre.value.set(a.ombre);
    palette.uPenombre.value = a.penombre;
    palette.uDiffus.value = a.diffus ?? 0;
  },
  eclairer(scene, { rayon = 1.6, vers = [0, 0.4, 0], depuis = [1.8, 2.9, 2.2], carte = 1024, flou = 4 } = {}) {
    return projecteur(scene, { depuis, vers, rayon, intensite: 1, carte, flou, biaisNormal: 0.02, biais: -0.002 });
  },
  /** Le sol est une flaque de peinture posée à grands coups, aux bords inachevés. */
  socle(rayon, { x = rayon, z = rayon } = {}) {
    const g = new THREE.Group();
    const k = new KitPeinture(g, 'socle-peinture');
    const A = k.alea;
    const tons = ['#cdb07a', '#d6bb86', '#c4a56e', '#dcc796', '#bfa67d'];
    const large = Math.min(0.24, 0.12 + rayon * 0.06);
    const rangs = Math.ceil((z * 2) / (large * 0.55));
    let nb = 0;
    for (let j = 0; j < rangs; j++) {
      const zz = ((j + 0.5) / rangs) * 2 - 1;
      const demi = x * Math.sqrt(Math.max(0, 1 - zz * zz)) + 0.02;
      let px = -demi + A.entre(-0.12, 0.06);
      while (px < demi) {
        const l = A.entre(0.3, 0.7) * Math.max(0.5, rayon * 0.6);
        const pente = A.entre(-0.12, 0.12);
        const pts = [];
        // Chaque touche a sa hauteur, sur 12 mm : celles qui se couvrent gardent leur ordre quand la caméra tourne.
        const y = -0.012 * etager(nb++);
        for (let i = 0; i <= 5; i++) {
          const u = i / 5 - 0.5;
          pts.push(V(px + (u + 0.5) * l, y, zz * z + u * l * pente + Math.sin(u * 3) * 0.02 + A.entre(-0.004, 0.004)));
        }
        k.coup(pts, [0, 1, 0], large * A.entre(0.85, 1.3), A.choix(tons), { poils: 8, leve: 0.0006, valeur: -0.12, varie: 0.55 });
        px += l * A.entre(0.62, 0.92);
      }
    }
    k.fin();
    return g;
  },
};
