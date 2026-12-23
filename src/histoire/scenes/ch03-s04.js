/** Chapitre 3, p. 13. Tous se lèvent, hagards, la bouche ouverte, dans un silence presque complet. */
import * as THREE from 'three';
import { membre, tendre, toucher } from '../../personnages/prises.js';
import { attacher, COLLINES, FLEUVE, GENS, palper, plaine, present, semerGens } from '../plaine.js';
import { rochers } from './ch03-s02.js';

const LEVES = { debout: 5, assisSol: 1.4, aGenoux: 0.8, allonge: 0.8 };
const BEANTE = { 'bouche.ouverte': 0.34, 'oeilG.grand': 0.9, 'oeilD.grand': 0.9, 'sourcilG.interne': 0.7, 'sourcilD.interne': 0.7 };

/** Un groupe : [qui, geste, pos, rot, expression, point regardé, côté où s'écarte son cylindre]. */
export async function groupe(p, gens) {
  const la = [];
  for (const [qui, geste, pos, rot, expression, vers, cote] of gens) {
    const a = await present(p, qui, { cylindre: cote ? { fin: false, vers: cote } : true, geste, pos, rot, expression: typeof expression === 'string' ? expression : 'neutre' });
    if (typeof expression !== 'string') a.exprimer(expression);
    if (vers) a.regarder(vers, { tete: 0.7 });
    la.push(a);
  }
  return la;
}

