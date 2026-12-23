/** Lit les fiches d'assets depuis Node, sans Vite ni navigateur. Partagé par le catalogue, la recherche et les tests. */
import { readdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';

export const RACINE = fileURLToPath(new URL('..', import.meta.url));
const DOSSIER = join(RACINE, 'src/assets');

/** Toutes les fiches : { id, categorie, dossier, styles, nom, description, motsCles, keywords, … }, par catégorie puis identifiant. */
export async function lireFiches() {
  const fiches = [];
  for (const categorie of (await readdir(DOSSIER, { withFileTypes: true })).filter((d) => d.isDirectory())) {
    for (const asset of (await readdir(join(DOSSIER, categorie.name), { withFileTypes: true })).filter((d) => d.isDirectory())) {
      const dossier = join(DOSSIER, categorie.name, asset.name);
      const fichiers = await readdir(dossier);
      if (!fichiers.includes('fiche.js')) throw new Error(`${categorie.name}/${asset.name} n’a pas de fiche.js.`);
      const { default: fiche } = await import(pathToFileURL(join(dossier, 'fiche.js')).href);
      const styles = fichiers.filter((f) => f.endsWith('.js') && !['fiche.js', 'gabarit.js'].includes(f)).map((f) => f.slice(0, -3));
      fiches.push({ ...fiche, id: asset.name, categorie: categorie.name, dossier: `src/assets/${categorie.name}/${asset.name}`, styles: styles.sort() });
    }
  }
  return fiches.sort((a, b) => a.categorie.localeCompare(b.categorie) || a.id.localeCompare(b.id));
}

/** Les façons de tenir un objet que sa fiche peut donner : celles de prendre(), dans src/personnages/prises.js. */
export const FACONS = ['barre', 'boule', 'pincer', 'braquer', 'plume', 'bord', 'plat', 'porter', 'entre'];

/** Défauts d'une fiche, en phrases ; liste vide si tout va bien. */
export function verifierFiche(f) {
  const maux = [];
  const dire = (test, phrase) => test || maux.push(`${f.dossier} : ${phrase}`);
  dire(/^[a-z][a-zA-Z0-9]*$/.test(f.id), 'le nom du dossier doit être en minuscules, sans accent ni tiret');
  dire(f.nom?.length > 2, 'il manque le nom');
  dire(f.description?.length > 30, 'la description est trop courte pour qu’on sache quand s’en servir');
  dire(f.motsCles?.length >= 8, 'il faut au moins 8 mots-clés en français (synonymes, lieux, usages, verbes)');
  dire(f.keywords?.length >= 6, 'il faut au moins 6 mots-clés en anglais');
  for (const liste of [f.motsCles, f.keywords]) dire(new Set(liste).size === liste?.length, 'un mot-clé est en double');
  dire(
    ['l', 'h', 'p'].every((k) => f.dimensions?.[k] > 0),
    'il manque les dimensions l, h, p en mètres',
  );
  dire(f.styles.includes('peinture'), 'il manque peinture.js, le style du livre');
  for (const [nom, a] of Object.entries(f.ancres || {})) dire(Array.isArray(a) && a.length === 3 && a.every(Number.isFinite), `l’ancre ${nom} doit être [x, y, z]`);
  for (const [nom, p] of Object.entries(f.prises || {}))
    dire(FACONS.includes(p.par) && p.p?.length === 3 && p.pour, `la prise ${nom} doit dire par (${FACONS.join(', ')}), p [x, y, z] et pour`);
  for (const [nom, p] of Object.entries(f.params || {})) dire('defaut' in p && p.role, `le paramètre ${nom} doit avoir un defaut et un role`);
  return maux;
}
