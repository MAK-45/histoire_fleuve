#!/usr/bin/env node
/**
 * Les corps d'une scène : ce qu'un bras, une main, un regard ne feraient pas, un objet qui entre dans un corps, et comment y remédier.
 *
 *   npm run mains -- ch03-s10                         le relevé de tous les plans, en quelques secondes : poignet cassé, main qui
 *                                                     n'arrive pas jusqu'à l'objet, bras dans un corps, et de combien se déplacer
 *   npm run mains -- ch03-s10 --plan cogne --images   en plus, quatre gros plans de chaque main : la planche, le téléphone, de côté, de derrière
 *
 * --plan p,p   --t 0,1.3,2.9,5.1 (instants mesurés ; les images montrent le dernier)
 * --images     --toutes (aussi les mains libres)   --gros 0.2 (demi-hauteur montrée, en mètres)   --sortie captures/mains/essai
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { atelier } from './atelier.js';
import { ouvrirBanc, ouvrirNavigateur } from './navigateur.js';

const args = {};
const scenes = [];
for (let i = 2; i < process.argv.length; i++) {
  const m = process.argv[i].match(/^--([\w-]+)$/);
  if (!m) scenes.push(process.argv[i]);
  else args[m[1]] = ['toutes', 'images'].includes(m[1]) ? true : process.argv[++i];
}
if (!scenes.length) {
  console.error('Donne une scène : npm run mains -- ch03-s10');
  process.exit(1);
}
const instants = args.t?.split(',').map(Number);
const choisis = args.plan?.split(',');
const COTES = { l: 'gauche', r: 'droite' };
const virgule = (x, n = 2) => String(Number(x.toFixed(n)));

/** Le relevé, sans navigateur. Renvoie le nombre de défauts. */
async function relever() {
  const A = await atelier();
  let defauts = 0;
  for (const id of scenes) {
    const scene = await A.lireScene(id);
    const inconnus = (choisis ?? []).filter((x) => !scene.plans.some((p) => p.id === x));
    if (inconnus.length) throw new Error(`${id} : plan inconnu, ${inconnus.join(', ')}. Choix : ${scene.plans.map((p) => p.id).join(', ')}`);
    console.log(id);
    const bien = [];
    for (const plan of scene.plans.filter((p) => choisis?.includes(p.id) ?? true)) {
      const p = await A.monter(id, plan);
      // Une phrase par défaut, au premier instant où il paraît ; et un conseil par personne en peine.
      const dits = new Map();
      const conseils = new Map();
      let nombre = 0;
      let avant = 0;
      for (const t of instants ?? [0, 1.3, 2.9, 5.1]) {
        A.avancer(p, avant, t);
        avant = t;
        const { mains, corps, regards } = A.controler(p);
        nombre = Math.max(nombre, mains.filter((m) => m.contact).length);
        const noter = (qui, phrase) => {
          const cle = `${qui}${phrase.replace(/\d+/g, '#')}`;
          if (!dits.has(cle)) dits.set(cle, `${qui}${phrase} — à ${virgule(t)} s`);
        };
        for (const m of mains) {
          if (!m.visible || m.taille < 0.02) continue;
          for (const x of m.maux) noter(`${m.qui}, main ${COTES[m.cote]} : `, x);
          if (m.contact && !m.maux.length && m.fatigue > A.FORCE)
            noter(`${m.qui}, main ${COTES[m.cote]} : `, `bras forcé, effort ${virgule(m.fatigue, 0)} (à l’aise sous ${A.FORCE})`);
          if (m.contact && (m.maux.length || m.fatigue > A.FORCE) && !conseils.has(m.a)) {
            const leger = A.alleger(p, m.a, m.cote, t);
            const c = A.conseiller(p, m.a, t);
            const passe = `effort ${virgule(c.avant, 0)} → ${virgule(c.apres, 0)}`;
            const place = c.dits.length && c.apres < 0.7 * c.avant;
            conseils.set(
              m.a,
              [
                place && `${m.qui} : ${c.dits.join(', ')} (${passe}), soit pos: [${virgule(c.pos[0])}, …, ${virgule(c.pos[1])}], rot: ${virgule(c.rot)}`,
                leger && `${m.qui}, main ${COTES[m.cote]} : ôter ${leger[0]}, laisser le bras choisir (effort ${virgule(leger[1], 0)})`,
                !place && !leger && `${m.qui} : aucune place voisine n’arrange ce geste ; changer la prise, sa direction, ou la pose`,
              ].filter(Boolean),
            );
          }
        }
        for (const x of [...corps, ...regards]) noter('', x);
      }
      p.liberer();
      defauts += dits.size;
      if (!dits.size) bien.push(nombre ? `${plan.id} (${nombre})` : plan.id);
      for (const x of dits.values()) console.log(`  ${plan.id} : ${x}`);
      for (const x of [...conseils.values()].flat()) console.log(`      conseil → ${x}`);
    }
    if (bien.length) console.log(`  à l’aise : ${bien.join(', ')}`);
  }
  await A.fermer();
  console.log(defauts ? `${defauts} défaut(s) relevé(s).` : 'Rien d’impossible.');
  return defauts;
}

