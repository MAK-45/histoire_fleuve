/** Chapitre 1, p. 7. La chambre : il meurt dans les bras de sa femme, et la Mort entre par la porte. */
import * as THREE from 'three';
import { positionRepere } from '../../personnages/contacts.js';

const PORTE = { a: 1.35, l: 1, h: 2.15 };
const PIECE = {
  largeur: 5.4,
  profondeur: 5.6,
  hauteur: 3,
  murs: ['fond', 'gauche', 'droite'],
  mur: '#7d7a5c',
  soubassement: '#5a4232',
  bois: '#7a5238',
  nuances: 'douces',
  // Un peu plus grande que la porte : le cadre recouvre le bord du mur.
  ouverture: { mur: 'fond', a: PORTE.a, y: 0, l: PORTE.l + 0.1, h: PORTE.h + 0.05 },
};
/** Le lit : tête contre le mur de gauche ; son axe +Z (le pied) regarde vers +X. */
const LIT = { pos: [-1.5, 0, -0.75], rot: Math.PI / 2 };
const SEUIL = -PIECE.profondeur / 2;
const LAINE = ['#6d3038', '#7d3a3e', '#5c2932', '#8c4a48', '#64303c'];
const VISAGE = [-1.98, 1.14, -0.76];

const LAMPE = { lumiere: '#ffd08c', ombre: '#2f2750', penombre: 0.32 };
const DESERT = { lumiere: '#ffc27a', ombre: '#33274f', penombre: 0.3 };

/** porte : angle du battant ; dehors : le désert derrière ; ouverte : au cinéma, on enlève un mur pour que la lumière atteigne les acteurs. */
function chambre(p, { porte = 0, dehors = false, ouverte = false, decale = 0 } = {}) {
  p.fond('#1d1826');
  const murs = p.poser('piece', PIECE);
  if (ouverte) murs.traverse((o) => (o.castShadow = false));
  p.poser('lit', { ...LIT, bois: '#5a3524', clair: '#7b4c31', couverture: LAINE, etoiles: false, corps: { x: 0, large: 0.36, haut: 0.15, fin: 0.66, pieds: 0.05 } });
  p.poser('chevet', { pos: [-2.42, 0, 0.32], rot: Math.PI / 2, fioles: true });
  p.poser('lampe', { pos: [-2.42, 0.718, 0.3] });
  const battant = p
    .poser('porte', { pos: [PORTE.a, 0, SEUIL - 0.06], l: PORTE.l, h: PORTE.h, angle: porte, gonds: 'droite', couleur: '#6a4430', cadre: '#54372a' })
    .getObjectByName('battant');
  if (dehors) desert(p, { decale });
  return battant;
}

/** Ce qu'il y a derrière la porte cette nuit-là : non pas le couloir, mais le désert. decale : le ciel se pousse vers la droite quand on regarde de biais. */
function desert(p, { vent = 1, decale = 0 } = {}) {
  p.poser('dune', { pos: [PORTE.a, 0, SEUIL - 7.16], largeur: 16, profondeur: 14, relief: 1.3 });
  const ciel = p.poser('lointain', { pos: [PORTE.a + decale, -1.4, SEUIL - 15], largeur: 34, hauteur: 13, horizon: 0.16, temps: 'desert', eau: false, arbres: false });
  ciel.traverse((o) => (o.castShadow = false));
  if (vent) p.poser('sable', { pos: [PORTE.a, 0, SEUIL - 2.4], zone: [6, 3.6], hauteur: 3, densite: vent });
}

