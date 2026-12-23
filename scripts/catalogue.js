#!/usr/bin/env node
/**
 * Écrit les deux index faits pour être lus ou fouillés par un LLM :
 *   docs/assets.md   la bibliothèque, une fiche courte par asset
 *   docs/jeu.md      ce que savent faire et porter les acteurs
 *
 *   npm run catalogue                 réécrit les index
 *   npm run catalogue -- --verifier   échoue si une fiche est incomplète ou si un index n'est plus à jour
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import essaiCorps from '../src/histoire/scenes/essai-corps.js';
import essaiObjets from '../src/histoire/scenes/essai-objets.js';
import { REPERES } from '../src/personnages/contacts.js';
import { FAMILLES_GESTES } from '../src/personnages/gestes.js';
import { BARBES, COUPES, PIECES } from '../src/personnages/listes.js';
import { POSES } from '../src/personnages/poses.js';
import { EXPRESSIONS } from '../src/personnages/visage.js';
import { lireFiches, RACINE, verifierFiche } from './fiches.js';

const fiches = await lireFiches();
const maux = fiches.flatMap(verifierFiche);
const doubles = fiches.filter((f, i) => fiches.findIndex((g) => g.id === f.id) !== i).map((f) => `${f.dossier} : l’identifiant ${f.id} existe déjà dans une autre catégorie`);
maux.push(...doubles);

const valeur = (v) => (v === null ? 'aucun' : JSON.stringify(v).replace(/"/g, "'"));
const lignes = [
  '# Bibliothèque d’assets',
  '',
  'Fichier écrit par `npm run catalogue`, à ne pas modifier à la main. Recherche : `npm run asset -- <mots>`.',
  '',
  "Dans une scène : `p.poser('<id>', { pos: [x, y, z], rot, ech, ...paramètres })`. Mètres, Y vers le haut, avant de l’objet vers +Z, origine au sol.",
];
let rayon = null;
for (const f of fiches) {
  if (f.categorie !== rayon) lignes.push('', `## ${(rayon = f.categorie)}`);
  const { l, h, p } = f.dimensions;
  lignes.push(
    '',
    `### ${f.id} : ${f.nom}`,
    '',
    f.description,
    '',
    `- Mots-clés : ${f.motsCles.join(', ')}`,
    `- Keywords: ${f.keywords.join(', ')}`,
    `- Taille : ${l} × ${h} × ${p} m (largeur, hauteur, profondeur)`,
  );
  if (f.ancres)
    lignes.push(
      `- Ancres : ${Object.entries(f.ancres)
        .map(([n, a]) => `${n} [${a.join(', ')}]`)
        .join(' ; ')}`,
    );
  if (f.prises)
    lignes.push(
      `- Se tient par (skill \`tenir-et-toucher\`) : ${Object.entries(f.prises)
        .map(([n, q]) => `\`${n}\`, ${q.pour}`)
        .join(' ; ')}`,
    );
  for (const [n, q] of Object.entries(f.params || {})) lignes.push(`- Paramètre \`${n}\` (${valeur(q.defaut)}) : ${q.role}`);
  lignes.push(`- Code : ${f.dossier}/ (${f.styles.join(', ')})`);
}

const nommer = (l) => l.map(([id, titre]) => `\`${id}\` ${titre}`).join(' ; ');
const titres = (o, garder = () => true) =>
  Object.entries(o)
    .filter(([, v]) => garder(v))
    .map(([id, v]) => [id, v.titre]);
const PORTE = { h: ', homme', f: ', femme', hf: '' };
const jeu = [
  '# Jeu des acteurs',
  '',
  'Fichier écrit par `npm run catalogue`, à ne pas modifier à la main. Tout se demande par son identifiant.',
  '',
  '## Gestes animés',
  '',
  "`p.acteur('<id>', { geste: 'marche' })` ou `a.jouer('marche')`.",
  '',
  ...Object.entries(FAMILLES_GESTES).map(([famille, l]) => `- ${famille} : ${nommer(Object.entries(l))}`),
  '',
  '## Poses',
  '',
  'Tenues sans bouger, à part la respiration ; elles se demandent comme les gestes. Passer de l’une à l’autre se fait en fondu : `a.jouer(id, { fondu: 0.6 })`. En ajouter une : `src/personnages/poses.js`.',
  '',
  `- Au sol ou sur un siège : ${nommer(titres(POSES, (p) => !p.flottant))}`,
  `- Sans appui, le bassin à l’origine : ${nommer(titres(POSES, (p) => p.flottant))}`,
  '',
  '## Expressions',
  '',
  "`p.acteur('<id>', { expression: 'peur' })` ou `a.exprimer('peur', 0.7)`, la force allant de 0 à 1.",
  '',
  `- ${Object.keys(EXPRESSIONS)
    .map((e) => `\`${e}\``)
    .join(', ')}`,
  '',
  '## Tenir, toucher, s’appuyer',
  '',
  'Skill `tenir-et-toucher`. `npm run geste -- <mots>` rend le code d’un de ces gestes, réglé et prêt à recopier.',
  '',
  `- Une personne et une chose : ${nommer(essaiObjets.plans.map((g) => [g.id, g.nom]))}`,
  `- Sur soi, sur un meuble, à deux : ${nommer(essaiCorps.plans.map((g) => [g.id, g.nom]))}`,
  '',
  '## Repères du corps',
  '',
  "`positionRepere(a, 'sternum')`, de `src/personnages/contacts.js`, donne ce point dans la pose du moment. Un nom qui finit par G existe aussi avec D.",
  '',
  `- ${Object.keys(REPERES)
    .map((r) => `\`${r}\``)
    .join(', ')}`,
  '',
  '## Vêtements, coiffures, barbes',
  '',
  'Une tenue : `{ haut: { piece, couleur }, bas, chaussures, couvreChef }`. Une pièce à plusieurs étoffes prend `teintes: { tissu: { couleur }, … }`.',
  '',
  ...Object.entries(PIECES).map(
    ([place, l]) =>
      `- ${place} : ${Object.entries(l)
        .map(([id, v]) => `\`${id}\` ${v.titre}${PORTE[v.genre]}${v.entier ? ', d’une pièce' : ''}${v.panneaux ? ` (${Object.keys(v.panneaux).join(', ')})` : ''}`)
        .join(' ; ')}`,
  ),
  `- cheveux.coupe : ${nommer(titres(COUPES))}`,
  `- barbe.modele : ${nommer(titres(BARBES))}`,
];

const verifier = process.argv.includes('--verifier');
for (const [nom, contenu] of [
  ['docs/assets.md', lignes],
  ['docs/jeu.md', jeu],
]) {
  const texte = `${contenu.join('\n')}\n`;
  const sortie = join(RACINE, nom);
  if (verifier && (await readFile(sortie, 'utf8').catch(() => '')) !== texte) maux.push(`${nom} n’est plus à jour : lancer npm run catalogue`);
  if (!verifier && !maux.length) await writeFile(sortie, texte);
}
if (maux.length) {
  console.error(maux.join('\n'));
  process.exit(1);
}
console.log(`${fiches.length} assets, fiches complètes.`);
