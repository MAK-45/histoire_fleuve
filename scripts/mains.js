#!/usr/bin/env node
/**
 * Montre en gros plan les mains d'une scène, et dit ce qu'un corps humain ne ferait pas : poignet cassé, main qui n'arrive
 * pas jusqu'à l'objet, bras qui traverse un corps. Trois vues par main : la planche, le téléphone, de côté.
 *
 *   npm run mains -- ch03-s10                      (tous les plans, les mains qui tiennent, touchent ou ont un défaut)
 *   npm run mains -- ch03-s10 --plan cogne,vides --t 2.9
 *   npm run mains -- ch03-s10 --toutes             (aussi les mains libres)
 *
 * --plan p,p  --t 0.5 (instant des images ; le relevé en regarde plusieurs)  --toutes  --gros 0.2 (demi-hauteur montrée, en mètres)
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ouvrirBanc, ouvrirNavigateur } from './navigateur.js';

const args = {};
const scenes = [];
for (let i = 2; i < process.argv.length; i++) {
  const m = process.argv[i].match(/^--([\w-]+)$/);
  if (!m) scenes.push(process.argv[i]);
  else args[m[1]] = m[1] === 'toutes' ? true : process.argv[++i];
}
if (!scenes.length) {
  console.error('Donne une scène : npm run mains -- ch03-s10');
  process.exit(1);
}

const serveur = await ouvrirBanc();
const navigateur = await ouvrirNavigateur();
const erreurs = new Set();
let defauts = 0;
try {
  const page = await navigateur.newPage();
  page.on('pageerror', (e) => erreurs.add(String(e.stack || e).slice(0, 1200)));
  page.on(
    'console',
    (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ERR_FAILED/.test(m.text()) && !/livre\/legendes\//.test(m.location().url) && erreurs.add(m.text().slice(0, 1200)),
  );
  await page.goto(`${serveur.resolvedUrls.local[0]}banc.html`);
  await page.waitForSelector('html[data-pret="oui"]', { timeout: 60000, state: 'attached' }).catch(() => {
    throw new Error(`Le banc ne démarre pas.\n${[...erreurs].join('\n')}`);
  });
  const dossier = resolve('captures/mains');
  await mkdir(dossier, { recursive: true });
  for (const scene of scenes) {
    const plans = args.plan?.split(',') ?? (await page.evaluate((id) => window.banc.plans(id), scene));
    const { dits, feuilles } = await page.evaluate((o) => window.banc.mains(o), {
      demandes: plans.map((plan) => ({ scene, plan })),
      t: Number(args.t ?? 0.5),
      toutes: !!args.toutes,
      gros: Number(args.gros ?? 0.2),
    });
    // Les feuilles d'un essai précédent ne doivent pas se mêler à celles-ci.
    for (const f of await readdir(dossier)) if (f.startsWith(`${scene}-`)) await rm(resolve(dossier, f));
    console.log(scene);
    for (const x of dits) console.log(`  ${x}`);
    defauts += dits.filter((x) => !x.endsWith('rien à redire')).length;
    for (const [i, f] of feuilles.entries()) {
      const sortie = resolve(dossier, `${scene}-${i + 1}.png`);
      await writeFile(sortie, Buffer.from(f.split(',')[1], 'base64'));
      console.log(`  Image : ${sortie}`);
    }
    if (!feuilles.length) console.log('  Aucune main ne tient ni ne touche rien ; --toutes montre les autres.');
  }
  console.log(
    defauts
      ? `${defauts} défaut(s) relevé(s). Regarder aussi les images : le relevé ne voit ni un objet mal tourné, ni un geste qui ne veut rien dire.`
      : 'Rien d’impossible. Regarder quand même les images.',
  );
} catch (e) {
  erreurs.add(e.message);
} finally {
  await navigateur.close();
  await serveur.close();
}
if (erreurs.size) {
  console.error(`\nMessages du navigateur :\n${[...erreurs].join('\n')}`);
  process.exit(1);
}
