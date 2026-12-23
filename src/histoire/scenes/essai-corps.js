/**
 * Planche d'essai, hors récit : une main sur soi, sur un meuble, sur quelqu'un. Chaque plan montre un geste, à recopier (skill tenir-et-toucher).
 * À deux, celui que l'on touche entre en scène le premier : les corps se mettent en place dans l'ordre d'arrivée.
 */
import * as THREE from 'three';
import { barre, bord, effleurer, entre, membre, plat, prendre, revers, serrerMain, tendre, toucher } from '../../personnages/prises.js';
import { boite, elle, enfant, essai, gabarit, lui, tige } from '../gabarits.js';

const V = (...a) => new THREE.Vector3(...a);
const DESSUS = 0.7655;
/** Deux personnes face à face, vues de côté : elle à gauche de l'image, tournée vers lui. */
const FACE = { de: [0.9, 1.5, 2.7], vers: [0, 1.15, 0], focale: 40 };
const VERS_LUI = Math.PI / 2;
const VERS_ELLE = -Math.PI / 2;

export default {
  titre: 'Se toucher, toucher les autres',
  horsRecit: true,
  plans: [
    // ——— Sur soi ———
    essai(
      'visage',
      'Le visage dans les mains',
      'visage pleurer larmes honte désespoir se cacher yeux mains sangloter',
      'Une femme se cache le visage dans les mains.',
      async (p) => {
        const a = await elle(p, { geste: 'pensif' });
        a.saisir('lr', toucher({ sur: 'joueG', axes: 'Head', ecart: [-0.022, 0.028, 0.03], doigts: [-0.1, 1, -0.1], paume: [-0.35, 0, -1], coude: [0.35, -1, 0.35] }));
      },
    ),
    essai('oreilles', 'Se boucher les oreilles', 'oreilles bruit boucher vacarme cri assourdi entendre', 'Un homme se bouche les oreilles des deux mains.', async (p) => {
      const a = await lui(p, { expression: 'douleur' });
      a.saisir('lr', toucher({ sur: 'oreilleG' }));
    }),
    essai(
      'coeur',
      'La main sur le cœur',
      'cœur poitrine jurer serment émotion émue soulagement essoufflé sincère sternum',
      'Une femme pose la main droite sur son cœur.',
      async (p) => {
        const a = await elle(p);
        a.saisir('r', toucher({ sur: 'sternum', ecart: [0.045, -0.01, 0.012] }));
      },
    ),
    essai('sueur', 'S’essuyer le front', 'sueur front s’essuyer chaleur fatigue essuyer bouche revers dos fièvre', 'Un homme s’essuie le front du dos de la main.', async (p) => {
      const a = await lui(p, { expression: 'fatigue' });
      a.saisir('r', revers({ sur: 'front', coude: [-1, 0, 0.3] }));
    }),
    essai('nuque', 'La main derrière la nuque', 'nuque gêne embarrassé cou gratter douleur massage crâne cheveux', 'Un homme embarrassé se tient la nuque.', async (p) => {
      const a = await lui(p);
      a.saisir('r', toucher({ sur: 'nuque', coude: [-1, 0.3, 0.3] }));
    }),
    essai(
      'stupeur',
      'La main devant la bouche',
      'bouche stupeur surprise choc horreur étouffer cri effroi bâillonner tousser',
      'Une femme stupéfaite, la main devant la bouche.',
      async (p) => {
        const a = await elle(p, { expression: 'surprise' });
        a.saisir('r', toucher({ sur: 'bouche', axes: 'Head', ecart: [-0.01, -0.01, 0.012], doigts: [0.85, 0.5, -0.1], coude: [-0.6, -1, 0.3] }));
      },
    ),
    essai('silence', 'Un doigt sur les lèvres', 'silence chut lèvres doigt index secret se taire', 'Un homme demande le silence, l’index levé contre ses lèvres.', async (p) => {
      const a = await lui(p);
      a.saisir('r', effleurer({ sur: 'bouche', axes: 'Head', ecart: [0, 0.012, 0.012], doigts: [0.25, 1, 0], paume: [0.5, 0, -1], coude: [-0.5, -1, 0.2] }));
    }),
    essai('tete', 'Se prendre la tête', 'tête tempes migraine désespoir cheveux accablé douleur crâne folie s’arracher', 'Une femme se tient la tête à deux mains.', async (p) => {
      const a = await elle(p, { expression: 'douleur' });
      a.saisir('lr', toucher({ sur: 'tempeG', axes: 'Head', doigts: [-0.25, 0.8, -0.5], coude: [0.8, -0.4, 0.5] }));
    }),
    essai('croises', 'Les bras croisés', 'bras croisés croiser attendre méfiant fermé refuser froid contrarié', 'Un homme, les bras croisés.', (p) =>
      lui(p, { geste: 'brasCroises' }),
    ),
    essai('dos', 'Les mains dans le dos', 'dos derrière mains attendre se promener surveiller autorité cacher', 'Une femme vue de dos, une main tenant l’autre poignet.', (p) =>
      elle(p, { geste: 'mainsDos', rot: 2.6 }),
    ),
    essai('hanches', 'Les poings sur les hanches', 'hanches poings autorité défi impatience taille', 'Une femme, les mains sur les hanches.', (p) =>
      elle(p, { geste: 'mainsHanches' }),
    ),
    essai('menton', 'La main au menton', 'menton réfléchir penser songer songeur barbe pensif observer', 'Un homme songeur, le menton dans la main.', (p) =>
      lui(p, { geste: 'pensif' }),
    ),
    essai(
      'poignet',
      'Se frotter le poignet',
      'poignet bracelet menotte frotter lien avant-bras blessure montre heure regarder',
      'Une femme se frotte le poignet gauche.',
      async (p) => {
        const a = await elle(p, { expression: 'douleur' });
        a.saisir('l', tendre({ sur: 'sternum', ecart: [-0.02, -0.15, 0.27], doigts: [-0.75, 0.25, 0.6], paume: [-0.2, -1, 0], coude: [0.8, -1, -0.2] }));
        a.saisir('r', membre({ de: 'lowerarm_l', vers: 'hand_l', part: 0.9, coude: [-0.8, -1, -0.2] }));
        a.regarder([0, 1.05, 0.35], { tete: 0.7 });
      },
    ),
    essai(
      'prier',
      'Les mains jointes',
      'prier prière jointes supplier remercier recueillement pitié paumes namasté',
      'Une femme, les mains jointes devant la poitrine.',
      async (p) => {
        const a = await elle(p, { expression: 'sommeil' });
        a.saisir('lr', entre({ sur: 'sternum', ecart: [0, -0.02, 0.14], largeur: 0, doigts: [0, 1, 0.15], coude: [0.8, -1, 0] }));
      },
    ),
    essai('applaudir', 'Applaudir', 'applaudir applaudissements bravo battre mains taper joie frotter', 'Un homme applaudit en souriant.', async (p) => {
      const a = await lui(p, { expression: 'sourire' });
      const mains = entre({ sur: 'sternum', ecart: [0, 0.02, 0.24], largeur: 0, doigts: [0, 0.8, 0.6], coude: [0.8, -1, 0] });
      // La prise est lue à chaque image : il suffit d'écarter les mains.
      p.action((t) => (mains.entre.largeur = 0.16 * Math.abs(Math.sin(t * 8))));
      a.saisir('lr', mains);
    }),
    essai(
      'montrer',
      'Montrer au loin',
      'montrer désigner pointer index loin direction doigt accuser indiquer tendu',
      'Une femme montre quelque chose au loin, le bras tendu.',
      async (p) => {
        const a = await elle(p);
        a.saisir('r', tendre({ sur: 'epauleD', ecart: [-0.1, 0.05, 0.52], main: 'pointe', doigts: [-0.15, 0.08, 1], paume: [0.7, -0.7, 0] }));
        a.regarder([-0.8, 1.5, 4], { tete: 0.8 });
      },
      { de: [-2.4, 1.6, 1.3], vers: [-0.1, 1.2, 0.2] },
    ),
    essai(
      'saluer',
      'Faire signe de la main',
      'saluer signe au revoir bonjour main levée appeler arrêter stop agiter',
      'Un homme fait signe, la main levée et ouverte.',
      async (p) => {
        const a = await lui(p, { expression: 'sourire' });
        const ecart = [-0.16, 0.22, 0.12];
        p.action((t) => (ecart[0] = -0.16 + 0.05 * Math.sin(t * 7)));
        a.saisir('r', tendre({ sur: 'epauleD', ecart, main: 'ouverte', doigts: [-0.05, 1, 0.1], paume: [0, 0, 1], coude: [-0.7, -1, 0.1] }));
      },
    ),
    // ——— Sur un meuble ———
    essai(
      'accoude',
      'Accoudé, la joue dans la main',
      'accoudé coude table joue ennui rêver attablé penché songer appuyée',
      'Une femme accoudée à une table, la joue appuyée sur la main droite.',
      async (p) => {
        p.poser('chaise', { pos: [0, 0, 0] });
        p.poser('table', { pos: [-0.05, 0, 0.7], rot: Math.PI / 2, tasse: false });
        const a = await elle(p, { geste: 'accoude', pos: [0, 0, 0.03], assise: 0.545, expression: 'reverie' });
        a.saisir('r', toucher({ sur: 'joueD', axes: 'Head', doigts: [0.1, 1, -0.35], coude: [-0.35, -1, 0.75] }));
        a.saisir('l', plat({ point: V(-0.02, DESSUS + 0.005, 0.5), doigts: [-1, 0, 0.12], coude: [1, -0.4, 0.2] }));
        a.regarder([0.6, 1, 3], { tete: 0.4 });
      },
      { de: [-1.0, 1.35, 1.85], vers: [0, 1, 0.3] },
    ),
    essai(
      'dossier',
      'La main sur le dossier d’une chaise',
      'chaise dossier meuble appuyer s’appuyer fauteuil rebord',
      'Un homme debout s’appuie sur le dossier d’une chaise.',
      async (p) => {
        const a = await lui(p);
        const c = p.poser('chaise', { pos: [-0.24, 0, 0.62] });
        a.saisir('r', prendre(c, 'dossier'));
        a.regarder([-0.4, 1.4, 4]);
      },
      { de: [-1.7, 1.5, 2.2], vers: [-0.05, 1, 0.2] },
    ),
    // ——— À deux ———
    essai(
      'poigneeDeMain',
      'Une poignée de main',
      'poignée serrer main accord rencontre saluer présenter marché pacte',
      'Un homme et une femme se serrent la main.',
      async (p) => {
        const b = await lui(p, { pos: [0.38, 0, 0], rot: VERS_ELLE });
        const a = await elle(p, { pos: [-0.38, 0, -0.02], rot: VERS_LUI + 0.26 });
        b.saisir('r', tendre({ sur: 'epauleD', ecart: [0.12, -0.34, 0.34], main: 'prise', doigts: [0.15, 0, 1], paume: [1, -0.1, 0] }));
        a.saisir('r', serrerMain({ qui: b }));
        a.regarder(b, { tete: 0.6 });
        b.regarder(a, { tete: 0.6 });
      },
      FACE,
    ),
    essai(
      'mainDansLaMain',
      'Main dans la main',
      'main dans couple tenir marcher côte promenade amoureux',
      'Un homme et une femme côte à côte se tiennent par la main.',
      async (p) => {
        const b = await lui(p, { pos: [0.26, 0, 0] });
        const a = await elle(p, { pos: [-0.26, 0, 0.03] });
        b.saisir('r', tendre({ sur: 'epauleD', ecart: [-0.06, -0.52, 0.06], main: 'prise', doigts: [0, -1, 0.15], paume: [0.2, 0, -1] }));
        a.saisir('l', serrerMain({ qui: b, face: false }));
      },
      { de: [-0.7, 1.4, 3], vers: [0, 1.05, 0], focale: 38 },
    ),
    essai(
      'enfant',
      'Tenir un enfant par la main',
      'enfant tenir main parent père mère fils fille petit promener',
      'Un homme tient un enfant par la main.',
      async (p) => {
        const b = await enfant(p, { pos: [-0.3, 0, 0.05] });
        const a = await lui(p, { pos: [0.16, 0, 0] });
        b.saisir('l', tendre({ sur: 'epauleG', ecart: [0.12, 0.02, 0.12], main: 'prise', doigts: [0.25, 1, 0.1], paume: [0, 0, -1] }));
        a.saisir('r', serrerMain({ qui: b, sa: 'l' }));
        b.regarder(a, { tete: 0.7 });
        a.regarder(b, { tete: 0.7 });
      },
      { de: [-0.6, 1.2, 3.1], vers: [-0.02, 0.9, 0], focale: 36 },
    ),
    essai(
      'etreinte',
      'Une étreinte',
      'étreinte embrasser serrer bras enlacer câlin retrouvailles adieu consoler contre',
      'Un homme et une femme s’étreignent.',
      async (p) => {
        const b = await lui(p, { pos: [0.16, 0, 0], rot: VERS_ELLE });
        const a = await elle(p, { pos: [-0.16, 0, 0], rot: VERS_LUI, expression: 'sommeil' });
        // Le plus grand passe par-dessus, sur les omoplates ; l'autre par-dessous, sur les côtes.
        b.saisir('l', toucher({ qui: a, sur: 'omoplateD', doigts: [1, 0.2, 0] }));
        b.saisir('r', toucher({ qui: a, sur: 'omoplateG', doigts: [-1, 0.1, 0] }));
        a.saisir('l', toucher({ qui: b, sur: 'cotesD', doigts: [0.6, 0.3, -1] }));
        a.saisir('r', toucher({ qui: b, sur: 'cotesG', doigts: [-0.6, 0.3, -1] }));
        a.regarder([0.3, 1.25, 0.3], { tete: 0.8 });
      },
      FACE,
    ),
    essai(
      'consoler',
      'Une main sur l’épaule',
      'consoler épaule réconforter apaiser poser main rassurer retenir arrêter',
      'Un homme pose la main sur l’épaule d’une femme qui baisse la tête.',
      async (p) => {
        const b = await elle(p, { pos: [-0.1, 0, 0.1], rot: -0.3, expression: 'tristesse' });
        const a = await lui(p, { pos: [0.36, 0, -0.1], rot: -0.5 });
        b.regarder([-0.3, 0.6, 1], { tete: 0.8 });
        a.saisir('r', toucher({ qui: b, sur: 'epauleG', doigts: [-0.6, -0.1, 0.8], coude: [-0.4, -1, 0] }));
        a.regarder(b, { tete: 0.7 });
      },
      { de: [-0.6, 1.5, 2.7], vers: [0.1, 1.2, 0], focale: 42 },
    ),
    essai(
      'joue',
      'Une caresse sur la joue',
      'joue caresser caresse tendresse amour visage essuyer larme gifle gifler toucher',
      'Une femme caresse la joue d’un homme.',
      async (p) => {
        const b = await lui(p, { pos: [0.24, 0, 0], rot: VERS_ELLE });
        const a = await elle(p, { pos: [-0.24, 0, 0], rot: VERS_LUI, expression: 'sourire' });
        b.regarder(a, { tete: 0.7 });
        a.regarder(b, { tete: 0.7 });
        const ecart = [0, 0, 0];
        p.action((t) => (ecart[1] = 0.012 * Math.sin(t * 1.4)));
        a.saisir('r', toucher({ qui: b, sur: 'joueG', axes: 'Head', ecart, doigts: [0.1, 0.8, -0.6] }));
      },
      FACE,
    ),
    essai(
      'entrainer',
      'Tirer quelqu’un par le poignet',
      'entraîner tirer poignet emmener fuir suivre retenir traîner attraper saisir prisonnier',
      'Une femme entraîne un homme en le tirant par le poignet.',
      async (p) => {
        const b = await lui(p, { geste: 'marche', debut: 0.3, pos: [0.4, 0, -0.04], rot: VERS_ELLE });
        const a = await elle(p, { geste: 'marche', pos: [-0.16, 0, 0.12], rot: VERS_ELLE + 1 });
        // Du même côté tous les deux, sans quoi son bras à elle passerait derrière son dos.
        b.saisir('l', tendre({ sur: 'epauleG', ecart: [0.02, -0.48, 0.25], doigts: [0, 0, 1] }));
        a.saisir('l', membre({ qui: b, de: 'lowerarm_l', vers: 'hand_l', part: 0.86 }));
        a.regarder([-3, 1.4, 1], { tete: 0.5 });
      },
      { de: [-1.3, 1.4, 2.7], vers: [0, 1.05, 0], focale: 38 },
    ),
    essai(
      'relever',
      'Aider quelqu’un à se relever',
      'relever aider tendre main debout sol tomber secourir hisser',
      'Un homme penché tend la main à une femme assise par terre, qui la saisit.',
      async (p) => {
        const b = await elle(p, { geste: 'assisSol', pos: [-0.36, 0, 0.04], rot: VERS_LUI });
        // La pose penchée avance déjà le bras gauche : c'est lui qui travaille.
        const a = await lui(p, { geste: 'reclamer', pos: [0.37, 0, 0], rot: VERS_ELLE });
        b.saisir('l', tendre({ sur: 'epauleG', ecart: [-0.04, 0.2, 0.32], main: 'prise', doigts: [-0.1, 0.8, 0.7], paume: [-1, 0, 0] }));
        a.saisir('l', serrerMain({ qui: b, sa: 'l' }));
        a.regarder(b, { tete: 0.6 });
        b.regarder([0.45, 1, 0], { tete: 0.6 });
      },
      { de: [-0.5, 1.4, -2.9], vers: [0, 0.85, 0], focale: 38 },
    ),
    essai(
      'frapperQuelquun',
      'Un coup de poing',
      'coup poing frapper bagarre battre gifler agresser cogner combat rixe',
      'Un homme frappe un autre au visage.',
      async (p) => {
        const b = await elle(p, { pos: [-0.36, 0, 0], rot: VERS_LUI, expression: 'douleur' });
        const a = await lui(p, { pos: [0.28, 0, 0.12], rot: VERS_ELLE - 0.25, expression: 'colere' });
        b.regarder([-0.6, 1.2, 1.4], { tete: 0.8 });
        const ecart = [0, 0, 0];
        p.action((t) => (ecart[2] = 0.09 * Math.max(0, Math.sin(t * 2.2))));
        a.saisir('r', toucher({ qui: b, sur: 'joueG', axes: 'Head', ecart, main: 'poing', epaisseur: 0.045, doigts: [-0.75, 0, -0.65], paume: [0, -1, 0] }));
        a.saisir('l', tendre({ sur: 'sternum', ecart: [0.1, 0.02, 0.2], main: 'poing', doigts: [-0.3, 0.7, 0.6] }));
      },
      FACE,
    ),
    essai(
      'donner',
      'Remettre un objet',
      'donner remettre tendre offrir paquet objet échanger prendre recevoir cadeau lettre',
      'Une femme tend un paquet à un homme, qui le prend.',
      async (p) => {
        const b = await lui(p, { pos: [0.38, 0, 0], rot: VERS_ELLE + 0.2 });
        const a = await elle(p, { pos: [-0.42, 0, 0], rot: VERS_LUI });
        // Le paquet commande : chacun le prend par son bord.
        const o = gabarit(p, 'paquet', boite(0.22, 0.05, 0.3, '#b58a52'), { pos: [0, 1.16, 0], rot: [0, VERS_LUI, 0] });
        a.saisir('lr', entre({ objet: o, p: [0, 0.025, -0.06], largeur: 0.22, doigts: [0, 0, 1] }));
        b.saisir('r', bord({ objet: o, p: [0, 0.025, 0.15], haut: [0, 0, 1], dehors: [0, -1, 0], epaisseur: 0.05 }));
        a.regarder(b, { tete: 0.5 });
        b.regarder([0, 1.12, 0], { tete: 0.6 });
      },
      FACE,
    ),
    essai(
      'sonBras',
      'S’accrocher au bras de quelqu’un',
      'accrocher bras peur agripper s’agripper retenir tenir soutenir blessé vieillard',
      'Une femme s’accroche des deux mains au bras d’un homme.',
      async (p) => {
        const b = await lui(p, { pos: [0.24, 0, 0] });
        const a = await elle(p, { pos: [-0.2, 0, -0.06], rot: 0.35, expression: 'peur' });
        // Le bras qu'elle tient est à sa gauche : la main droite passe devant elle, la gauche prend plus bas.
        a.saisir('r', membre({ qui: b, de: 'upperarm_r', vers: 'lowerarm_r', part: 0.75, coude: [-0.4, -1, 0.5] }));
        a.saisir('l', membre({ qui: b, de: 'lowerarm_r', vers: 'hand_r', part: 0.35 }));
        a.regarder([-0.6, 1.3, 4], { tete: 0.6 });
      },
      { de: [-0.7, 1.45, 2.7], vers: [0, 1.15, 0.05], focale: 40 },
    ),
    essai(
      'porterQuelquun',
      'Porter quelqu’un dans ses bras',
      'porter quelqu’un corps évanoui mort blessé enfant endormi soulever bras sauver mariée',
      'Un homme porte une femme évanouie dans ses bras.',
      async (p) => {
        // Elle est couchée en travers, la tête du côté de sa gauche à lui ; un bras passe sous le dos, l'autre sous les genoux.
        const b = await elle(p, { geste: 'porte', pos: [0.02, 1.16, 0.32], rot: -Math.PI / 2, expression: 'sommeil' });
        const a = await lui(p, { geste: 'porter' });
        a.saisir('l', toucher({ qui: b, sur: 'omoplateG' }));
        a.saisir('r', membre({ qui: b, de: 'thigh_l', vers: 'calf_l', part: 0.88, coude: [-0.8, -1, 0] }));
        a.regarder([0.5, 1.35, 0.35], { tete: 0.7 });
      },
      { de: [-0.8, 1.6, 3], vers: [0, 1.1, 0.1], focale: 36 },
    ),
    essai(
      'soutenir',
      'Soutenir un blessé',
      'soutenir soutien blessé aider marcher boiter malade ivre épuisé évanoui appuyer bras épaules taille porter traîner',
      'Une femme soutient un homme qui marche mal : il a un bras passé autour de ses épaules, elle le tient par le poignet et par la taille.',
      async (p) => {
        // Flanc contre flanc, elle un demi-pas derrière et tournée vers lui. Le bras passe derrière la nuque, la main retombe devant l'épaule d'en face.
        const b = await lui(p, { geste: 'marche', pos: [0.21, 0, 0], rot: 0.08, expression: 'douleur' });
        const a = await elle(p, { geste: 'marche', pos: [-0.2, 0, -0.06], rot: 0.245, expression: 'effort' });
        // Des pas courts, penchés ; et lui s'incline de tout son corps sur elle.
        b.melanger({ marche: 0.5, penche: 0.35, debout: 0.15 });
        a.melanger({ marche: 0.4, penche: 0.35, debout: 0.25 });
        b.objet.rotation.z = 0.12;
        b.saisir('r', tendre({ qui: a, sur: 'epauleD', ecart: [0, -0.1, 0.19], coude: [-0.6, 0.4, -1] }));
        a.saisir('r', membre({ qui: b, de: 'lowerarm_r', vers: 'hand_r', part: 0.9, coude: [-1, -0.8, 0] }));
        a.saisir('l', toucher({ qui: b, sur: 'flancG', coude: [0.3, -0.6, -1] }));
        b.regarder([0.2, 0.3, 1.9], { tete: 0.5 });
      },
      { de: [0.9, 1.45, 2.9], vers: [0, 1.05, 0], focale: 40 },
    ),
    essai(
      'guider',
      'Une main dans le dos',
      'guider dos pousser accompagner conduire diriger marcher escorter épaule',
      'Une femme guide un homme, la main dans son dos.',
      async (p) => {
        const b = await lui(p, { geste: 'marche', pos: [0.24, 0, 0.1] });
        const a = await elle(p, { geste: 'marche', debut: 0.5, pos: [-0.26, 0, -0.12] });
        a.saisir('l', toucher({ qui: b, sur: 'omoplateD', coude: [0.2, -1, -0.3] }));
        a.regarder(b, { tete: 0.5 });
      },
      { de: [0.9, 1.6, -2.7], vers: [0, 1.15, 0], focale: 38 },
    ),
    essai(
      'berger',
      'S’appuyer des deux mains',
      'bâton deux mains s’appuyer berger attendre repos pelle épée plantée canne',
      'Un homme s’appuie des deux mains, l’une sur l’autre, sur un long bâton.',
      async (p) => {
        const a = await lui(p);
        const b = gabarit(p, 'baton', tige([0, 0, 0], [0, 1.6, 0], 0.017, '#7a5533'), { pos: [0.02, 0, 0.34] });
        a.saisir('r', barre({ objet: b, p: [0, 1.36, 0], rayon: 0.017, coude: [-0.6, -1, 0.1] }));
        a.saisir('l', barre({ objet: b, p: [0, 1.23, 0], rayon: 0.017, coude: [0.6, -1, 0.1] }));
      },
      { de: [-1.3, 1.5, 2.7], vers: [0, 1.05, 0.1] },
    ),
  ],
};
