/** Chapitre 3, p. 11 et 12. Burton s'éveille dans l'herbe, au bord d'un fleuve, parmi une multitude de corps endormis. */
import * as THREE from 'three';
import { plat } from '../../personnages/prises.js';
import { COLLINES, COUCHE, FLEUVE, plaine, semerGens } from '../plaine.js';

/** Burton couché, les paumes dans l'herbe. */
async function burton(p, o) {
  const a = await p.acteur('triestin', { geste: 'allonge', rot: COUCHE, ...o });
  for (const [c, s] of [
    ['l', 1],
    ['r', -1],
  ])
    a.saisir(c, plat({ point: new THREE.Vector3(0.06, 0.012, -0.5 * s), coude: [s, 0.1, -0.4] }));
  return a;
}
const pale = async (p) => p.acteur('dormeuse-pale', { geste: 'allonge', rot: COUCHE, pos: [0.05, 0, 1.35], expression: 'sommeil' });
const BLEU = { couleurs: ['#8fc4de', '#a3d0e2', '#80b9d8', '#b9dbe2', '#eef0e6'] };

export default {
  titre: 'Le réveil',
  rangs: [['dort', 'yeux'], ['ciel', 'herbe'], ['plaine'], ['collines', 'montagnes'], ['corps'], ['pale', 'effort'], ['rive'], ['est']],
  plans: [
    {
      id: 'dort',
      nom: 'Il dort encore',
      format: 1.25,
      page: 11,
      alt: 'Dans une pénombre bleue, Burton dort sur le dos, les paupières frémissantes, la tête dans l’herbe.',
      async tourner(p) {
        plaine(p, { vues: [], gazon: { rayon: 6, brins: 1.1, centre: [-0.7, 0] }, vers: [-0.6, 0.1, 0], rayon: 1, lumiere: '#6d7fb5', ombre: '#141c3a', penombre: 0.34 });
        p.fond('#1c2648', ['#1c2648', 1.6, 5]);
        const a = await burton(p, { expression: 'sommeil' });
        p.action((t) =>
          a.exprimer({ 'paupiereG.fermee': 1, 'paupiereD.fermee': 1, 'sourcilG.interne': 0.35 + 0.3 * Math.sin(t * 1.7), 'sourcilD.interne': 0.35 + 0.3 * Math.sin(t * 1.7) }),
        );
        p.cadrer({ de: [-0.25, 0.72, 0.95], vers: [-0.62, 0.13, 0], focale: 42, derive: [0.05, 0.03, 0] });
      },
    },
    {
      id: 'yeux',
      nom: 'Pour de bon',
      format: 0.9,
      page: 11,
      alt: 'Vu d’en haut, en pleine lumière : ses yeux grands ouverts, son crâne lisse posé sur l’herbe verte.',
      async tourner(p) {
        plaine(p, { vues: [], gazon: { rayon: 5, brins: 1.1, centre: [-0.7, 0] }, vers: [-0.6, 0.1, 0], rayon: 1, soleil: [-1.6, 4.5, -2.4] });
        const a = await burton(p, { expression: 'surprise' });
        p.action((t) => a.regarder([-0.7 + 0.25 * Math.sin(t * 0.9), 2, 0.25 * Math.sin(t * 0.6)], { tete: 0.15 }));
        p.cadrer({ de: [-0.52, 1.42, 0.1], vers: [-0.72, 0.15, 0], focale: 50, haut: [-1, 0, 0], derive: [0.05, 0.05, 0.04] });
      },
    },
    {
      id: 'ciel',
      nom: 'Le ciel bleu',
      format: 1.2,
      page: 11,
      alt: 'Au ras de l’herbe : il est couché, minuscule sous un immense ciel bleu que traversent quelques filets de brise.',
      async tourner(p) {
        plaine(p, { vues: [], gazon: { rayon: 20, brins: 0 }, vers: [0, 0.2, 0], rayon: 1.6 });
        const v = p.poser('vide', BLEU);
        p.action(() => v.position.copy(p.camera.position), { apres: true });
        const a = await burton(p, { expression: 'reverie' });
        a.regarder([-0.7, 5, 0.3], { tete: 0.2 });
        const g = p.poser('vitesse', {
          rayon: 0.9,
          vide: 0.3,
          hauteur: 5,
          nombre: 16,
          vitesse: 0.9,
          trait: 0.007,
          couleurs: ['#ffffff', '#eaf4f2'],
          pos: [2.4, 0.95, 0],
          rot: [0, 0, Math.PI / 2],
        });
        g.name = 'brise';
        p.cadrer({ de: [0.5, 0.42, 3.6], vers: [-0.05, 1, 0], focale: 27, derive: [0.2, 0.05, 0] });
      },
    },
    {
      id: 'herbe',
      nom: 'La paume dans l’herbe',
      format: 1.15,
      page: 11,
      alt: 'Sa main ouverte, posée à plat dans une herbe courte et drue.',
      async tourner(p) {
        plaine(p, { vues: [], gazon: { rayon: 6, brins: 1, centre: [0, 0.4] }, vers: [0, 0.1, 0.35], rayon: 0.7, soleil: [-2, 4, 2] });
        await burton(p, { expression: 'reverie' });
        p.cadrer({ de: [0.5, 0.4, 1.3], vers: [0, 0.05, 0.46], focale: 52, derive: [0.05, 0.02, 0] });
      },
    },
    {
      id: 'plaine',
      nom: 'À droite',
      format: 1.8,
      page: 12,
      alt: 'Il tourne la tête à droite : une plaine de gazon monte doucement vers des collines couvertes d’arbres, au pied de montagnes gigantesques.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.6]], gazon: { centre: [-0.5, 0.5] }, vers: [0, 0.2, 0], rayon: 1.8 });
        const a = await burton(p, { expression: 'surprise' });
        a.regarder([-1, 1, 6], { tete: 1 });
        p.cadrer({ de: [-1.7, 1.5, -3.6], vers: [0.6, 1.5, 6], focale: 25, derive: [0.25, 0.06, 0] });
      },
    },
    {
      id: 'collines',
      nom: 'Les arbres en couleurs',
      format: 1.9,
      page: 12,
      alt: 'Les collines, serrées d’arbres roses, pourpres, jaune vif et mauve foncé.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES + 0.2, 1.7]] });
        p.cadrer({ de: [0, 1.6, 6], vers: [-10, 5, 58], focale: 48, derive: [2.4, 0.2, 0], periode: 24 });
      },
    },
    {
      id: 'montagnes',
      nom: 'La muraille',
      format: 0.72,
      page: 12,
      alt: 'Des montagnes turquoise et noir, droites comme des murs, veinées comme du bois poli et tachées de lichen, montent jusqu’au ciel.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES - 0.35, 2]] });
        p.cadrer({ de: [0, 0.6, 8], vers: [18, 16, 58], focale: 27, derive: [1.6, 0, 0], periode: 24 });
      },
    },
    {
      id: 'corps',
      nom: 'La multitude',
      format: 1.9,
      page: 12,
      alt: 'De plus haut : autour de lui, jusqu’aux collines, des centaines de gens sont étendus dans l’herbe.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.6]], vers: [0, 0.2, 2], rayon: 5 });
        const a = await burton(p, { expression: 'surprise' });
        a.regarder([-0.6, 0.4, 6], { tete: 1 });
        await pale(p);
        p.cadrer({ de: [-1.6, 3.4, -5.2], vers: [0.6, 0.7, 6], focale: 27, derive: [0.5, 0.15, 0], periode: 20 });
        await semerGens(p, { zone: [-28, 28, 1.4, 46], pas: 2.3, vides: [[0, 0.6, 2.1]] });
      },
    },
    {
      id: 'pale',
      nom: 'Sa voisine du dessous',
      format: 1.5,
      page: 12,
      alt: 'Tout près de lui, endormie dans l’herbe, la femme très pâle qui flottait au-dessous de lui.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], gazon: { centre: [-0.7, 0.7], brins: 1.6 }, vers: [-0.5, 0.1, 0.7], rayon: 1.4 });
        const a = await burton(p, { expression: 'surprise' });
        a.regarder([-0.7, 0.15, 1.35], { tete: 1 });
        await pale(p);
        p.cadrer({ de: [-1.75, 0.85, -0.75], vers: [-0.45, 0.12, 0.85], focale: 38, derive: [0.08, 0.04, 0] });
        await semerGens(p, { zone: [-20, 20, 3.4, 30], pas: 2.5 });
      },
    },
    {
      id: 'effort',
      nom: 'Tourner la tête',
      format: 1.1,
      page: 12,
      alt: 'Le visage crispé par l’effort, la joue dans l’herbe, il parvient tout juste à tourner la tête à gauche.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], gazon: { centre: [-0.7, -0.2], brins: 1.2 }, vers: [-0.6, 0.1, 0], rayon: 1, soleil: [-1.5, 3.2, -4] });
        const a = await burton(p, { expression: 'effort', etat: { 'marques.sueur': 0.4 } });
        p.action((t) => a.regarder([-0.75, 0.25 + 0.05 * Math.sin(t * 5), -2.4], { tete: 0.92 + 0.08 * Math.sin(t * 1.1) }));
        p.cadrer({ de: [-0.5, 0.42, -1.5], vers: [-0.66, 0.15, 0], focale: 52, derive: [0.05, 0.02, 0] });
      },
    },
    {
      id: 'rive',
      nom: 'Le fleuve',
      format: 1.8,
      cadence: 60,
      page: 12,
      alt: 'À gauche, la plaine jonchée de corps descend jusqu’à un fleuve très large, vert et miroitant.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.6]], eau: 30, vers: [0, 0.2, -2], rayon: 5 });
        const a = await burton(p, { expression: 'surprise' });
        a.regarder([-0.6, 0.4, -6], { tete: 1 });
        p.cadrer({ de: [2.2, 4.4, 5.6], vers: [-1.2, 0.2, -9], focale: 27, derive: [0.5, 0.15, 0], periode: 20 });
        await semerGens(p, { zone: [-28, 28, -28, 2.5], pas: 2.3, vides: [[0, 0, 2]] });
      },
    },
    {
      id: 'est',
      nom: 'Le soleil se lève',
      format: 1.9,
      page: 12,
      alt: 'Sur l’autre rive, la même plaine, les mêmes collines, les mêmes montagnes ; le soleil vient de paraître au-dessus d’elles.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE - 0.3, 2.4]] });
        p.cadrer({ de: [0, 1.5, 12], vers: [-22, 14.5, -52], focale: 30, derive: [2.6, 0.2, 0], periode: 26 });
      },
    },
  ],
};