/** Le vieil homme à demi couché, sa femme derrière lui, qui le tient contre elle. */
async function couple(p, { expression = 'douleur', plainte = 'tristesse', regard = null } = {}) {
  const lit = new THREE.Group();
  lit.position.set(...LIT.pos);
  lit.rotation.y = LIT.rot;
  p.scene.add(lit);
  const lui = await p.acteur('triestin', { tenue: 'lit', geste: 'alite', dans: lit, pos: [0.05, 0, -0.3], assise: 0.5, expression });
  const elle = await p.acteur('epouse', { tenue: 'maison', geste: 'bercer', dans: lit, pos: [-0.06, 0, -0.64], assise: 0.56, expression: plainte });
  if (regard) lui.regarder(regard, { tete: 0.5 });
  // Une main sur son cœur, l'autre autour de son épaule.
  const [coeur, bras] = [new THREE.Vector3(), new THREE.Vector3()];
  p.action(
    () => {
      coeur.copy(positionRepere(lui, 'sternum'));
      bras.copy(positionRepere(lui, 'brasG'));
    },
    { apres: false },
  );
  elle.saisir('r', { point: coeur, doigts: [0.9, 0.4, 0.05], paume: [0.05, -0.5, -0.85], coude: [-0.8, -0.5, 0.35], ecart: [0.05, 0.02, 0.01] });
  elle.saisir('l', { point: bras, doigts: [-0.25, -0.5, 0.8], paume: [-1, -0.1, -0.1], coude: [1, -0.4, 0.1], ecart: [0.01, 0.02, 0] });
  return { lui, elle, lit };
}

/** L'eunuque : turban, sabre au poing, les pieds perdus dans un nuage. */
async function eunuque(p, { ech = 1.28, geste = 'glisser', sabre = true, nuee = true, ...o } = {}) {
  const g = new THREE.Group();
  p.scene.add(g);
  const a = await p.acteur('eunuque', { geste, dans: g, expression: 'neutre', ...o });
  a.objet.scale.setScalar(ech);
  const turban = new THREE.Group();
  p.poser('turban', { dans: turban });
  a.coiffer(turban);
  const lame = new THREE.Group();
  if (sabre) {
    a.objet.add(lame);
    p.poser('cimeterre', { dans: lame });
    a.saisir('r', { objet: lame, p: [0, 0, 0], doigts: [0.2, 0, 1], paume: [1, 0, -0.1], epaisseur: 0.03, bout: 0.8 });
  }
  if (nuee) p.poser('nuee', { dans: g, rayon: 0.75 * ech, hauteur: 0.3 * ech, couleurs: ['#e8d3c4', '#cdb0ab', '#f7e6cf', '#a98d9c'] });
  return { a, g, lame, turban };
}

