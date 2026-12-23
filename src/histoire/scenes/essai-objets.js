/**
 * Planche d'essai, hors récit : une personne et une chose. Chaque plan montre une façon de tenir, à recopier (skill tenir-et-toucher).
 * Les objets sont des gabarits aux mesures vraies ; dans une scène du livre, prendre un asset.
 */
import * as THREE from 'three';
import { lisse } from '../../moteur/geo.js';
import { positionRepere } from '../../personnages/contacts.js';
import { amener, barre, bord, boule, braquer, cogner, entre, pincer, plat, plume, porter, prendre } from '../../personnages/prises.js';
import { boite, elle, essai, gabarit, lui, tige } from '../gabarits.js';

const V = (...a) => new THREE.Vector3(...a);
const VERRE = { h: 0.12, rayon: 0.034 };
const verre = (p, o) => gabarit(p, 'verre', tige([0, 0, 0], [0, VERRE.h, 0], VERRE.rayon, '#8fb7c2'), o);
const BOUTEILLE = { h: 0.3, rayon: 0.037 };
const bouteille = (p, o) =>
  gabarit(
    p,
    'bouteille',
    (k) => {
      tige([0, 0, 0], [0, 0.19, 0], BOUTEILLE.rayon, '#2f4a35')(k);
      tige([0, 0.18, 0], [0, BOUTEILLE.h, 0], 0.0145, '#2f4a35')(k);
    },
    o,
  );
const epee = (p, o) =>
  gabarit(
    p,
    'epee',
    (k) => {
      tige([0, 0, 0], [0, 0.16, 0], 0.014, '#4a2f1f')(k);
      k.bloc(0.18, 0.018, 0.024, [0, 0.17, 0], '#b58a3a', { largeur: 0.014, longueur: 0.06, charge: 0.3 });
      k.bloc(0.042, 0.72, 0.008, [0, 0.54, 0], '#b9c4c9', { largeur: 0.016, longueur: 0.2, charge: 0.3 });
    },
    o,
  );
/** Une table à hauteur de main devant quelqu'un d'assis à l'origine, ou debout. */
const DESSUS = 0.7655;
async function attable(p, qui, o = {}) {
  p.poser('chaise', { pos: [0, 0, 0] });
  p.poser('table', { pos: [-0.05, 0, 0.87], rot: Math.PI / 2, tasse: false });
  return qui(p, { geste: 'attable', pos: [0, 0, 0.03], assise: 0.545, ...o });
}

/** Devant une porte ou un mur, la caméra se met du côté de la personne. */
const DEDANS = { de: [-2.1, 1.65, -1.1], vers: [-0.1, 1.2, 0.25], focale: 40 };