export default {
  titre: 'Le silence',
  rangs: [['debout', 'autres'], ['hagards', 'tremblent'], ['silence'], ['bruits', 'bouches'], ['toucher', 'pas'], ['palpent']],
  plans: [
    {
      id: 'debout',
      nom: 'Debout',
      format: 0.75,
      page: 13,
      alt: 'Vu d’en bas, Burton vient de se dresser, chancelant, les bras écartés pour tenir l’équilibre ; le cylindre pend à son poignet.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2]], vers: [0, 0.9, 0], rayon: 1.8 });
        const a = await p.acteur('triestin', { geste: 'debout', rot: Math.PI - 0.25, expression: 'effort' });
        const [g, d] = [new THREE.Vector3(), new THREE.Vector3()];
        p.action((t) => {
          const u = 0.05 * Math.sin(t * 1.6);
          a.objet.rotation.z = 0.04 * Math.sin(t * 1.1);
          g.set(-0.5, 0.98 + u, -0.22);
          d.set(0.52, 1.02 - u, -0.1);
        });
        a.saisir('l', tendre({ point: g, doigts: [0.9, -0.45, 0.2], paume: [0, -1, 0.1], coude: [0.4, -0.5, -0.8] }));
        a.saisir('r', tendre({ point: d, doigts: [-0.9, -0.45, 0.2], paume: [0, -1, 0.1], coude: [-0.4, -0.5, -0.8] }));
        attacher(p, a);
        a.regarder([0.4, 0.8, -3], { tete: 0.6 });
        p.cadrer({ de: [0.5, 0.45, -3.6], vers: [-0.14, 0.98, 0], focale: 42, derive: [0.15, 0.05, 0] });
        await semerGens(p, { zone: [-22, 22, 4, 42], pas: 2.6, poses: { allonge: 3, assisSol: 3, surUnCoude: 1 }, cylindres: true });
      },
    },
    {
      id: 'autres',
      nom: 'Stupeur',
      format: 1.45,
      page: 13,
      alt: 'D’autres se lèvent autour de lui, le visage vide ou figé de stupeur.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], vers: [0, 0.9, 0], rayon: 2.6 });
        await groupe(p, [
          [GENS.blonde, 'debout', [-1.15, 0, 0.2], Math.PI + 0.15, 'surprise', [-0.7, 1.5, -5]],
          [GENS.grand, 'debout', [0.1, 0, 0.7], Math.PI, 'neutre', [0.2, 1.6, -5]],
          [GENS.menue, 'aGenoux', [1.05, 0, -0.1], Math.PI - 0.3, 'peur', [1.2, 1.3, -5], [-0.2, 0, 1]],
        ]);
        p.cadrer({ de: [0.15, 1.35, -4.4], vers: [0, 1, 0], focale: 36, derive: [0.25, 0.04, 0] });
        await semerGens(p, { zone: [-22, 22, 3.5, 42], pas: 2.7, poses: LEVES, cylindres: true });
      },
    },
    {
      id: 'hagards',
      nom: 'Les yeux roulent',
      format: 1.2,
      page: 13,
      alt: 'Deux visages de près : les yeux hagards roulent, les poitrines se soulèvent par à-coups.',
      async tourner(p) {
        plaine(p, { vues: [[-1.4, 2]], vers: [0, 1.5, 0], rayon: 0.9, soleil: [4, 3.4, -3] });
        const deux = await groupe(p, [
          [GENS.brun, 'debout', [0, 0, 0.3], Math.PI / 2 + 0.25, 'peur'],
          [GENS.noire, 'debout', [-0.35, 0, -0.35], Math.PI / 2 - 0.15, 'cri'],
        ]);
        p.action((t) =>
          deux.forEach((a, i) => {
            const u = t * 1.7 + i * 2;
            a.regarder([3, 1.6 + 0.9 * Math.sin(u * 1.3), 0.4 - i + 2.4 * Math.sin(u)], { tete: 0.22 });
            a.objet.position.y = 0.012 * Math.max(0, Math.sin(t * 6 + i));
          }),
        );
        p.cadrer({ de: [2.1, 1.6, 0], vers: [0, 1.5, 0], focale: 58, derive: [0, 0.02, 0.08] });
        await semerGens(p, { zone: [-34, -3.5, -14, 14], pas: 2.8, poses: LEVES, cylindres: true });
      },
    },
    {
      id: 'tremblent',
      nom: 'Un vent glacé',
      format: 0.85,
      page: 13,
      alt: 'En plein soleil, une femme et une enfant grelottent, les bras serrés contre elles.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], vers: [0, 0.8, 0], rayon: 1.6 });
        const deux = await groupe(p, [
          [GENS.menue, 'brasCroises', [0.5, 0, 0.35], Math.PI + 0.1, 'peur', [0.5, 0.9, -4]],
          [GENS.enfant, 'genouxContreSoi', [-0.3, 0, -0.35], Math.PI, 'peur', [-0.2, 0.7, -4], [-1, 0, 0.1]],
        ]);
        p.action((t) => deux.forEach((a, i) => (a.objet.position.x = (i ? -0.3 : 0.5) + 0.006 * Math.sin(t * 34 + i))));
        p.cadrer({ de: [0.2, 1.1, -3.4], vers: [0.02, 0.86, 0], focale: 40, derive: [0.12, 0.04, 0] });
        await semerGens(p, { zone: [-20, 20, 3.5, 40], pas: 2.8, poses: LEVES, cylindres: true });
      },
    },
    {
      id: 'silence',
      nom: 'Sans un bruit',
      format: 1.9,
      cadence: 60,
      page: 13,
      alt: 'D’en haut : jusqu’au fleuve, une foule debout, immobile et muette, que Burton contemple de dos.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.8]], eau: 30, vers: [0, 0.8, 0], rayon: 3.4, soleil: [-4, 6, 1.5] });
        rochers(p, { eau: 30, pas: 30, decale: 12 });
        const a = await p.acteur('triestin', { geste: 'debout', rot: Math.PI + 0.1 });
        attacher(p, a, { fin: false });
        a.regarder([-3, 1.2, -10], { tete: 0.6 });
        p.cadrer({ de: [1.5, 3.3, 5.2], vers: [0.3, 0.9, -5], focale: 29, derive: [0.5, 0.1, 0], periode: 22 });
        await semerGens(p, { zone: [-28, 28, -26, 0], pas: 2.5, poses: { ...LEVES, debout: 8 }, cylindres: true, vides: [[0, 0, 1.6]] });
      },
    },
    {
      id: 'bruits',
      nom: 'Une claque, un sifflement',
      format: 1.15,
      page: 13,
      alt: 'Au premier plan, une femme laisse filer un sifflement entre ses lèvres ; derrière elle, un homme se claque la cuisse.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2]], vers: [0, 1.1, 0], rayon: 1.8 });
        const [femme, homme] = await groupe(p, [
          [GENS.blonde, 'debout', [0.42, 0, -0.7], Math.PI + 0.5, 'reverie', [-1.5, 1.45, -4]],
          [GENS.brun, 'debout', [-0.55, 0, 0.5], Math.PI - 0.2, 'peur', [-0.7, 0.9, -1]],
        ]);
        femme.exprimer({ 'bouche.avancee': 0.9, 'bouche.parle': 0.3, 'oeilG.grand': 0.6, 'oeilD.grand': 0.6, 'sourcilG.interne': 0.9, 'sourcilD.interne': 0.9 });
        const ecart = [0, 0, 0];
        p.action((t) => {
          const u = (t * 0.7) % 1;
          const leve = Math.max(0, u < 0.75 ? Math.sin((u / 0.75) * Math.PI * 0.5) : 1 - (u - 0.75) / 0.12);
          [ecart[0], ecart[1], ecart[2]] = [-0.02 - 0.16 * leve, 0.2 * leve, 0.05 * leve];
        });
        homme.saisir('r', toucher({ sur: 'cuisseD', axes: 'root', ecart, doigts: [0.25, -0.9, 0.45], jeu: [40, 40, 40], coude: [-0.8, 0, -0.7], main: 'ouverte' }));
        p.cadrer({ de: [0.2, 1.4, -3.1], vers: [0.02, 1.16, 0], focale: 40, derive: [0.1, 0.03, 0] });
        await semerGens(p, { zone: [-20, 20, 3.8, 40], pas: 2.8, poses: LEVES, cylindres: true });
      },
    },
    {
      id: 'bouches',
      nom: 'Les bouches ouvertes',
      format: 1.45,
      page: 13,
      alt: 'Une rangée de visages, bouches béantes, d’où ne sort aucun mot.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], vers: [0, 1.5, 0], rayon: 1.4 });
        const tous = await groupe(p, [
          [GENS.coreen, 'debout', [-0.82, 0, 0.3], Math.PI + 0.25, BEANTE, [-0.2, 1.55, -5]],
          [GENS.noire, 'debout', [-0.28, 0, -0.1], Math.PI + 0.1, BEANTE, [0, 1.5, -5]],
          [GENS.brun, 'debout', [0.3, 0, 0.25], Math.PI - 0.1, BEANTE, [0.4, 1.5, -5]],
          [GENS.menue, 'debout', [0.8, 0, -0.15], Math.PI - 0.3, BEANTE, [0.4, 1.5, -5]],
        ]);
        p.action((t) => tous.forEach((a, i) => a.exprimer({ ...BEANTE, 'bouche.ouverte': 0.46 + 0.1 * Math.sin(t * 1.4 + i * 1.7) })));
        p.cadrer({ de: [0.1, 1.55, -3.2], vers: [0, 1.46, 0], focale: 44, derive: [0.2, 0.03, 0] });
        await semerGens(p, { zone: [-20, 20, 3.5, 40], pas: 2.8, poses: LEVES, cylindres: true });
      },
    },
    {
      id: 'toucher',
      nom: 'Se toucher',
      format: 1.1,
      page: 13,
      alt: 'Un homme avance une main hésitante jusqu’à l’épaule d’une femme qui le dévisage.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2]], vers: [0, 1.1, 0], rayon: 1.6, soleil: [-3, 4.6, 4] });
        const [lui, elle] = await groupe(p, [
          [GENS.coreen, 'debout', [-0.21, 0, 0], Math.PI / 2, 'surprise', [0.4, 1.5, 0]],
          [GENS.noire, 'debout', [0.21, 0, 0], -Math.PI / 2, 'peur', [-0.4, 1.55, 0]],
        ]);
        // Il touche, il retire la main, il y revient.
        const ecart = [0, 0, 0];
        p.action((t) => (ecart[2] = 0.09 * Math.max(0, Math.sin(t * 1.1))));
        lui.saisir('r', toucher({ qui: elle, sur: 'epauleG', ecart }));
        p.cadrer({ de: [-0.25, 1.4, 3], vers: [0, 1.15, 0], focale: 40, derive: [0.2, 0.03, 0] });
        await semerGens(p, { zone: [-20, 20, -40, -3.5], pas: 2.8, poses: LEVES, cylindres: true });
      },
    },
    {
      id: 'pas',
      nom: 'Quelques pas',
      format: 1.9,
      cadence: 60,
      page: 13,
      alt: 'Dans la plaine, au bord de l’eau verte, des gens font quelques pas puis reviennent, le regard perdu vers les montagnes, les rochers ou leur cylindre.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.8]], eau: 26, vers: [0, 0.8, -1.5], rayon: 5, soleil: [-4, 6, 1.5] });
        rochers(p, { eau: 26, pas: 31, decale: -9 });
        const marcheurs = await groupe(p, [
          [GENS.brun, 'marche', [-2.4, 0, -0.6], 0, 'reverie'],
          [GENS.blonde, 'marche', [0.2, 0, -2.6], 0, 'peur'],
          [GENS.grand, 'marche', [2.6, 0, -1], 0, 'surprise'],
        ]);
        // Trois pas d'un côté, trois pas de l'autre : le corps suit une petite boucle.
        p.action((t) =>
          marcheurs.forEach((a, i) => {
            const [cx, cz] = [
              [-2.3, -0.8],
              [0.3, -2.8],
              [2.6, -1.2],
            ][i];
            const u = t * 0.95 * (i === 1 ? -1 : 1) + i * 2.1;
            a.objet.position.set(cx + 1.05 * Math.sin(u), 0, cz + 1.05 * Math.cos(u));
            a.objet.rotation.y = u + (i === 1 ? -Math.PI / 2 : Math.PI / 2);
          }),
        );
        p.cadrer({ de: [0.4, 2.5, 5.6], vers: [0.1, 1, -5], focale: 30, derive: [0.5, 0.08, 0], periode: 22 });
        await semerGens(p, {
          zone: [-26, 26, -23, 1],
          pas: 2.8,
          poses: { ...LEVES, debout: 7 },
          cylindres: true,
          vides: [
            [-2.3, -0.8, 2.2],
            [0.3, -2.8, 2.2],
            [2.6, -1.2, 2.2],
          ],
        });
      },
    },
    {
      id: 'palpent',
      nom: 'Leurs crânes, leurs visages',
      format: 1.7,
      page: 13,
      alt: 'Côte à côte sans se voir, trois personnes tâtent leur joue, leur crâne nu, leur bras.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2]], vers: [0, 1.2, 0], rayon: 1.6 });
        const [un, deux, trois] = await groupe(p, [
          [GENS.blonde, 'debout', [-0.72, 0, 0.1], Math.PI + 0.2, 'surprise', [-0.9, 1.2, -4]],
          [GENS.grand, 'debout', [0, 0, 0.4], Math.PI, 'peur', [0.3, 1.9, -4]],
          [GENS.menue, 'debout', [0.72, 0, -0.05], Math.PI - 0.2, 'reverie', [0.55, 1, -0.6]],
        ]);
        palper(un, { l: null, r: 'joue' });
        palper(deux, { l: null, r: 'crane' });
        // L'avant-bras qu'elle tâte est plié devant elle.
        trois.saisir('l', tendre({ sur: 'sternum', ecart: [-0.01, -0.17, 0.25], doigts: [-0.8, 0.2, 0.5], paume: [0, 0.95, 0.2], coude: [0.8, -1, -0.2] }));
        trois.saisir('r', membre({ de: 'lowerarm_l', vers: 'hand_l', part: 0.5 }));
        p.cadrer({ de: [0.1, 1.45, -3.4], vers: [0, 1.22, 0], focale: 37, derive: [0.2, 0.03, 0] });
        await semerGens(p, { zone: [-20, 20, 3.8, 40], pas: 2.8, poses: LEVES, cylindres: true });
      },
    },
  ],
};
