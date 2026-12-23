/** Chapitre 3, p. 15. Il a soif, il rit de lui-même, il reste sous son arbre ; puis vient quelqu'un qui n'est pas un homme. */
import * as THREE from 'three';
import { ADOSSE, BAVARDS, versForet, versPlaine } from '../foret.js';
import { attacher, GENS, semerGens, serrer } from '../plaine.js';
import { groupe } from './ch03-s04.js';

/**
 * Celui qui approche, à contre-jour : rien qu'une silhouette, trop longue pour un homme. Le texte ne le décrit pas encore :
 * ni visage, ni couleur, ni vêtement, et rien qui le rattache à l'être endormi du chapitre 1.
 */
async function silhouette(p, { geste = 'marche', couleur = '#34404a' } = {}) {
  const a = await p.acteur(GENS.brun, { geste });
  const noir = new THREE.MeshBasicMaterial({ color: couleur, side: THREE.DoubleSide });
  a.objet.traverse((o) => o.isMesh && (o.material = noir));
  p.surLiberer(() => noir.dispose());
  a.objet.scale.set(0.86, 1.3, 0.86);
  p.action(() => ['l', 'r'].forEach((c) => a.os.get(`lowerarm_${c}`).scale.set(1.35, 1, 1)), { apres: true });
  return a;
}

