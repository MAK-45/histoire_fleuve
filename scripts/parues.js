#!/usr/bin/env node
/**
 * Garde les scènes parues comme l'auteur les a lues : dit ce que cette session y changerait, et échoue s'il y a quelque chose.
 *
 *   npm run parues                  (fait partie de npm run verifier)
 *   ACCORD=oui npm run verifier     (l'auteur a demandé ce changement)
 *
 * Compare cette copie à la branche du livre sur GitHub : fichiers des scènes, aspect des assets qu'elles emploient, personnages
 * tels qu'elles les montrent. Une scène dont le texte ou les affiches sont sur cette machine est encore en travail : elle est libre.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RACINE } from './fiches.js';
import { BRANCHE } from './reprendre.js';

const git = (...a) => execFileSync('git', a, { cwd: RACINE, encoding: 'utf8', timeout: 20000, maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const essayer = (f) => {
  try {
    return f();
  } catch {
    return null;
  }
};

/** Ce que cite une scène : son code et celui des lieux qu'elle partage (src/histoire/chambre.js…). */
export function citations(id, lire) {
  const scene = lire(`src/histoire/scenes/${id}.js`);
  const lieux = [...scene.matchAll(/from '\.\.\/([\w-]+\.js)'/g)].map((m) => m[1]).filter((f) => f !== 'personnages.js');
  return new Set([scene, ...lieux.map((f) => lire(`src/histoire/${f}`))].flatMap((s) => [...s.matchAll(/'([\w-]+)'/g)].map((m) => m[1])));
}

/** Aspect d'un asset en quelques nombres : surface peinte, sa place, sa couleur, dans ses réglages par défaut et dans ceux de sa vignette. */
export async function aspect(racine, dossier) {
  const charger = async (f) => (await import(pathToFileURL(join(racine, f)).href)).default;
  const [fiche, modele, { STYLES }, THREE] = await Promise.all([
    charger(`${dossier}/fiche.js`),
    charger(`${dossier}/peinture.js`),
    import(pathToFileURL(join(racine, 'src/styles/index.js')).href),
    import('three'),
  ]);
  const defauts = Object.fromEntries(Object.entries(fiche.params ?? {}).map(([k, p]) => [k, p.defaut]));
  const nombres = [];
  const [a, b, c, ab, ac] = Array.from({ length: 5 }, () => new THREE.Vector3());
  for (const params of fiche.exemple ? [defauts, { ...defauts, ...fiche.exemple }] : [defauts]) {
    const groupe = new THREE.Group();
    const kit = STYLES.peinture.kit(groupe, `${dossier}/0`);
    modele(kit, params);
    kit.fin();
    groupe.updateWorldMatrix(true, true);
    const somme = [0, 0, 0, 0];
    groupe.traverse((o) => {
      if (!o.geometry) return;
      const { index, attributes } = o.geometry;
      const { position, color } = attributes;
      for (let t = 0; t < (index ?? position).count; t += 3) {
        const [i, j, k] = [0, 1, 2].map((n) => (index ? index.getX(t + n) : t + n));
        [a, b, c].forEach((p, n) => p.fromBufferAttribute(position, [i, j, k][n]).applyMatrix4(o.matrixWorld));
        const aire = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() * (o.isInstancedMesh ? o.count : 1);
        if (!(aire > 0)) continue;
        a.add(b).add(c);
        somme[0] += aire;
        somme[1] += aire * (a.x + 2 * a.y + 3 * a.z);
        somme[2] += aire * a.lengthSq();
        if (color) for (const v of [i, j, k]) somme[3] += aire * (color.getX(v) + 2 * color.getY(v) + 3 * color.getZ(v));
      }
    });
    nombres.push(...somme);
  }
  return nombres;
}
/** Même aspect, à un dix-millième près. */
export const pareils = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= 1e-4 * (1 + Math.abs(x)));

/** Personnages dont l'apparence change dans une scène parue. Une tenue de plus ne change rien ; une tenue retouchée, si. */
export function transformes(avant, apres, scenes) {
  const maux = [];
  for (const { id, cites } of scenes)
    for (const p of avant.PERSONNAGES.filter((x) => cites.has(x.id))) {
      const [a, b] = [avant, apres].map((m) => essayer(() => m.convoquer(p.id, id)));
      const memes = b && JSON.stringify(a.adn) === JSON.stringify(b.adn) && Object.entries(a.tenues ?? {}).every(([t, v]) => JSON.stringify(b.tenues?.[t]) === JSON.stringify(v));
      if (!memes) maux.push({ quoi: `le personnage ${p.id}`, scene: id });
    }
  return maux;
}

