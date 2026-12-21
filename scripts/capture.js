#!/usr/bin/env node
/**
 * Photographie assets et personnages pour contrôler leur rendu sans ouvrir la page.
 *
 *   npm run capture -- --asset chaise --style encre --angles 4
 *   npm run capture -- --asset chaise,table --style tous --sortie captures/planche.png
 *   npm run capture -- --perso lomira-482,sato-101 --style encre --cadre tete --expression sourire
 *
 * Options : --asset a,b  --perso graine,graine  --style a,b|tous  --angles n  --az r  --el r  --zoom z
 *           --pose p,p  --expression e,e  --cadre tete|buste|pied  --taille 640x480  --colonnes n
 *           --t secondes  --sortie fichier.png
 */
import { createServer } from 'vite';
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const m = process.argv[i].match(/^--([\w-]+)(?:=(.*))?$/);
  if (m) args[m[1]] = m[2] ?? (process.argv[i + 1]?.startsWith('--') ? true : process.argv[++i] ?? true);
}

function chargerPlaywright() {
  const require = createRequire(import.meta.url);
  try {
    return require('playwright');
  } catch {
    const racine = execSync('npm root -g').toString().trim();
    return require(`${racine}/playwright`);
  }
}

const { chromium } = chargerPlaywright();
const serveur = await createServer({ server: { port: 0 }, logLevel: 'error' });
await serveur.listen();
const base = serveur.resolvedUrls.local[0];
const navigateur = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let code = 0;
try {
  const page = await navigateur.newPage();
  const erreurs = [];
  page.on('console', (m) => {
    // Les avis « GPU stall » viennent de la capture elle-même, pas du projet.
    if (['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall')) erreurs.push(m.text().slice(0, 1500));
  });
  page.on('pageerror', (e) => erreurs.push(String(e.stack || e).slice(0, 1500)));
  await page.goto(`${base}banc.html`);
  await page.waitForSelector('html[data-pret="oui"]', { timeout: 60000, state: 'attached' }).catch(() => {
    throw new Error(`Le banc ne démarre pas.\n${erreurs.join('\n')}`);
  });
  const { styles, assets } = await page.evaluate(() => ({ styles: window.banc.styles, assets: window.banc.assets }));
  const liste = (v, tous) => (!v || v === 'tous' || v === true ? tous : String(v).split(','));
  const [w, h] = String(args.taille || '640x480').split('x').map(Number);
  const angles = Number(args.angles || 1);
  const demandes = [];
  const sujets = args.perso
    ? String(args.perso).split(',').flatMap((perso) => liste(args.pose || 'debout', []).flatMap((pose) => liste(args.expression || 'neutre', []).map((expression) => ({ perso, pose, expression, cadre: args.cadre }))))
    : liste(args.asset, assets).map((asset) => ({ asset }));
  for (const sujet of sujets) {
    for (const style of liste(args.style, styles)) {
      for (let a = 0; a < angles; a++) {
        demandes.push({
          ...sujet,
          style,
          az: Number(args.az ?? 0.6) + (a * Math.PI * 2) / angles,
          el: Number(args.el ?? 0.32),
          zoom: Number(args.zoom ?? 1),
          t: Number(args.t ?? 0),
        });
      }
    }
  }
  const colonnes = Number(args.colonnes || (angles > 1 ? angles : Math.min(3, demandes.length)));
  const { image, infos } = await page.evaluate((o) => window.banc.planche(o), { demandes, colonnes, w, h });
  const sortie = resolve(String(args.sortie || 'captures/planche.png'));
  await mkdir(dirname(sortie), { recursive: true });
  await writeFile(sortie, Buffer.from(image.split(',')[1], 'base64'));
  for (const i of infos) console.log(`${i.asset || i.perso} / ${i.style} : ${i.triangles} triangles, ${i.pieces} pièces`);
  console.log(`Image : ${sortie}`);
  if (erreurs.length) {
    console.error(`\n${erreurs.length} message(s) du navigateur :\n${[...new Set(erreurs)].join('\n')}`);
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