/** Les gros plans, dans la page : la lumière, l'étoffe et la peinture y sont. */
async function montrer() {
  const serveur = await ouvrirBanc();
  const navigateur = await ouvrirNavigateur();
  const erreurs = new Set();
  try {
    const page = await navigateur.newPage();
    page.on('pageerror', (e) => erreurs.add(String(e.stack || e).slice(0, 1200)));
    page.on(
      'console',
      (m) =>
        ['error', 'warning'].includes(m.type()) && !/GPU stall|ERR_FAILED/.test(m.text()) && !/livre\/legendes\//.test(m.location().url) && erreurs.add(m.text().slice(0, 1200)),
    );
    await page.goto(`${serveur.resolvedUrls.local[0]}banc.html`);
    await page.waitForSelector('html[data-pret="oui"]', { timeout: 60000, state: 'attached' }).catch(() => {
      throw new Error(`Le banc ne démarre pas.\n${[...erreurs].join('\n')}`);
    });
    for (const scene of scenes) {
      const base = resolve(args.sortie ?? `captures/mains/${scene}`);
      await mkdir(dirname(base), { recursive: true });
      const plans = choisis ?? (await page.evaluate((id) => window.banc.plans(id), scene));
      const { feuilles } = await page.evaluate((o) => window.banc.mains(o), {
        demandes: plans.map((plan) => ({ scene, plan })),
        t: instants?.at(-1) ?? 0.5,
        toutes: !!args.toutes,
        gros: Number(args.gros ?? 0.2),
      });
      // Les feuilles d'un essai précédent ne doivent pas se mêler à celles-ci.
      for (const f of await readdir(dirname(base))) if (new RegExp(`^${basename(base)}-\\d+\\.png$`).test(f)) await rm(resolve(dirname(base), f));
      for (const [i, f] of feuilles.entries()) {
        await writeFile(`${base}-${i + 1}.png`, Buffer.from(f.split(',')[1], 'base64'));
        console.log(`Image : ${base}-${i + 1}.png`);
      }
      if (!feuilles.length) console.log(`${scene} : aucune main ne tient ni ne touche rien ; --toutes montre les autres.`);
    }
  } catch (e) {
    erreurs.add(e.message);
  } finally {
    await navigateur.close();
    await serveur.close();
  }
  if (erreurs.size) {
    console.error(`\nMessages du navigateur :\n${[...erreurs].join('\n')}`);
    process.exitCode = 1;
  }
}

try {
  await relever();
  if (args.images) await montrer();
  console.log(
    args.images
      ? 'Regarder les images : le relevé ne voit ni un objet mal tourné, ni un geste qui ne veut rien dire.'
      : 'Le relevé ne voit ni un objet mal tourné, ni un geste qui ne veut rien dire : finir par --images.',
  );
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
process.exit();