export default {
  titre: 'La chambre',
  rangs: [['etreinte'], ['cri', 'porte'], ['dromadaire', 'grelots'], ['visage', 'cimeterre'], ['mort']],
  plans: [
    {
      id: 'etreinte',
      nom: 'Plan d’ensemble',
      format: 2.1,
      page: 7,
      alt: 'Une chambre du dix-neuvième siècle, la nuit, à la lueur d’une lampe à pétrole. Dans le lit, une femme aux cheveux gris serre contre elle un vieil homme en chemise ; la porte, au fond, est fermée.',
      async tourner(p) {
        p.ambiance(LAMPE);
        p.lumiere({ depuis: [-1.5, 2.3, 2.4], vers: [-1, 0.6, -0.8], rayon: 3.4, carte: 2048 });
        chambre(p);
        await couple(p);
        p.cadrer({ de: [0.52, 1.42, 1.6], vers: [-0.83, 1, -1.08], focale: 33, derive: [-0.14, 0, -0.08] });
      },
    },
    {
      id: 'cri',
      nom: 'Gros plan',
      format: 1,
      page: 7,
      alt: 'Le visage du vieil homme, moustache grise et tempes creuses, la bouche ouverte sur un cri ; sa femme se penche sur lui.',
      async tourner(p) {
        p.ambiance(LAMPE);
        p.lumiere({ depuis: [-1.2, 2.2, 1.6], vers: [-2, 1, -0.75], rayon: 1.2 });
        chambre(p);
        const { lui } = await couple(p, { expression: 'cri' });
        lui.regarder([1.35, 1.5, -2.8], { tete: 0.35 });
        // Le cri enfle, retombe, reprend.
        p.action((t) => lui.exprimer('cri', 0.7 + 0.3 * Math.sin(t * 1.3)));
        p.cadrer({ de: [-0.95, 1.22, -0.35], vers: [-1.99, 1.17, -0.74], focale: 62, derive: [-0.05, 0, 0] });
      },
    },
    {
      id: 'porte',
      nom: 'La porte',
      format: 1.35,
      page: 7,
      alt: 'Par-dessus l’épaule de la femme : la porte de la chambre s’entrouvre, une lame de lumière brûlante traverse le plancher jusqu’au lit.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffb65e', ombre: '#2f2650', penombre: 0.2 });
        p.lumiere({ depuis: [3.6, 3, -6], vers: [0, 0, -1.2], rayon: 3.2, carte: 2048 });
        const battant = chambre(p, { dehors: true, decale: 11 });
        const lame = p.poser('lueur', { pos: [PORTE.a - 0.2, 0.006, SEUIL + 0.06], rot: -0.66, largeur: 0.5, evasement: 0.95, longueur: 2.35, densite: 1.1 });
        // La porte s'ouvre d'elle-même : la lame de lumière s'élargit avec elle.
        p.action((t) => {
          const o = 0.5 - 0.5 * Math.cos(Math.min(1, t / 5) * Math.PI);
          battant.rotation.y = 0.42 + 0.4 * o;
          lame.scale.x = 0.6 + 0.4 * o;
        });
        await couple(p, { expression: 'peur', regard: [1.35, 1.2, -2.8] });
        p.cadrer({ de: [-2.45, 1.72, 0.3], vers: [0.72, 0.8, -2.5], focale: 30, derive: [0.1, 0, 0] });
      },
    },
    {
      id: 'dromadaire',
      nom: 'Au-dehors',
      format: 0.82,
      page: 7,
      alt: 'Dans l’entrebâillement de la porte, sous un ciel de braise, un dromadaire noir et gigantesque se dresse entre les dunes.',
      async tourner(p) {
        p.ambiance({ ...DESERT, penombre: 0.4 });
        p.lumiere({ depuis: [4.6, 4, -4], vers: [PORTE.a, 2, SEUIL - 7], rayon: 6, carte: 2048 });
        chambre(p, { porte: 1.4, dehors: true });
        p.poser('dromadaire', { pos: [PORTE.a + 1.12, -0.05, SEUIL - 8.7], rot: -0.42, ech: 2.05 });
        p.cadrer({ de: [PORTE.a - 0.12, 0.95, -1.05], vers: [PORTE.a - 0.08, 1.42, -3.6], focale: 24, derive: [0.1, 0, 0] });
      },
    },
    {
      id: 'grelots',
      nom: 'Insert',
      format: 1.2,
      cadence: 60,
      page: 7,
      alt: 'Gros plan sur le harnais rouge et or du dromadaire : le vent de sable agite une rangée de grelots.',
      async tourner(p) {
        p.ambiance({ ...DESERT, penombre: 0.4 });
        p.lumiere({ depuis: [3, 3.4, 1.4], vers: [0.2, 1.3, 1], rayon: 1.6 });
        p.fond('#e9984e');
        const ciel = p.poser('lointain', { pos: [0, -2.6, -7], largeur: 24, hauteur: 9, horizon: 0.3, temps: 'desert', eau: false, arbres: false });
        ciel.traverse((o) => (o.castShadow = false));
        p.poser('dromadaire', { pos: [0, 0, 0], rot: 0.35, vent: 1.5 });
        p.poser('sable', { pos: [0.4, 0.2, 0.9], zone: [6, 1.3], hauteur: 2.4, densite: 2, vitesse: 2.6 });
        p.cadrer({ de: [2.4, 1, 2.6], vers: [0.38, 1.06, 1.05], focale: 74, derive: [0.06, 0.02, 0] });
      },
    },
    {
      id: 'visage',
      nom: 'Dans l’encadrement',
      format: 0.92,
      page: 7,
      alt: 'Un visage noir démesuré, coiffé d’un turban clair, remplit tout l’encadrement de la porte et regarde dans la chambre.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffc88a', ombre: '#2b2148', penombre: 0.36 });
        p.lumiere({ depuis: [-1.2, 2.4, 0.6], vers: [PORTE.a, 1, SEUIL], rayon: 2.2, carte: 2048 });
        chambre(p, { porte: 1.45, dehors: true });
        const { a, g } = await eunuque(p, { ech: 4.4, sabre: false, nuee: false });
        g.position.set(PORTE.a - 0.02, -7.86, SEUIL - 1.02);
        a.regarder([-1.2, 1.1, 0], { tete: 0.35 });
        p.action((t) => (g.position.z = SEUIL - 1.02 + 0.08 * Math.sin(t * 0.5)));
        p.cadrer({ de: [0.55, 1.12, -0.35], vers: [PORTE.a - 0.03, 1.12, SEUIL], focale: 33, derive: [0.1, 0, 0] });
      },
    },
    {
      id: 'cimeterre',
      nom: 'Le seuil',
      format: 0.86,
      page: 7,
      alt: 'L’eunuque franchit le seuil, immense, un cimeterre géant dressé dans la main, porté par une nuée qui roule sous sa robe.',
      async tourner(p) {
        p.ambiance({ ...DESERT, penombre: 0.38 });
        p.lumiere({ depuis: [-0.9, 3.1, 1.4], vers: [1, 1.2, -2], rayon: 2.6, carte: 2048 });
        chambre(p, { porte: 1.5, dehors: true });
        const { a, g, lame } = await eunuque(p, { ech: 1.12, rot: -0.35 });
        lame.position.set(-0.36, 1.08, 0.34);
        lame.rotation.set(0.1, 0.5, 0.12);
        a.regarder([-1.8, 1.1, 0.6], { tete: 0.5 });
        p.action((t) => g.position.set(PORTE.a - 0.1 - 0.12 * Math.sin(t * 0.45), 0.1 + 0.025 * Math.sin(t * 0.9), SEUIL + 0.5 + 0.22 * Math.sin(t * 0.45)));
        p.cadrer({ de: [-0.3, 0.5, 1.15], vers: [PORTE.a - 0.22, 1.3, SEUIL + 0.4], focale: 26, derive: [0.12, 0, 0] });
      },
    },
    {
      id: 'mort',
      nom: 'Face à face',
      format: 1.9,
      page: 7,
      alt: 'Penché au-dessus du lit, l’eunuque tend la main vers le vieil homme, que sa femme serre de toutes ses forces.',
      async tourner(p) {
        p.ambiance({ ...DESERT, penombre: 0.34 });
        p.lumiere({ depuis: [2.2, 3.4, -4.2], vers: [-1, 1, -0.7], rayon: 2.8, carte: 2048 });
        chambre(p, { porte: 1.5, dehors: true, ouverte: true });
        await couple(p, { expression: 'peur', regard: [0, 1.9, -0.95] });
        const { a, g, lame } = await eunuque(p, { ech: 1.02, geste: 'reclamer', rot: -Math.PI / 2 });
        g.position.set(-0.12, 0.1, -1.02);
        lame.position.set(-0.46, 0.96, 0.02);
        lame.rotation.set(-0.5, 0.2, -0.3);
        a.regarder(VISAGE, { tete: 0.7 });
        p.action((t) => (g.position.y = 0.1 + 0.02 * Math.sin(t * 0.9)));
        p.cadrer({ de: [1.05, 1.55, 1.0], vers: [-1.18, 1.2, -0.85], focale: 30, derive: [0.1, 0, 0.05] });
      },
    },
  ],
};