export default {
  titre: 'La silhouette',
  rangs: [['soif', 'moustache'], ['idee', 'arbre'], ['loin'], ['silhouette', 'creature'], ['religions', 'monde']],
  plans: [
    {
      id: 'soif',
      nom: 'La soif',
      format: 1.6,
      cadence: 60,
      page: 15,
      alt: 'De dos, une main à la gorge, Burton regarde le fleuve qui brille au loin, derrière la foule.',
      async tourner(p) {
        const semer = await versPlaine(p, { pin: { pos: [-2.3, 0, 0.6] }, vers: [0, 1, -1], rayon: 2.4 });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [0.5, 0, -1.2], rot: Math.PI - 0.5, expression: 'fatigue' });
        attacher(p, a, { fin: false });
        a.saisir('r', { sur: 'menton', axes: 'Head', ecart: [-0.03, -0.09, 0.0], doigts: [0.6, 0.6, 0.1], paume: [0.3, 0.1, -1], coude: [-0.9, -0.8, 0.2] });
        a.regarder([-4, 0.6, -30], { tete: 0.5 });
        p.cadrer({ de: [3.1, 1.6, 0.1], vers: [-0.4, 1.2, -3.4], focale: 31, derive: [0.3, 0.05, 0], periode: 20 });
        await semer();
      },
    },
    {
      id: 'moustache',
      nom: 'Plus de moustache',
      format: 1.05,
      page: 15,
      alt: 'Gros plan : un sourire moqueur aux lèvres, Burton passe un doigt sur sa lèvre supérieure toute lisse, et s’étonne.',
      async tourner(p) {
        versForet(p, { inconnu: false, pin: { pos: [1.6, 0, 1.2] }, vers: [0, 1.6, -2], rayon: 0.6, bois: { graine: 'moustache', bambous: 2 } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [0, 0, -2], rot: Math.PI, expression: 'sourire' });
        const o = { sur: 'bouche', axes: 'Head', ecart: [0.005, -0.012, 0.014], bout: 1.0, epaisseur: 0.012, doigts: [0.9, 0.42, 0], paume: [0.05, 0, -1], coude: [-0.7, -1, 0.2] };
        a.saisir('r', o);
        serrer(p, a, 'r', { force: 1.1, sauf: ['index'] });
        p.action((t) => {
          o.ecart[0] = 0.016 * Math.sin(t * 2.2);
          const v = 0.5 - 0.5 * Math.cos(t * 0.8);
          a.exprimer({ 'bouche.sourire': 0.65 * (1 - v), 'sourcilG.haut': 0.25 + 0.6 * v, 'sourcilD.haut': 0.6 * v, 'oeilG.grand': 0.6 * v, 'oeilD.grand': 0.6 * v });
        });
        a.regarder([0.5, 1.45, -4], { tete: 0.3 });
        p.cadrer({ de: [0.3, 1.66, -3.3], vers: [0.01, 1.62, -2], focale: 60, derive: [0.04, 0.02, 0] });
      },
    },
    {
      id: 'idee',
      nom: 'Quelle idée !',
      format: 1.2,
      page: 15,
      alt: 'La tête renversée contre l’écorce rousse, Burton rit tout seul.',
      async tourner(p) {
        versForet(p, { inconnu: false, vers: [0, 0.8, -1], rayon: 1.2, bois: { graine: 'idee' } });
        const a = await p.acteur('triestin', { geste: 'assisSol', pos: [0, 0, -1.12], rot: Math.PI - 0.3 });
        attacher(p, a);
        p.action((t) => {
          const v = 0.75 + 0.25 * Math.sin(t * 1.5);
          a.exprimer('rire', v);
          a.regarder([0.6, 1.5 + 0.8 * v, -3.4], { tete: 0.8 });
        });
        p.cadrer({ de: [0.85, 0.95, -3.2], vers: [0, 0.66, -1.05], focale: 43, derive: [0.1, 0.04, 0] });
      },
    },
    {
      id: 'arbre',
      nom: 'Sous son arbre',
      format: 0.75,
      cadence: 60,
      page: 15,
      alt: 'Tout petit au pied du pin géant, Burton reste assis, les genoux contre lui, face à la foule qu’on devine au premier plan.',
      async tourner(p) {
        versForet(p, { inconnu: false, zenith: true, vers: [0, 1, -2], rayon: 4, bois: { zone: [-46, 46, 18, 50], graine: 'arbre' } });
        const a = await p.acteur('triestin', { ...ADOSSE, expression: 'mefiance' });
        attacher(p, a, { fin: false });
        a.regarder([0, 1, -12], { tete: 0.4 });
        p.cadrer({ de: [-3.2, 1.4, -9.6], vers: [0, 6.4, 0], focale: 22, derive: [0.4, 0.05, 0], periode: 22 });
      },
    },
    {
      id: 'loin',
      nom: 'La contagion',
      format: 1.8,
      cadence: 60,
      page: 15,
      alt: 'Au premier plan, des gens agités crient et se lamentent ; loin derrière eux, seul sous son arbre, Burton ne bouge pas.',
      async tourner(p) {
        versForet(p, { inconnu: false, pin: { pos: [0.8, 0, 9] }, vers: [0, 1, -3], rayon: 4.5, bois: { zone: [-46, 46, 22, 50], graine: 'loin', pas: 17, bambous: 3 } });
        await p.acteur('triestin', { ...ADOSSE, pos: [0.8, 0, 7.96] });
        const gens = await groupe(p, [
          [GENS.noire, 'discussion', [-2.1, 0, -2.4], 0.6, 'peur', [0, 1.7, -2]],
          [GENS.menue, 'plainte', [-1, 0, -3], 1.2, 'cri'],
          [GENS.coreen, 'discussion', [2.4, 0, -2.7], -0.9, 'colere', [0, 1.6, -4]],
        ]);
        p.action((t) =>
          gens.forEach(
            (a, i) =>
              i !== 1 &&
              a.exprimer({
                'bouche.ouverte': 0.15 + 0.3 * Math.abs(Math.sin(t * (3 + i))),
                'sourcilG.interne': 0.8,
                'sourcilD.interne': 0.8,
                'oeilG.grand': 0.6,
                'oeilD.grand': 0.6,
              }),
          ),
        );
        p.cadrer({ de: [0.2, 1.7, -7.2], vers: [0.2, 1.35, 0], focale: 31, derive: [0.35, 0.05, 0] });
        await semerGens(p, {
          zone: [-18, 18, -3.4, 2.5],
          pas: 3.1,
          paliers: [5, 7, 10],
          poses: { ...BAVARDS, plainte: 1, implorer: 1 },
          cylindres: true,
          vides: [
            [0.6, 0, 1.8],
            [0.5, -3, 1.6],
            [-2, -2.6, 1.6],
            [2.4, -2.7, 1.5],
          ],
        });
      },
    },
    {
      id: 'silhouette',
      nom: 'Quelqu’un vient',
      format: 1.7,
      cadence: 60,
      page: 15,
      alt: 'Par-dessus l’épaule de Burton : une haute silhouette sombre s’est détachée de la foule et marche vers lui.',
      async tourner(p) {
        const semer = await versPlaine(p, { pin: false, vers: [0, 1, -2], rayon: 2.4, gens: { vides: [[-0.9, -14, 5]] } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [1.25, 0, 0], rot: Math.PI + 0.1 });
        a.regarder([-0.6, 1.6, -14], { tete: 0.5 });
        const s = await silhouette(p);
        // Elle avance vers lui, sans jamais l'atteindre.
        p.action((t) => s.objet.position.set(-0.9, 0, -10 + 1.2 * Math.sin(t * 0.25)));
        p.cadrer({ de: [1.15, 1.75, 2.4], vers: [-0.25, 1.3, -8], focale: 40, derive: [0.12, 0.04, 0] });
        await semer();
      },
    },
    {
      id: 'creature',
      nom: 'Pas un homme',
      format: 1.2,
      cadence: 60,
      page: 15,
      alt: 'De derrière la silhouette sombre, aux bras trop longs : face à elle, Burton, saisi, écarquille les yeux.',
      async tourner(p) {
        versForet(p, { inconnu: false, pin: { pos: [0.9, 0, 1] }, vers: [0, 1.3, -1.5], rayon: 3, soleil: [-0.6, 3, -5], bois: { graine: 'creature', bambous: 2 } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [0.15, 0, -1.6], rot: Math.PI, expression: 'surprise' });
        attacher(p, a, { fin: false });
        p.action((t) =>
          a.exprimer({
            'oeilG.grand': 0.95,
            'oeilD.grand': 0.95,
            'sourcilG.haut': 0.8,
            'sourcilD.haut': 0.8,
            'sourcilG.interne': 0.4,
            'sourcilD.interne': 0.4,
            'bouche.ouverte': 0.14 + 0.03 * Math.sin(t * 2),
          }),
        );
        a.regarder([-0.5, 2, -6], { tete: 0.4 });
        const s = await silhouette(p, { geste: 'debout' });
        p.action((t) => {
          s.objet.position.set(-0.62, 0, -5.4);
          s.objet.rotation.z = 0.015 * Math.sin(t * 1.3);
        });
        p.cadrer({ de: [-0.25, 1.75, -8], vers: [-0.1, 1.42, -1.6], focale: 72, derive: [0.08, 0.03, 0] });
      },
    },
    {
      id: 'religions',
      nom: 'Ni l’un ni l’autre',
      format: 1.4,
      page: 15,
      alt: 'Un souvenir : le vieux Burton, en costume, la main au menton devant de hautes piles de livres, l’air de ne rien en croire.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffd9a0', ombre: '#4b4468', penombre: 0.38 });
        p.fond(['#5b4a4a', '#2f2838']);
        p.lumiere({ depuis: [1.8, 2.4, 1.8], vers: [0, 1.1, 0], rayon: 1.5 });
        p.poser('piece', {
          largeur: 4.6,
          profondeur: 3.4,
          pos: [0, 0, 0.1],
          murs: ['fond', 'gauche'],
          mur: '#6b5a50',
          soubassement: '#4c3d3b',
          bois: '#6f4a33',
          nuances: 'douces',
        });
        p.poser('table', { pos: [0, 0, 0.35], tasse: false });
        for (const [x, z, n, r, g] of [
          [-0.5, 0.25, 8, 0.3, 1],
          [-0.24, 0.5, 4, -0.2, 2],
          [0.5, 0.3, 9, -0.35, 3],
        ])
          p.poser('pileDeLivres', { pos: [x, 0.762, z], rot: r, nombre: n, graine: g });
        p.poser('livre', { pos: [0.12, 0.762, 0.42], rot: 0.1 });
        const lui = await p.acteur('triestin', { moment: 'ch01-s01', tenue: 'interieur', geste: 'pensif', pos: [0, 0, -0.45], expression: 'mefiance' });
        p.action((t) => lui.regarder([0.2 + 0.5 * Math.sin(t * 0.5), 0.85, 0.5], { tete: 0.55 }));
        p.cadrer({ de: [0.35, 1.5, 2.15], vers: [0, 1.25, -0.2], focale: 37, derive: [0.12, 0.03, 0] });
      },
    },
    {
      id: 'monde',
      nom: 'La fin du monde',
      format: 1.5,
      page: 15,
      alt: 'Le vieux Burton, de dos sur un quai, chapeau sur la tête ; devant lui, la ville, les voiliers et l’église s’effacent dans le blanc.',
      async tourner(p) {
        p.ambiance({ lumiere: '#fff0d2', ombre: '#8f95b4', penombre: 0.5 });
        p.fond({ haut: '#f3ecdc', bas: '#f3ecdc' }, ['#f3ecdc', 3, 34]);
        p.lumiere({ depuis: [6, 9, 7], vers: [0, 1, -3], rayon: 7 });
        const [G, D] = [-14.5, -1.4];
        p.poser('eau', { pos: [(G + D) / 2, -1.25, -30], largeur: D - G + 1, profondeur: 86, brosse: 6, couleurs: ['#3f7a7c', '#4f8f8b', '#35676f', '#75a89b', '#2c5560'] });
        p.poser('quai', { pos: [D, 0, -1], rot: -Math.PI / 2, largeur: 18, profondeur: 7, hauteur: 1.5, bittes: 4 });
        p.poser('quai', { pos: [D, 0, -30], rot: -Math.PI / 2, largeur: 40, profondeur: 7, hauteur: 1.5, bittes: 6, brosse: 2.6 });
        p.poser('immeuble', { pos: [D + 7, 0, -17], rot: -Math.PI / 2, largeur: 10, etages: 5, mur: '#cfa58d', volets: '#5a5f78' });
        p.poser('immeuble', { pos: [D + 7, 0, -27], rot: -Math.PI / 2, largeur: 9, etages: 4, mur: '#d8b27c', volets: '#4f6f5e' });
        p.poser('eglise', { pos: [(G + D) / 2, 0, -48] });
        p.poser('voilier', { pos: [-4.6, -1.25, -13], rot: 0.04 });
        p.poser('voilier', { pos: [-10.6, -1.25, -22], rot: Math.PI, coque: '#5a2f2a' });
        const lui = await p.acteur('triestin', { moment: 'ch01-s01', tenue: 'ville', geste: 'mainsDos', pos: [0.6, 0, 0.6], rot: Math.PI + 0.42 });
        lui.regarder(null);
        // Le blanc gagne, recule un peu, gagne encore.
        p.action((t) => {
          const v = 0.5 + 0.5 * Math.cos(t * 0.4);
          p.scene.fog.near = 3 + 5 * v;
          p.scene.fog.far = 19 + 40 * v;
        });
        p.cadrer({ de: [2.3, 1.95, 5.6], vers: [-1.7, 2.1, -8], focale: 31, derive: [0.3, 0.06, 0], periode: 22 });
      },
    },
  ],
};
