#!/usr/bin/env node
/**
 * Photographie assets, personnages et scènes, pour juger un rendu sans ouvrir la page.
 *
 *   npm run capture -- --asset chaise --angles 4
 *   npm run capture -- --asset chaise,table --style tous
 *   npm run capture -- --perso lomira-482,sato-101 --cadre visage --expression sourire
 *   npm run capture -- --scene essai-matin                    (tous les plans)
 *   npm run capture -- --scene essai-matin --plan ensemble --t 0,1,2,3
 *   npm run capture -- --asset lit --scintille                (en rouge, ce qui clignote quand la caméra bouge)
 *
 * --asset a,b  --perso graine|id,…  --scene id  --plan p,p  --style s,s|tous  --angles n  --az r  --el r  --zoom z
 * --age n,n  --geste g,g  --expression e,e  --cadre visage|buste|pied  --t secondes,…  --taille 900x600  --colonnes n  --sortie f.png  --scintille
 */
import { createServer } from 'vite';
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const m = process.argv[i].match(/^--([\w-]+)(?:=(.*))?$/);
  if (m) args[m[1]] = m[2] ?? (process.argv[i + 1]?.startsWith('--') ? true : (process.argv[++i] ?? true));
}
const liste = (v, tous = []) => (!v || v === true || v === 'tous' ? tous : String(v).split(','));

function chargerPlaywright() {
  const require = createRequire(import.meta.url);
  try {
    return require('playwright');
  } catch {
    return require(`${execSync('npm root -g').toString().trim()}/playwright`);
  }
}

const { chromium } = chargerPlaywright();
const serveur = await createServer({ server: { port: 0, hmr: false }, logLevel: 'error' });
await serveur.listen();
const navigateur = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let code = 0;
try {
  const page = await navigateur.newPage();
  const erreurs = new Set();
  page.on('console', (m) => {
    // Les avis « GPU stall » viennent de la capture elle-même, pas du projet.
    if (['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall')) erreurs.add(m.text().slice(0, 1500));
  });
  page.on('pageerror', (e) => erreurs.add(String(e.stack || e).slice(0, 1500)));
  await page.goto(`${serveur.resolvedUrls.local[0]}banc.html`);
  await page.waitForSelector('html[data-pret="oui"]', { timeout: 60000, state: 'attached' }).catch(() => {
    throw new Error(`Le banc ne démarre pas.\n${[...erreurs].join('\n')}`);
  });
  const connus = await page.evaluate(() => ({ styles: window.banc.styles, assets: window.banc.assets, scenes: window.banc.scenes }));
  const temps = liste(args.t, [args.scene ? '0.5' : '0']).map(Number);
  const angles = Number(args.angles || 1);
  const tour = Array.from({ length: angles }, (_, a) => Number(args.az ?? 0) + (a * Math.PI * 2) / angles);
  const optionnel = Object.fromEntries(['el', 'zoom'].filter((k) => args[k] !== undefined).map((k) => [k, Number(args[k])]));
  const demandes = [];
  if (args.scene) {
    for (const scene of liste(args.scene, connus.scenes))
      for (const plan of liste(args.plan, await page.evaluate((id) => window.banc.plans(id), scene))) for (const t of temps) demandes.push({ scene, plan, t });
  } else if (args.perso) {
    for (const perso of liste(args.perso))
      for (const geste of liste(args.geste, ['debout']))
        for (const expression of liste(args.expression, [null]))
          for (const age of liste(args.age, [null]).map(Number))
            for (const az of tour) for (const t of temps) demandes.push({ perso, age, geste, expression, cadre: args.cadre || 'pied', az, t, ...optionnel });
  } else {
    for (const asset of liste(args.asset, connus.assets))
      for (const style of liste(args.style, args.style === 'tous' ? connus.styles : ['peinture']))
        for (const az of tour) for (const t of temps) demandes.push({ asset, style, az, t, ...optionnel });
  }
  const [w, h] = String(args.taille || (args.scene ? '900x600' : args.perso ? '520x680' : '640x480'))
    .split('x')
    .map(Number);
  const colonnes = Number(args.colonnes || (angles > 1 ? angles : args.scene ? 2 : 3));
  const { image, infos } = await page.evaluate((o) => window.banc.planche(o), { demandes, colonnes, w, h, scintille: !!args.scintille });
  const sortie = resolve(String(args.sortie || 'captures/planche.png'));
  await mkdir(dirname(sortie), { recursive: true });
  await writeFile(sortie, Buffer.from(image.split(',')[1], 'base64'));
  for (const i of infos) console.log(`${i.titre} (${i.triangles} triangles)${i.tremble === undefined ? '' : ` : ${i.tremble} pixels tremblent, ${i.clignote} clignotent`}`);
  console.log(`Image : ${sortie}`);
  if (infos.some((i) => i.tremble)) {
    console.error('Des pixels changent alors que rien ne bouge : la peinture doit tenir en place (docs/style.md).');
    code = 1;
  }
  if (erreurs.size) {
    console.error(`\nMessages du navigateur :\n${[...erreurs].join('\n')}`);
    code = 1;
  }
} catch (e) {
  console.error(e.message);
  code = 1;
} finally {
  await navigateur.close();
  await serveur.close();
}
process.exit(code);
