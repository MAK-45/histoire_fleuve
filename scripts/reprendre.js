#!/usr/bin/env node
/**
 * Où en est le livre, et par quoi commencer : ce qu'une nouvelle session doit savoir avant d'illustrer la suite.
 *
 *   npm run reprendre
 *
 * La skill illustrer-pages l'affiche d'elle-même. Ne demande aucune dépendance installée et n'échoue jamais.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** La branche du livre, choisie par l'auteur. */
export const BRANCHE = 'Claude_work_2';

const RACINE = fileURLToPath(new URL('..', import.meta.url));
const lire = (f) => readFileSync(join(RACINE, f), 'utf8');
const age = (f) => (existsSync(join(RACINE, f)) ? statSync(join(RACINE, f)).mtimeMs : 0);
const git = (...a) => {
  try {
    return execFileSync('git', a, { cwd: RACINE, encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};

/** Titre et plans d'une scène, lus dans son fichier sans l'exécuter : le charger demanderait Three.js. */
export function decrireScene(id) {
  const s = lire(`src/histoire/scenes/${id}.js`);
  const plans = s
    .split(/^ {4}\{$/m)
    .slice(1)
    .map((p) => ({ id: p.match(/^ {6}id: '([^']+)'/m)?.[1], page: Number(p.match(/^ {6}page: (\d+)/m)?.[1]) }));
  const titre = s.match(/^ {2}titre: (?:'([^']*)'|"([^"]*)")/m);
  return { id, titre: titre?.[1] ?? titre?.[2] ?? null, plans };
}

/** Plans qui ont déjà leur prise de vue debout. */
const prises = (id) => {
  const f = `src/histoire/telephone/${id}.js`;
  return existsSync(join(RACINE, f)) ? new Set([...lire(f).matchAll(/^ {2}(?:'([\w-]+)'|([\w-]+)): \{/gm)].map((m) => m[1] ?? m[2])) : new Set();
};

/** Ce qui manque à une scène qu'on est en train de faire. livre : les scènes qui paraissent dans la page. */
function resteAFaire(id, livre) {
  const { plans } = decrireScene(id);
  const [scene, debout, texte, affiches] = [`src/histoire/scenes/${id}.js`, `src/histoire/telephone/${id}.js`, `livre/legendes/${id}.json`, `affiches/${id}.json`].map(age);
  const sans = plans.filter((p) => !prises(id).has(p.id)).map((p) => p.id);
  return [
    !livre.includes(id) && 'l’ajouter à src/histoire/chapitres.js',
    !texte && `écrire son texte dans livre/legendes/${id}.json`,
    sans.length && `cadrer pour le téléphone : ${sans.join(', ')}`,
    !affiches ? 'faire ses affiches' : affiches < Math.max(scene, debout) && 'refaire ses affiches, plus vieilles que ses plans',
  ].filter(Boolean);
}

const etendue = (l) => (l[0] === l.at(-1) ? l[0] : `${l[0]} à ${l.at(-1)}`);
const suivante = (id) => id.replace(/s(\d+).*$/, (_, n) => `s${String(Number(n) + 1).padStart(2, '0')}`);

/** Branche et dépendances : ce qu'il faut régler avant toute chose. */
function preparer() {
  const faire = [];
  const ici = git('rev-parse', '--abbrev-ref', 'HEAD');
  const joint = git('fetch', '-q', 'origin', BRANCHE) !== null;
  const la = joint ? git('rev-parse', 'FETCH_HEAD') : git('rev-parse', `origin/${BRANCHE}`);
  if (ici !== BRANCHE) {
    const aller = git('rev-parse', '--verify', '-q', `refs/heads/${BRANCHE}`) ? `git switch ${BRANCHE}` : `git fetch origin ${BRANCHE} && git switch -c ${BRANCHE} FETCH_HEAD`;
    faire.push(
      `Cette session est sur « ${ici} ». Le livre vit sur ${BRANCHE}, où l'auteur veut qu'on travaille et qu'on pousse : \`${aller}\`, puis relancer \`npm run reprendre\`.`,
    );
  } else if (la) {
    const [avance, retard] = (git('rev-list', '--left-right', '--count', `HEAD...${la}`) ?? '0 0').split(/\s+/).map(Number);
    if (retard) faire.push(`${retard} commit(s) à reprendre de GitHub : \`git pull --ff-only origin ${BRANCHE}\`.`);
    if (avance) faire.push(`${avance} commit(s) pas encore poussés : \`git push -u origin ${BRANCHE}\`.`);
  }
  if (!existsSync(join(RACINE, 'node_modules/three'))) faire.push('Installer les dépendances : `npm ci`.');
  return faire;
}

async function lancer() {
  const dire = (...l) => console.log(l.join('\n'));
  const liste = (titre, l) => l.length && dire('', titre, ...l.map((x) => `- ${x}`));

  const faire = preparer();
  dire('À faire d’abord', ...(faire.length ? faire.map((x, i) => `${i + 1}. ${x}`) : ['Rien : la branche est la bonne et tout est installé.']));

  // Chargés ici, et non en tête : un fichier en chantier ne doit pas cacher ce qui précède.
  const [{ CHAPITRES }, { PERSONNAGES }, { lireFiches }] = await Promise.all(
    ['../src/histoire/chapitres.js', '../src/histoire/personnages.js', './fiches.js'].map((f) => import(f)),
  );
  const chapitres = CHAPITRES.map((c) => ({ ...c, scenes: c.scenes.map(decrireScene) }));
  const plans = (l) => l.flatMap((s) => s.plans);
  const derniere = chapitres.at(-1)?.scenes.at(-1);
  liste(
    'Où en est le livre',
    chapitres.map(
      (c) =>
        `${c.titre} : ${etendue(c.scenes.map((s) => s.id))}, pages ${etendue([...new Set(plans(c.scenes).map((p) => p.page))].sort((a, b) => a - b))}, ${plans(c.scenes).length} plans.`,
    ),
  );
  if (derniere) {
    const chapitre = String(Number(derniere.id.slice(2, 4)) + 1).padStart(2, '0');
    dire(
      `- Dernière scène : ${derniere.id}, « ${derniere.titre} », page ${derniere.plans.at(-1).page}.`,
      `- La suite : page ${derniere.plans.at(-1).page + 1}, scène ${suivante(derniere.id)}. Un nouveau chapitre commence à ch${chapitre}-s01.`,
    );
  }

  const annoncees = [...lire('docs/bible.md').matchAll(/^\| `(ch\d+-s\w+)` *\|(.*)\|$/gm)].filter(([, id]) => !existsSync(join(RACINE, `src/histoire/scenes/${id}.js`)));
  liste(
    'À tourner, d’après la chronologie de docs/bible.md (ses pages ne sont plus sur cette machine ? les redemander à l’auteur)',
    annoncees.map(
      ([, id, reste]) =>
        `${id} : ${reste
          .split('|')
          .map((x) => x.trim())
          .filter(Boolean)
          .join(' ; ')}`,
    ),
  );

  liste(
    'La troupe (src/histoire/personnages.js, à reprendre par identifiant)',
    PERSONNAGES.map(({ id, nom, role, tenues, evolutions = [] }) => {
      const habits = Object.keys(tenues ?? {});
      return `${id} : ${nom}. ${role}.${habits.length ? ` Tenues : ${habits.join(', ')}.` : ''}${evolutions.map((e) => ` Change à ${e.depuis} : ${e.pourquoi}.`).join('')}`;
    }),
  );

  const rayons = Object.groupBy(await lireFiches(), (f) => f.categorie);
  liste(
    'La bibliothèque (détails : npm run asset -- <mots>)',
    Object.entries(rayons).map(([c, l]) => `${c} : ${l.map((f) => f.id).join(', ')}`),
  );

  // Une scène est en cours si Git ne l'a pas encore, ou si son texte ou ses affiches sont sur cette machine.
  const neuves = new Set([...(git('status', '--porcelain', '-uall', 'src/histoire') ?? '').matchAll(/\/(ch\d+-s\w+)\.js/g)].map((m) => m[1]));
  const ici = ['livre/legendes', 'affiches'].flatMap((d) => (existsSync(join(RACINE, d)) ? readdirSync(join(RACINE, d)).map((f) => f.replace(/\.json$/, '')) : []));
  const encours = [...new Set([...neuves, ...ici])].filter((id) => existsSync(join(RACINE, `src/histoire/scenes/${id}.js`))).sort();
  const restes = encours.map((id) => [
    id,
    resteAFaire(
      id,
      CHAPITRES.flatMap((c) => c.scenes),
    ),
  ]);
  const pretes = restes.filter(([, r]) => !r.length).map(([id]) => id);
  liste('En cours sur cette machine', [
    ...restes.filter(([, r]) => r.length).map(([id, r]) => `${id} : ${r.join(' ; ')}`),
    ...(pretes.length ? [`Complètes : ${pretes.join(', ')}`] : []),
  ]);
  dire('', 'Le texte et les affiches des autres scènes sont dans la page privée de l’auteur et y restent : ne pas les refaire.');
}

process.stdout.on('error', () => {}); // une lecture coupée (« | head ») n'est pas une panne
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await lancer().catch((e) => console.log(`L’état du livre ne se lit pas en entier : ${e.message}`));
