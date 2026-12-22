/** Chapitre 1, p. 7. Le noir, puis le réveil : un corps fort, un monde sans bruit, une lumière qui vient de partout. */
import * as THREE from 'three';
import { lisse, mix } from '../../moteur/geo.js';
import { battement, BRUME, chambre, eclairerVide, suspendre } from '../chambre.js';

/** Tout ce qui l'entoure n'est encore que taches : la brume avale les corps à quelques mètres. */
const TROUBLE = { portee: 13, paliers: [0, 0, 8], tiges: false };

export default {
  titre: 'Le noir, puis le réveil',
  rangs: [['obscurite'], ['neant'], ['yeux'], ['coeur', 'efface'], ['tempes', 'seul'], ['lumiere', 'choses']],
  plans: [
    {
      id: 'obscurite',
      nom: 'Le noir se fait',
      format: 2.3,
      page: 7,
      alt: 'Une vieille main aux veines saillantes glisse du drap et pend au bord du lit ; le noir se referme sur elle.',
      async tourner(p) {
        const noir = '#060509';
        p.ambiance({ lumiere: '#ffbf7a', ombre: '#1d1836', penombre: 0.16 });
        p.fond(noir, [noir, 1, 5]);
        p.lumiere({ depuis: [0.5, 1.9, 1.2], vers: [-1.5, 0.5, 0], rayon: 1 });
        const lit = new THREE.Group();
        lit.position.set(-1.5, 0, -0.75);
        lit.rotation.y = Math.PI / 2;
        p.scene.add(lit);
        const laine = ['#6d3038', '#7d3a3e', '#5c2932', '#8c4a48', '#64303c'];
        p.poser('lit', { dans: lit, bois: '#5a3524', clair: '#7b4c31', couverture: laine, etoiles: false, corps: { x: -0.36, large: 0.34, haut: 0.15, fin: 0.66, pieds: 0.05 } });
        const lui = await p.acteur('triestin', { moment: 'ch01-s01', tenue: 'lit', geste: 'alite', dans: lit, pos: [-0.34, 0, -0.3], assise: 0.5, expression: 'sommeil' });
        const main = new THREE.Vector3();
        lui.saisir('r', { point: main, doigts: [0.1, -1, 0.25], paume: [0.3, 0.1, -1], coude: [-0.4, 0.6, 0.5], ecart: [0, 0, 0] });
        p.action((t) => {
          const f = lisse(0, 1.8, t);
          main.set(-1.78 - 0.06 * f, 0.68 - 0.19 * f, -0.06 + 0.12 * f);
          // Le noir se referme sur elle, et y reste.
          const nuit = lisse(1.4, 7, t);
          p.scene.fog.near = mix(1.1, 0.2, nuit);
          p.scene.fog.far = mix(4.2, 1.27, nuit);
        });
        p.cadrer({ de: [-1.12, 0.7, 1.12], vers: [-1.76, 0.5, 0.02], focale: 58 });
      },
    },
    {
      id: 'neant',
      nom: 'Rien',
      format: 3.4,
      page: 7,
      alt: 'Du noir, rien que du noir : de larges coups de brosse sombres qui se recouvrent les uns les autres.',
      async tourner(p) {
        p.fond('#050508');
        p.ambiance({ lumiere: '#ffffff', ombre: '#0a0a14', penombre: 0.5 });
        p.lumiere({ depuis: [0, 2, 2], vers: [0, 0, 0], rayon: 1, carte: 256 });
        const v = p.poser('vide', { couleurs: ['#050508', '#0b0a14', '#120f20', '#08070d', '#19152b'], centre: null });
        p.action((t) => v.rotation.set(0.05 * Math.sin(t * 0.13), t * 0.012, 0));
        p.cadrer({ de: [0, 0, 0.01], vers: [0, 0, -1], focale: 30 });
      },
    },
    {
      id: 'yeux',
      nom: 'Très gros plan',
      format: 2.5,
      page: 7,
      alt: 'Deux yeux clairs s’ouvrent d’un coup, écarquillés, dans un visage jeune et sans un poil.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.5, 1.6, 0.9], vers: [0.72, 0.05, 0], rayon: 0.4 });
        const { a, axe } = await suspendre(p, 'triestin', { angle: () => 0, geste: 'suspendu', expression: 'sommeil' });
        p.action((t) => {
          const o = lisse(0.7, 1.15, t);
          a.exprimer(o > 0.5 ? 'surprise' : 'sommeil', o > 0.5 ? 0.55 + 0.2 * Math.sin(t * 0.7) : 1);
        });
        // La caméra est au-dessus de lui, le haut de l'image vers le sommet du crâne.
        p.cadrer({ de: [0.8, 0.62, 0.012], vers: [0.805, 0.09, 0], focale: 135, repere: axe, haut: [1, 0, 0] });
      },
    },
    {
      id: 'coeur',
      nom: 'Le cœur',
      format: 1,
      page: 7,
      alt: 'Une poitrine jeune et musclée ; des traits chauds en rayonnent, au rythme d’un cœur qui bat fort.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.8, 1.7, 1.2], vers: [0.35, 0.05, 0], rayon: 0.8 });
        const { a, axe } = await suspendre(p, 'triestin', { angle: () => 0, geste: 'suspendu', expression: 'surprise' });
        // Le cœur est du côté gauche : ici, vers +z.
        battement(p, a, 'sternum', {
          interieur: 0.05,
          exterieur: 0.25,
          nombre: 63,
          largeur: 0.0095,
          couleurs: ['#fff3d4', '#f2a165', '#ffe0a6', '#e0693f'],
          rythme: 78,
          ecart: [0, 0.05, 0.035],
        });
        p.cadrer({ de: [-0.02, 1.38, 0.46], vers: [0.5, 0.04, 0.01], focale: 46, repere: axe, haut: [1, 0, 0] });
      },
    },
    {
      id: 'efface',
      nom: 'Ce qu’il n’est plus',
      format: 1.55,
      page: 7,
      alt: 'Au premier plan, le jeune homme. Derrière lui, le vieillard en chemise de nuit qu’il était s’efface dans la brume ; trois lueurs rouges, au pied, au foie et au cœur, s’éteignent.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 2.4, 2.2], vers: [0, 0.4, 0], rayon: 1.6 });
        const jeune = await p.acteur('triestin', { geste: 'suspendu', pos: [0.46, 0.6, 1.15], rot: -0.3, expression: 'surprise' });
        jeune.regarder([2.2, 1.2, 4]);
        const vieux = await p.acteur('triestin', { moment: 'ch01-s01', tenue: 'lit', geste: 'debout', pos: [-0.5, 0.05, -1.1], rot: 0.42, expression: 'douleur' });
        // Une douleur après l'autre s'éteint : la goutte, le foie, le cœur.
        const rouge = { interieur: 0.03, exterieur: 0.13, nombre: 33, largeur: 0.011, couleurs: ['#d9302a', '#f0694a', '#a81722'], rythme: 0 };
        const maux = [
          ['genouD', [0.02, -0.4, 0.14], 0.5],
          ['ventre', [-0.08, 0.07, 0.19], 1.8],
          ['sternum', [0.07, 0.03, 0.16], 3.1],
        ].map(([lieu, ecart, depart]) => [battement(p, vieux, lieu, { ...rouge, ecart }), depart]);
        p.action(
          (t) => {
            const u = t % 11;
            for (const [g, d] of maux) g.scale.setScalar(Math.max(0.001, (1 - lisse(d, d + 1.3, u) + lisse(10, 10.8, u)) * (1 + 0.12 * Math.sin(t * 7))));
            vieux.objet.position.z = -1.1 - 2.6 * lisse(3.4, 9.4, u) + 2.6 * lisse(10, 10.8, u);
          },
          { apres: true },
        );
        p.fond(BRUME, [BRUME, 3.7, 7.7]);
        p.cadrer({ de: [0.5, 1.12, 3.6], vers: [-0.02, 0.98, 0], focale: 45, derive: [0.1, 0, 0] });
      },
    },
    {
      id: 'tempes',
      nom: 'La tempe',
      format: 1.1,
      page: 7,
      alt: 'Son profil en gros plan ; à la tempe, de fines ondes rouges battent dans le silence.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.4, 1.5, 1.4], vers: [0.72, 0.03, 0], rayon: 0.45 });
        const { a, axe } = await suspendre(p, 'triestin', { angle: () => 0, geste: 'suspendu', expression: 'peur' });
        battement(p, a, 'oreilleG', {
          interieur: 0.014,
          exterieur: 0.078,
          nombre: 45,
          largeur: 0.003,
          couleurs: ['#c9343a', '#e27a72', '#f3c9bd'],
          rythme: 78,
          ecart: [0.034, 0.056, 0.016],
        });
        p.cadrer({ de: [0.76, 0.36, 1.1], vers: [0.775, 0.055, 0], focale: 82, repere: axe, haut: [1, 0, 0] });
      },
    },
    {
      id: 'seul',
      nom: 'Très loin',
      format: 1.5,
      page: 7,
      alt: 'Un corps minuscule, seul, suspendu au milieu d’une immensité pâle et vide.',
      async tourner(p) {
        eclairerVide(p, { rayon: 1.6 });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.2 + 0.1 * Math.sin(t * 0.3), expression: 'surprise' });
        p.cadrer({ de: [2.5, 1.6, 12.5], vers: [-1.2, -1, 0], focale: 40, derive: [0.5, 0.2, 0], periode: 26 });
      },
    },
    {
      id: 'lumiere',
      nom: 'Ce qu’il voit',
      format: 1.5,
      page: 7,
      alt: 'Une lumière laiteuse, sans source, où se devinent à peine de longues taches pâles.',
      async tourner(p) {
        eclairerVide(p, { rayon: 3 }).visible = false;
        p.fond(['#fbfaf4', '#c5cdd1'], ['#e6eae9', 0.1, 3.4]);
        p.cadrer({ de: [0.7, 0.05, 0], vers: [0.2, 1.9, 0.5], focale: 24, derive: [0.1, 0, 0.35], periode: 22 });
        await chambre(p, TROUBLE);
      },
    },
    {
      id: 'choses',
      nom: 'Des formes',
      format: 0.72,
      page: 7,
      alt: 'Des silhouettes allongées et floues flottent tout autour de lui, en haut, en bas, sur les côtés, dans la brume claire.',
      async tourner(p) {
        eclairerVide(p, { rayon: 2 });
        p.fond('#ccd2d4', ['#ccd2d4', 2.4, 4.1]);
        p.cadrer({ de: [1.65, 0.25, 1.75], vers: [-0.12, 0.02, -0.3], focale: 21, derive: [-0.2, 0.2, 0], periode: 22 });
        const devant = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i, j, 1]));
        await chambre(p, { ...TROUBLE, portee: 12, sauf: [[0, 0, 0], ...devant] });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.5 + 0.12 * Math.sin(t * 0.4), expression: 'surprise' });
      },
    },
  ],
};
