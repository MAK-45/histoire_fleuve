#!/usr/bin/env node
/**
 * Écrit docs/assets.md, l'index de la bibliothèque : une fiche courte par asset, faite pour être lue ou fouillée par un LLM.
 *   npm run catalogue                 réécrit l'index
 *   npm run catalogue -- --verifier   échoue si une fiche est incomplète ou si l'index n'est plus à jour
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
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
  for (const [n, q] of Object.entries(f.params || {})) lignes.push(`- Paramètre \`${n}\` (${valeur(q.defaut)}) : ${q.role}`);
  lignes.push(`- Code : ${f.dossier}/ (${f.styles.join(', ')})`);
}
const texte = `${lignes.join('\n')}\n`;
const sortie = join(RACINE, 'docs/assets.md');

if (process.argv.includes('--verifier')) {
  const actuel = await readFile(sortie, 'utf8').catch(() => '');
  if (actuel !== texte) maux.push('docs/assets.md n’est plus à jour : lancer npm run catalogue');
}
if (maux.length) {
  console.error(maux.join('\n'));
  process.exit(1);
}
if (!process.argv.includes('--verifier')) await writeFile(sortie, texte);
console.log(`${fiches.length} assets, fiches complètes.`);