export default {
  titre: 'Tenir des objets',
  horsRecit: true,
  plans: [
    essai(
      'boire',
      'Porter un verre à ses lèvres',
      'boire verre gorgée tasse bouteille gourde coupe chope lèvres café thé vin eau trinquer goulot',
      'Un homme debout boit une gorgée, le verre penché contre ses lèvres.',
      async (p) => {
        const a = await lui(p);
        const v = verre(p, { rot: [-0.75, 0, 0] });
        // Le bord du verre reste aux lèvres : le verre suit la bouche, la main suit le verre.
        p.action(() => amener(v, [0, VERRE.h, -VERRE.rayon * 0.8], positionRepere(a, 'bouche')));
        a.saisir('r', barre({ objet: v, p: [0, 0.055, 0], rayon: VERRE.rayon, pouce: 1, coude: [-0.6, -1, 0.2] }));
      },
    ),
    essai(
      'prendre',
      'Prendre une chose, puis la lâcher',
      'prendre saisir attraper poser reposer déposer lâcher lever soulever servir ranger verre table se pencher penché',
      'Un homme penché au-dessus d’une table repose un verre, retire sa main, puis le reprend.',
      async (p) => {
        p.poser('table', { pos: [0, 0, 0.72], tasse: false });
        // Bien droit, on n'atteint pas une table : on se penche, et ce qui y est posé se prend par-dessus.
        const a = await lui(p, { geste: 'penche' });
        const v = verre(p, { pos: [-0.18, DESSUS, 0.5] });
        const prise = boule({ objet: v, p: [0, 0.1, 0], rayon: 0.036, paume: [0, -1, 0] });
        a.saisir('r', prise);
        // À l'instant zéro, le verre est en main : c'est l'image fixe du téléphone. La main s'en va quand il est posé, revient avant qu'il bouge.
        p.action((t) => {
          const x = t % 8;
          v.position.y = DESSUS + 0.16 * (1 - lisse(1.4, 2.4, x) + lisse(6.8, 8, x));
          prise.force = 1 - lisse(2.6, 3.6, x) + lisse(5.6, 6.6, x);
        });
        a.regarder(v, { tete: 0.7 });
      },
      { de: [-2.1, 1.45, 1.3], vers: [0, 0.98, 0.25], focale: 38 },
    ),
    essai(
      'verser',
      'Verser à boire',
      'verser servir remplir couler bouteille carafe cruche pichet théière cafetière arroser arrosoir vin eau thé café verre tasse bol',
      'Un homme attablé verse à boire : la bouteille penchée dans la main droite, le verre tenu de la gauche.',
      async (p) => {
        const a = await attable(p, lui);
        const v = verre(p, { pos: [0.12, DESSUS, 0.5] });
        const b = bouteille(p);
        // Tout part du verre : le goulot reste au-dessus de lui, la bouteille tourne autour du goulot, la main suit la bouteille.
        const goulot = V(0.1, DESSUS + VERRE.h + 0.07, 0.5);
        p.action((t) => {
          b.rotation.z = -1.8 - 0.03 * Math.sin(t * 0.8);
          amener(b, [0, BOUTEILLE.h, 0], goulot);
        });
        gabarit(p, 'filet', tige([0, 0, 0], [0.02, -0.12, 0], 0.003, '#8a2a3c'), { pos: goulot.toArray() });
        a.saisir('r', barre({ objet: b, p: [0, 0.09, 0], rayon: BOUTEILLE.rayon, pouce: 1 }));
        a.saisir('l', barre({ objet: v, p: [0, 0.05, 0], rayon: VERRE.rayon, pouce: 1 }));
        a.regarder(v, { tete: 0.7 });
      },
      { de: [-0.95, 1.55, 1.75], vers: [0, 0.98, 0.35] },
    ),
    essai(
      'fumer',
      'Une cigarette entre les doigts',
      'fumer cigarette cigare pipe joint mégot aiguille bague pièce pincer petit doigts allumette bouchée manger grignoter thermomètre',
      'Une femme tient une cigarette à ses lèvres, entre le pouce et l’index.',
      async (p) => {
        const a = await elle(p);
        const c = gabarit(p, 'cigarette', tige([0, 0, 0], [0, 0, 0.085], 0.004, '#efe6d2'), { rot: [0.25, -0.35, 0] });
        p.action(() => amener(c, [0, 0, 0.006], positionRepere(a, 'bouche')));
        a.saisir('r', pincer({ objet: c, p: [0, 0, 0.035], axe: [0, 0, 1], rayon: 0.004, coude: [-0.5, -1, 0.1] }));
      },
    ),
    essai(
      'telephoner',
      'Un appareil contre l’oreille',
      'téléphone téléphoner appel appeler portable combiné écouter oreille radio appareil',
      'Un homme tient un téléphone contre son oreille.',
      async (p) => {
        // La pose amène la main à l'oreille ; l'appareil, plat, est mis dedans : son dos contre la paume, sa longueur le long des doigts.
        const a = await lui(p, { geste: 'telephone' });
        const t = gabarit(p, 'telephone', boite(0.07, 0.145, 0.011, '#2b2f36'));
        a.tenir('r', t, { p: [0, 0.07, -0.006], axe: [1, 0, 0], paume: [0, 0, 1], main: { barre: 0.03 } });
      },
    ),
    essai(
      'ecrire',
      'Écrire à une table',
      'écrire stylo crayon plume pinceau dessiner signer lettre papier feuille carnet noter peindre table bureau attablé',
      'Une femme attablée écrit : le stylo dans la main droite, la main gauche à plat sur la feuille.',
      async (p) => {
        const a = await attable(p, elle);
        gabarit(p, 'feuille', boite(0.21, 0.004, 0.297, '#f2ead6'), { pos: [-0.04, DESSUS + 0.008, 0.6] });
        // La pointe est à l'origine du stylo, le corps vers +Z.
        const s = gabarit(p, 'stylo', tige([0, 0, 0], [0, 0, 0.15], 0.005, '#2f6f8f'), { rot: [-0.95, Math.PI + 0.75, 0] });
        p.action((t) => s.position.set(-0.09 + 0.02 * Math.sin(t * 0.9), DESSUS + 0.013 + 0.001 * Math.sin(t * 9), 0.57));
        a.saisir('r', plume({ objet: s, p: [0, 0, 0.038], coude: [-1, -0.4, -0.2] }));
        a.saisir('l', plat({ point: V(0.08, DESSUS + 0.012, 0.54), doigts: [-0.75, 0, 0.65], coude: [1, -0.3, -0.2] }));
        a.regarder([-0.06, DESSUS, 0.62], { tete: 0.8 });
      },
      { de: [-0.95, 1.55, 1.75], vers: [0, 0.98, 0.35] },
    ),
    essai(
      'lire',
      'Un livre ouvert dans les deux mains',
      'lire livre journal carte lettre page feuilleter album cahier tablette plateau cadre photo',
      'Un homme debout lit un grand livre ouvert qu’il tient par les bords.',
      async (p) => {
        const a = await lui(p, { geste: 'lire' });
        const l = p.poser('livre', { pos: [0, 1.12, 0.36], ech: 0.72 });
        l.rotation.set(0.75, Math.PI, 0, 'YXZ');
        // Le livre lui fait face : sa gauche à lui est du côté des x négatifs du livre.
        a.saisir('lr', prendre(l, 'bords', { coude: [0.6, -1, 0] }));
        a.regarder([0, 1.12, 0.36], { tete: 0.8 });
      },
    ),
    essai(
      'porte',
      'La main sur un bouton de porte',
      'porte poignée bouton ouvrir fermer entrer sortir serrure loquet tiroir',
      'Un homme pose la main sur le bouton d’une porte fermée.',
      async (p) => {
        const porte = p.poser('porte', { pos: [0, 0, 0.55], rot: Math.PI });
        const a = await lui(p, { pos: [-0.16, 0, 0] });
        a.saisir('r', prendre(porte, 'bouton'));
        a.regarder([-0.4, 1.05, 0.5], { tete: 0.7 });
      },
      DEDANS,
    ),
    essai(
      'ouvrir',
      'Ouvrir une porte',
      'ouvrir fermer porte tirer pousser battant entrer sortir portail volet armoire poignée entrouvrir',
      'Un homme ouvre une porte en la tirant vers lui.',
      async (p) => {
        const porte = p.poser('porte', { pos: [0, 0, 0.55], rot: Math.PI });
        const a = await lui(p, { pos: [-0.02, 0, 0] });
        // Le bouton suit le battant, la main suit le bouton.
        const battant = porte.getObjectByName('battant');
        p.action((t) => (battant.rotation.y = -0.05 - 0.36 * (0.5 - 0.5 * Math.cos(t * 1.2))));
        a.saisir('r', prendre(porte, 'bouton'));
        a.regarder([-0.4, 1.3, 0.8], { tete: 0.7 });
      },
      DEDANS,
    ),
    essai(
      'caisse',
      'Porter une caisse à deux mains',
      'caisse carton boîte porter coffre paquet colis soulever ballot meuble malle seau',
      'Une femme porte une caisse de bois contre elle, une main de chaque côté.',
      async (p) => {
        const a = await elle(p, { geste: 'porter' });
        const c = gabarit(p, 'caisse', boite(0.42, 0.26, 0.3, '#a57a48'), { pos: [0, 0.92, 0.36] });
        a.saisir('lr', entre({ objet: c, p: [0, 0.07, 0.02], largeur: 0.42, doigts: [0, -0.25, 1], coude: [0.6, -0.6, -0.6] }));
      },
    ),
    essai(
      'bol',
      'Un bol entre les paumes',
      'bol écuelle ballon boule crâne vase lanterne ronde rond creux paumes offrir recueillir assiette soupe',
      'Un homme tient un bol au creux de ses deux mains, devant lui.',
      async (p) => {
        const a = await lui(p);
        const b = gabarit(p, 'bol', (k) => k.rond(0.075, 0.045, 0.075, [0, 0.045, 0], '#b8693c', { largeur: 0.02, longueur: 0.07, charge: 0.3 }), { pos: [0, 1.17, 0.36] });
        a.saisir('lr', entre({ objet: b, p: [0, 0.04, 0], largeur: 0.146, rond: true }));
        a.regarder([0, 1.2, 0.36], { tete: 0.7 });
      },
    ),
    essai(
      'valise',
      'Une valise au bout du bras',
      'valise sac seau panier bagage mallette pendre bout bras anse lanterne porter marche marcher',
      'Une femme marche, une valise à la main.',
      async (p) => {
        const a = await elle(p, { geste: 'marche' });
        const v = gabarit(
          p,
          'valise',
          (k) => {
            boite(0.46, 0.32, 0.14, '#7b4a2c')(k);
            tige([-0.06, 0.37, 0], [0.06, 0.37, 0], 0.011, '#3a261b')(k);
            for (const x of [-0.06, 0.06]) tige([x, 0.31, 0], [x, 0.37, 0], 0.007, '#3a261b')(k);
          },
          { rot: [0, Math.PI / 2, 0] },
        );
        // Ce qui pèse pend droit : la valise a son propre balancement, la main la suit. La paume regarde la cuisse.
        p.action((t) => v.position.set(-0.27, 0.42, 0.04 + 0.05 * Math.sin(t * 5.5)));
        a.saisir('r', barre({ objet: v, p: [0, 0.37, 0], axe: [1, 0, 0], rayon: 0.011, paume: [0, 0, 1] }));
      },
      { vers: [-0.05, 0.85, 0], de: [-1.7, 1.2, 2.6] },
    ),
    essai(
      'canne',
      'S’appuyer sur une canne',
      'canne pommeau appuyer s’appuyer boiter vieillard vieux bâton béquille parapluie',
      'Un homme s’appuie sur le pommeau d’une canne plantée à côté de lui.',
      async (p) => {
        const a = await lui(p);
        const c = gabarit(p, 'canne', tige([0, 0, 0], [0, 0.93, 0], 0.013, '#c08a4a'), { pos: [-0.33, 0, 0.3] });
        a.saisir('r', boule({ objet: c, p: [0, 0.93, 0], rayon: 0.02, paume: [0, -1, 0] }));
      },
      { vers: [-0.05, 0.95, 0.1], de: [-1.5, 1.4, 2.6] },
    ),
    essai(
      'baton',
      'Un long bâton planté',
      'bâton lance pique hampe drapeau perche pieu bourdon mât tige barre poteau planté debout balai',
      'Une femme tient un long bâton planté devant elle.',
      async (p) => {
        const a = await elle(p);
        // Une barre debout se prend à hauteur de coude ou plus haut, jamais au bout d'un bras qui pend.
        const b = gabarit(p, 'baton', tige([0, 0, 0], [0, 1.75, 0], 0.016, '#7a5533'), { pos: [-0.3, 0, 0.36] });
        a.saisir('r', barre({ objet: b, p: [0, 1.22, 0], rayon: 0.016 }));
      },
      { vers: [-0.05, 1, 0.1], de: [-1.5, 1.4, 2.7] },
    ),
    essai(
      'epee',
      'Brandir une lame',
      'épée lame sabre cimeterre couteau poignard dague brandir menacer torche marteau massue gourdin arme cylindre matraque',
      'Un homme tient une épée dressée devant lui.',
      async (p) => {
        const a = await lui(p, { expression: 'determination' });
        const e = epee(p, { pos: [-0.3, 1.16, 0.36], rot: [0.35, 0, 0.2] });
        a.saisir('r', barre({ objet: e, p: [0, 0.08, 0], rayon: 0.014, pouce: 1 }));
      },
    ),
    essai(
      'sabrer',
      'Une lame qui suit un geste filmé',
      'coup épée sabre frapper combat attaque hache fouet abattre trancher bâton gourdin arme filmé',
      'Un homme donne un coup d’épée.',
      async (p) => {
        const a = await lui(p, { geste: 'coupEpee', expression: 'effort' });
        // Le mouvement vient de la base : c'est la lame qui suit la main, comme si elle la prolongeait.
        a.tenir('r', epee(p), { p: [0, 0.08, 0], axe: [0, 1, 0], paume: [0, 0, 1], main: { barre: 0.014 } });
      },
      { vers: [0, 1.05, 0.2], de: [-1.7, 1.4, 2.8], focale: 38 },
    ),
    essai(
      'pagaie',
      'Pagayer, une main en haut, une main en bas',
      'pagaie rame ramer pagayer canoë barque pirogue aviron perche pelle bêche balai fourche faux',
      'Un homme assis plonge une pagaie du côté gauche.',
      async (p) => {
        const a = await lui(p, { geste: 'assisChaise', assise: 0.45 });
        gabarit(p, 'banc', boite(0.5, 0.45, 0.3, '#8a6238'), { pos: [0, 0, -0.02] });
        const r = p.poser('pagaie', { pos: [0.52, 0.02, 0.52] });
        r.rotation.set(-0.12, 0, 0.33);
        // La main du haut coiffe l'olive ; celle du bas serre le manche.
        a.saisir('r', prendre(r, 'olive'));
        a.saisir('l', prendre(r, 'manche'));
        a.regarder([0.3, 0.9, 3], { tete: 0.6 });
      },
      { vers: [0.05, 0.85, 0.2], de: [-1.5, 1.4, 2.7], focale: 40 },
    ),
    essai(
      'corde',
      'Tirer sur une corde',
      'corde tirer tension traîner amarre câble laisse rêne rênes haler hisser filet chaîne',
      'Un homme, de profil, tire à deux mains sur une corde tendue.',
      async (p) => {
        // On tire de profil : la corde passe en travers, devant le ventre, et les avant-bras la prennent d'équerre.
        const a = await lui(p, { rot: -Math.PI / 2, expression: 'effort' });
        const c = gabarit(p, 'corde', tige([0, -0.1, -0.4], [0, 0.2, 2], 0.012, '#c3a26a'), { pos: [-0.36, 1.12, 0] });
        // Sa gauche est du côté où file la corde : la main gauche va devant.
        a.saisir('l', barre({ objet: c, p: [0, -0.02, 0.24], axe: [0, 0.12, 1], rayon: 0.012 }));
        a.saisir('r', barre({ objet: c, p: [0, -0.05, -0.02], axe: [0, 0.12, 1], rayon: 0.012 }));
        a.regarder([-0.4, 1.3, 4], { tete: 0.8 });
      },
      { de: [-2.2, 1.6, 1.9], vers: [-0.1, 1.15, 0.2] },
    ),
    essai(
      'trancher',
      'Couper du pain',
      'couper trancher pain couteau cuisine cuisiner viande table découper scie scier planche',
      'Une femme debout coupe un pain sur une table, l’autre main posée dessus.',
      async (p) => {
        const a = await elle(p, { pos: [0.08, 0, 0.08] });
        p.poser('table', { pos: [0, 0.12, 0.66], rot: Math.PI / 2, tasse: false });
        const pain = gabarit(p, 'pain', (k) => k.rond(0.13, 0.055, 0.07, [0, 0.05, 0], '#c18a4a', { largeur: 0.024, longueur: 0.09, charge: 0.4 }), {
          pos: [0.06, DESSUS + 0.12, 0.42],
        });
        const c = gabarit(
          p,
          'couteau',
          (k) => {
            tige([0, 0, 0], [0, 0, 0.11], 0.012, '#4a2f1f')(k);
            k.bloc(0.003, 0.028, 0.19, [0, -0.006, 0.205], '#c2ccd0', { largeur: 0.012, longueur: 0.1, charge: 0.25 });
          },
          { rot: [0.1, 0.75, 0] },
        );
        p.action((t) => c.position.set(-0.15 + 0.03 * Math.sin(t * 5), DESSUS + 0.235, 0.3 + 0.05 * Math.sin(t * 5)));
        a.saisir('r', barre({ objet: c, p: [0, 0, 0.055], axe: [0, 0, 1], rayon: 0.012, pouce: 1 }));
        a.saisir('l', plat({ objet: pain, p: [0.05, 0.105, 0], doigts: [-0.3, 0, 1] }));
        a.regarder([0, DESSUS + 0.15, 0.42], { tete: 0.8 });
      },
      { vers: [0, 1.1, 0.25] },
    ),
    essai(
      'service',
      'Porter un verre sur la paume',
      'plateau servir verre paume porter serveur offrir posé debout bougie chandelier',
      'Un homme porte un verre debout sur sa paume ouverte.',
      async (p) => {
        const a = await lui(p);
        const v = verre(p, { pos: [-0.22, 1.22, 0.27] });
        a.saisir('r', porter({ objet: v, rayon: VERRE.rayon, coude: [-0.4, -1, 0] }));
        a.regarder([-0.22, 1.28, 0.27], { tete: 0.5 });
      },
    ),
    essai(
      'lancer',
      'Une pierre prête à partir',
      'lancer pierre jeter caillou balle boule projectile grenade fruit fronde',
      'Une femme lève une pierre, le bras armé en arrière.',
      async (p) => {
        const a = await elle(p, { rot: -0.4 });
        const s = gabarit(p, 'pierre', (k) => k.rond(0.036, 0.034, 0.036, [0, 0, 0], '#77706a', { largeur: 0.016, longueur: 0.04, charge: 0.4 }));
        p.action((t) => s.position.set(-0.44, 1.6 + 0.02 * Math.sin(t * 2), -0.02 - 0.03 * Math.sin(t * 2)).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -0.4));
        a.saisir('r', boule({ objet: s, rayon: 0.034, coude: [-1, -0.2, -0.3] }));
        a.regarder([1.2, 1.4, 3], { tete: 0.7 });
      },
    ),
    essai(
      'echelle',
      'Grimper à une échelle',
      'échelle grimper barreau barreaux monter descendre escalader grille cage barrière mât',
      'Un homme grimpe à une échelle, mains et pieds sur les barreaux.',
      async (p) => {
        const a = await lui(p, { pos: [0, 0.2, 0] });
        const e = gabarit(
          p,
          'echelle',
          (k) => {
            for (const x of [-0.22, 0.22]) tige([x, 0, 0], [x, 2.7, 0], 0.022, '#9a7140')(k);
            for (let i = 1; i < 9; i++) tige([-0.22, i * 0.3, 0], [0.22, i * 0.3, 0], 0.015, '#b48a52')(k);
          },
          { pos: [0, 0, 0.42], rot: [0.08, 0, 0] },
        );
        a.saisir('r', barre({ objet: e, p: [-0.14, 1.8, 0], axe: [1, 0, 0], rayon: 0.015 }));
        a.saisir('l', barre({ objet: e, p: [0.14, 1.5, 0], axe: [1, 0, 0], rayon: 0.015 }));
        a.appuyer('l', { objet: e, p: [0.12, 0.6, -0.06] });
        a.appuyer('r', { objet: e, p: [-0.12, 0.3, -0.06] });
        a.regarder([0, 3, 0.6], { tete: 0.6 });
      },
      { vers: [0, 1.25, 0.2], de: [-2.1, 1.7, 1.9], focale: 34, format: 0.8 },
    ),
    essai(
      'rampe',
      'Les deux mains sur une rampe',
      'rampe garde-fou balustrade balcon bastingage barrière barreau guidon volant s’appuyer deux mains',
      'Une femme s’appuie des deux mains sur une rampe, devant elle.',
      async (p) => {
        const a = await elle(p);
        const r = gabarit(p, 'rampe', tige([-1.1, 0, 0], [1.1, 0, 0], 0.022, '#6d4a2d'), { pos: [0, 0.98, 0.36] });
        a.saisir('lr', barre({ objet: r, p: [0.3, 0, 0], axe: [1, 0, 0], rayon: 0.022, paume: [0, -1, 0] }));
      },
    ),
    essai(
      'muret',
      'Une main sur un rebord',
      'muret rebord mur bord fenêtre plat-bord barque rive bassin s’appuyer poser puits',
      'Un homme pose la main sur le haut d’un muret.',
      async (p) => {
        const a = await lui(p);
        gabarit(p, 'muret', boite(1.6, 1, 0.14, '#a89a84'), { pos: [0, 0, 0.42] });
        a.saisir('r', bord({ point: V(-0.26, 1, 0.38), dehors: [0, 0, 1], epaisseur: 0.12 }));
      },
    ),
    essai(
      'mur',
      'Une main à plat contre un mur',
      'mur paroi vitre à plat pousser toucher rocher porte s’appuyer arbre tronc tâtonner champ force',
      'Une femme s’appuie d’une main contre un mur.',
      async (p) => {
        const a = await elle(p, { rot: 0.2 });
        gabarit(p, 'mur', boite(2.4, 2.2, 0.08, '#b9ab93'), { pos: [0, 0, 0.6] });
        a.saisir('r', plat({ point: V(-0.22, 1.38, 0.56), normale: [0, 0, -1], doigts: [0, 1, 0] }));
      },
      DEDANS,
    ),
    essai(
      'frapper',
      'Frapper à une porte',
      'frapper porte cogner toquer poing table tambouriner taper',
      'Un homme frappe à une porte, le poing fermé.',
      async (p) => {
        p.poser('porte', { pos: [0, 0, 0.6], rot: Math.PI });
        const a = await lui(p, { pos: [0.05, 0, 0] });
        const coup = V(-0.12, 1.42, 0.55);
        p.action((t) => (coup.z = 0.55 - 0.07 * Math.max(0, Math.sin(t * 7))));
        a.saisir('r', cogner({ point: coup, normale: [0, 0, -1], coude: [-0.6, -1, 0] }));
      },
      DEDANS,
    ),
    essai(
      'ramasser',
      'Prendre une chose posée au sol',
      'ramasser sol terre prendre cueillir pierre herbe creuser fouiller à genoux tombé',
      'Une femme à genoux se penche et prend une pierre posée par terre.',
      async (p) => {
        const a = await elle(p, { geste: 'pencheSurSesTalons' });
        const s = gabarit(p, 'pierre', (k) => k.rond(0.045, 0.035, 0.045, [0, 0.035, 0], '#77706a', { largeur: 0.02, longueur: 0.05, charge: 0.4 }), { pos: [-0.12, 0, 0.56] });
        a.saisir('r', boule({ objet: s, p: [0, 0.035, 0], rayon: 0.036, paume: [0, -1, 0] }));
        a.regarder([-0.12, 0.05, 0.56], { tete: 0.8 });
      },
      { vers: [-0.05, 0.55, 0.2], de: [-1.5, 1.2, 2.1] },
    ),
    essai(
      'braquer',
      'Pointer un petit objet',
      'braquer pointer clef clé stylet baguette télécommande pistolet lampe torche doigt appareil montrer viser',
      'Une femme pointe une clef devant elle.',
      async (p) => {
        const a = await elle(p);
        // L'objet prolonge la main : on le pointe dans l'axe de l'avant-bras.
        const c = gabarit(p, 'clef', tige([0, 0, 0], [0, 0, 0.12], 0.007, '#b08a3e'), { pos: [-0.2, 1.24, 0.4], rot: [-0.1, 0.15, 0] });
        a.saisir('r', braquer({ objet: c, p: [0, 0, 0.02], rayon: 0.007 }));
        a.regarder([-0.1, 1.2, 0.9], { tete: 0.7 });
      },
    ),
    essai(
      'arc',
      'Bander un arc',
      'arc flèche tirer bander viser corde chasse chasseur archer',
      'Un homme de profil bande un arc : un bras tendu, la main de la corde à la joue.',
      async (p) => {
        // Le tireur tourne le flanc gauche vers la cible : le bras de l'arc part sur le côté.
        const a = await lui(p, { rot: -Math.PI / 2 + 0.35 });
        const arc = gabarit(
          p,
          'arc',
          (k) =>
            k.tige(
              [
                [0, -0.7, -0.2],
                [0, -0.35, -0.03],
                [0, 0, 0],
                [0, 0.35, -0.03],
                [0, 0.7, -0.2],
              ],
              0.014,
              '#7a4a26',
              { largeur: 0.014, longueur: 0.12, charge: 0.3 },
            ),
          { pos: [0.02, 1.5, 0.78] },
        );
        a.saisir('l', barre({ objet: arc, rayon: 0.015, pouce: 1 }));
        // La main de la corde vient au coin de la bouche ; le coude reste haut, dans l'alignement de la flèche.
        a.saisir('r', pincer({ sur: 'menton', axes: 'Head', ecart: [-0.05, 0.02, 0.03], axe: [0, 1, 0], coude: [-1, 0.1, -0.3] }));
        a.regarder([0.02, 1.5, 6], { tete: 0.9 });
      },
      { de: [-2.3, 1.5, 0.9], vers: [0, 1.25, 0.3], focale: 36 },
    ),
  ],
};
