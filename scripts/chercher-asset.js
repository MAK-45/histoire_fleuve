#!/usr/bin/env node
/**
 * Cherche un asset déjà modelé, par mots-clés français ou anglais. À faire avant d'en créer un.
 *   npm run asset -- barque
 *   npm run asset -- s'asseoir cuisine
 *   npm run asset -- --json rain
 */
import { classer } from '../src/assets/recherche.js';
import { lireFiches } from './fiches.js';

const args = process.argv.slice(2);
const json = args.includes('--json');
const mots = args.filter((a) => a !== '--json').join(' ');
const fiches = await lireFiches();
let trouves = classer(fiches, mots);
// Aucun asset ne répond à tous les mots : on propose ceux qui répondent à l'un d'eux.
let partiel = false;
if (!trouves.length) {
  partiel = true;
  trouves = [...new Set(mots.split(/\s+/).flatMap((m) => classer(fiches, m)))];
}
if (json) console.log(JSON.stringify(trouves, null, 2));
else if (!trouves.length)
  console.log(`Rien pour « ${mots} ». Essayer un synonyme ou une catégorie (${[...new Set(fiches.map((f) => f.categorie))].join(', ')}), sinon créer l’asset.`);
else {
  if (partiel) console.log(`Aucun asset ne répond à tous les mots « ${mots} ». Les plus proches :`);
  for (const f of trouves) {
    console.log(`\n${f.id} (${f.categorie}) : ${f.description}`);
    const params = Object.keys(f.params || {});
    console.log(`  p.poser('${f.id}'${params.length ? `, { ${params.join(', ')} }` : ''})   ${f.dimensions.l} × ${f.dimensions.h} × ${f.dimensions.p} m`);
    if (f.ancres) console.log(`  ancres : ${Object.keys(f.ancres).join(', ')}`);
    for (const [nom, p] of Object.entries(f.prises ?? {})) console.log(`  a.saisir('${p.par === 'entre' ? 'lr' : 'r'}', prendre(o, '${nom}'))   ${p.pour}`);
  }
}
