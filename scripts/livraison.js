#!/usr/bin/env node
/**
 * Prépare la mise à jour de la page privée : quels fichiers envoyer, lesquels retirer.
 *
 *   npm run livraison -- <fichiers.json repris de la page en ligne>     (après npm run build)
 *   npm run livraison -- --tout                                         (première mise en ligne, ou liste perdue)
 *
 * La page porte la liste de ses fichiers et leur empreinte, fichiers.json. On n'envoie que ce qui a changé : le texte et les
 * affiches des scènes que cette machine n'a pas restent en ligne. S'arrête si une scène devait y perdre les siens.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHAPITRES } from '../src/histoire/chapitres.js';
import { RACINE } from './fiches.js';

const LISTE = 'fichiers.json';
/** Limites d'un envoi. */
const ENVOI = { fichiers: 256, octets: 64 * 2 ** 20 };

const DIST = join(RACINE, 'dist');
/** Fichiers d'un dossier, sous-dossiers compris, par chemin relatif ; aucun si le dossier manque. */
const parcourir = (d) =>
  existsSync(d)
    ? readdirSync(d, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name).slice(d.length + 1))
    : [];

/**
 * Compare la page en ligne à la page construite, toutes deux { chemin: empreinte }.
 * Seuls les fichiers de assets/ changent de nom à chaque construction : les anciens partent, le reste demeure.
 */
export function preparer(enLigne, construite, scenes) {
  const envoyer = Object.keys(construite).filter((f) => enLigne[f] !== construite[f]);
  const retirer = Object.keys(enLigne).filter((f) => f.startsWith('assets/') && !(f in construite));
  const apres = { ...enLigne, ...construite };
  for (const f of retirer) delete apres[f];
  const manquent = scenes.flatMap((id) => [`livre/legendes/${id}.json`, `affiches/${id}.json`]).filter((f) => !(f in apres));
  return { envoyer, retirer, apres, manquent };
}

/** Range les fichiers en envois qui respectent les limites ; la page elle-même part avec le dernier. */
export function grouper(fichiers, taille, { fichiers: n, octets } = ENVOI) {
  const tri = [...fichiers].sort((a, b) => (a === 'index.html') - (b === 'index.html'));
  const envois = [[]];
  let poids = 0;
  for (const f of tri) {
    if (envois.at(-1).length >= n || poids + taille(f) > octets) {
      envois.push([]);
      poids = 0;
    }
    envois.at(-1).push(f);
    poids += taille(f);
  }
  return envois;
}

function lancer() {
  const [source] = process.argv.slice(2);
  if (!source) return 'Donne la liste reprise de la page en ligne (npm run livraison -- <fichiers.json>), ou --tout si elle n’en a pas.';
  if (!existsSync(join(DIST, 'index.html'))) return 'Rien n’est construit : npm run build.';
  const age = (f) => statSync(f).mtimeMs;
  const sources = [join(RACINE, 'index.html'), ...['src', 'public', 'livre/legendes', 'affiches'].flatMap((d) => parcourir(join(RACINE, d)).map((f) => join(RACINE, d, f)))];
  const recent = sources.filter((f) => age(f) > age(join(DIST, 'index.html')));
  if (recent.length) return `La page construite est plus vieille que ${recent[0].slice(RACINE.length)} : npm run build.`;

  const enLigne = source === '--tout' ? {} : JSON.parse(readFileSync(source, 'utf8'));
  const chemins = parcourir(DIST).filter((f) => f !== LISTE);
  const construite = Object.fromEntries(
    chemins.sort().map((f) => [
      f,
      createHash('sha256')
        .update(readFileSync(join(DIST, f)))
        .digest('hex'),
    ]),
  );
  const { envoyer, retirer, apres, manquent } = preparer(
    enLigne,
    construite,
    CHAPITRES.flatMap((c) => c.scenes),
  );
  if (manquent.length)
    return `La page n’aurait ni ici ni en ligne : ${manquent.join(', ')}.\nLes faire (livre/legendes à la main, affiches par npm run affiches -- <scènes>), puis npm run build.`;
  if (!envoyer.length && !retirer.length) return void console.log('La page en ligne est déjà à jour.');

  writeFileSync(join(DIST, LISTE), JSON.stringify(apres));
  const taille = (f) => statSync(join(DIST, f)).size;
  const envois = grouper([...envoyer, LISTE], taille);
  const mo = (envoyer.reduce((s, f) => s + taille(f), 0) / 1e6).toFixed(1);
  console.log(`${envoyer.length + 1} fichiers à envoyer (${mo} Mo), ${retirer.length} à retirer ; la page en comptera ${Object.keys(apres).length + 1}.`);
  const remplaces = envoyer.filter((f) => f in enLigne && /^(livre|affiches)\//.test(f));
  if (remplaces.length) console.log(`Des scènes déjà en ligne changent : ${remplaces.join(', ')}. À n’envoyer que si c’est voulu.`);
  envois.forEach((l, i) => {
    const dernier = i === envois.length - 1;
    console.log(`\n${envois.length > 1 ? `Envoi ${i + 1} sur ${envois.length}\n` : ''}files\n${JSON.stringify(l.map((f) => ({ as: f, path: join(DIST, f) })))}`);
    if (dernier) console.log(`\nremove\n${JSON.stringify(retirer)}`);
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const refus = lancer();
  if (refus) {
    console.error(refus);
    process.exitCode = 1;
  }
}