async function lancer() {
  const la = essayer(() => (git('fetch', '-q', 'origin', BRANCHE), git('rev-parse', 'FETCH_HEAD'))) ?? essayer(() => git('rev-parse', `origin/${BRANCHE}`));
  if (!la) return void console.log(`Scènes parues : la branche ${BRANCHE} est hors de portée, rien n’a été comparé.`);
  const changes = git('diff', '--name-only', la, '--', 'src').split('\n').filter(Boolean);
  if (!changes.length) return void console.log('Scènes parues : rien n’y change.');
  // Ce code-là ne se mesure pas sans peindre : on le signale.
  const aVoir = changes.filter((f) => /^src\/(personnages\/|histoire\/(?!chapitres|personnages)[\w-]+\.js$)/.test(f));
  if (aVoir.length) console.log(`Commun à des scènes déjà parues, à comparer à l’œil par des captures avant et après : ${aVoir.join(', ')}.`);

  const ancien = mkdtempSync(join(tmpdir(), 'parues-'));
  try {
    execFileSync('tar', ['-x', '-C', ancien], { input: execFileSync('git', ['archive', la, 'package.json', 'src'], { cwd: RACINE, maxBuffer: 2 ** 28 }) });
    symlinkSync(join(RACINE, 'node_modules'), join(ancien, 'node_modules'), 'junction');
    const lire = (f) => readFileSync(join(ancien, f), 'utf8');
    const importer = (racine, f) => import(pathToFileURL(join(racine, f)).href);
    const enTravail = (id) => [`livre/legendes/${id}.json`, `affiches/${id}.json`].some((f) => existsSync(join(RACINE, f)));
    const scenes = (await importer(ancien, 'src/histoire/chapitres.js')).CHAPITRES.flatMap((c) => c.scenes)
      .filter((id) => !enTravail(id))
      .map((id) => ({ id, cites: citations(id, lire) }));

    const maux = scenes.flatMap(({ id }) =>
      ['scenes', 'telephone']
        .map((d) => `src/histoire/${d}/${id}.js`)
        .filter((f) => changes.includes(f))
        .map((f) => ({ quoi: `le fichier ${f}`, scene: id })),
    );
    if (changes.includes('src/histoire/personnages.js'))
      maux.push(...transformes(await importer(ancien, 'src/histoire/personnages.js'), await importer(RACINE, 'src/histoire/personnages.js'), scenes));
    // Le kit et le moteur servent à tous les assets ; sinon, seuls ceux qu'on a touchés sont refaits.
    const commun = changes.some((f) => /^src\/(moteur|styles\/peinture)\//.test(f));
    const dossiers = git('ls-tree', '-r', '--name-only', la, 'src/assets').match(/^src\/assets\/\w+\/\w+(?=\/fiche\.js$)/gm) ?? [];
    for (const d of dossiers) {
      const id = d.split('/').at(-1);
      const chez = scenes.filter((s) => s.cites.has(id));
      if (!chez.length || !(commun || changes.some((f) => f.startsWith(`${d}/`)))) continue;
      const [a, b] = [await aspect(ancien, d), await aspect(RACINE, d).catch(() => [])];
      if (!pareils(a, b)) maux.push(...chez.map((s) => ({ quoi: `l’asset ${id}`, scene: s.id })));
    }

    if (!maux.length) return void console.log(`Scènes parues : rien n’y change (${scenes.length} gardées).`);
    const parChose = Object.groupBy(maux, (m) => m.quoi);
    const touchees = [...new Set(maux.map((m) => m.scene))].sort();
    console.error(
      [
        'Des scènes déjà parues changeraient :',
        ...Object.entries(parChose).map(([quoi, l]) => `- ${quoi} : ${l.map((m) => m.scene).join(', ')}`),
        'L’auteur ne l’a pas demandé ? Revenir en arrière : un asset gagne un paramètre dont le défaut garde l’ancien aspect, un personnage une évolution ou une tenue.',
        `L’auteur l’a demandé ? ACCORD=oui npm run verifier, puis reprendre leur texte dans la page privée et refaire leurs affiches : npm run affiches -- ${touchees.join(' ')}`,
      ].join('\n'),
    );
    if (!process.env.ACCORD) process.exitCode = 1;
  } finally {
    rmSync(ancien, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await lancer();
