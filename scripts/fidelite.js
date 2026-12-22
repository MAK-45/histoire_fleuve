/**
 * Fidélité au livre : les légendes, mises bout à bout dans l'ordre de lecture, doivent redonner le texte des pages.
 *
 *   npm run fidelite
 *
 * Compare livre/legendes/<scene>.json (légendes) à livre/texte/ch<NN>.txt (transcription), tous deux hors de Git.
 * Seules comptent les pages transcrites ici (repères « [p. 12] ») : une session qui n'a que les nouvelles pages ne compare qu'elles.
 * Signale chaque passage oublié, déplacé ou modifié. « […] » dans une légende marque une coupe voulue : elle est listée, pas refusée.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DEPOT = new URL('../', import.meta.url);
const fichiers = (dossier, motif) => {
  const d = new URL(dossier, DEPOT);
  return existsSync(d)
    ? readdirSync(d)
        .flatMap((f) => f.match(motif)?.[1] ?? [])
        .sort()
    : [];
};
const lire = (f) => readFileSync(new URL(f, DEPOT), 'utf8');

/** Ne compte ni la casse, ni les blancs, ni le tracé des apostrophes et des guillemets. */
export const normaliser = (s) =>
  s
    .replace(/\[p\. \d+\]/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** Compare des légendes [{ lieu, texte }] à un texte suivi. Renvoie { ecarts, coupes, fin } : fin est ce qui n'est pas encore illustré. */
export function comparer(legendes, livre) {
  const source = normaliser(livre);
  const ecarts = [];
  const coupes = [];
  let ici = 0;
  for (const { lieu, texte } of legendes) {
    const morceaux = normaliser(texte).split(/\s*\[…\]\s*/);
    morceaux.forEach((m, i) => {
      // Une virgule ou un point collé à la coupe reste attaché au morceau suivant.
      if (!m) return;
      const j = source.indexOf(m, ici);
      if (j < 0) return void ecarts.push(`${lieu} : ce passage n'est pas dans le livre à cet endroit : « ${m.slice(0, 90)} »`);
      const saut = source.slice(ici, j).trim();
      if (saut) (i ? coupes : ecarts).push(i ? `${lieu} : « ${saut} »` : `${lieu} : oublié juste avant : « ${saut.slice(0, 200)} »`);
      ici = j + m.length;
    });
  }
  return { ecarts, coupes, fin: source.slice(ici).trim() };
}

/** Pages d'une transcription, d'après ses repères « [p. 12] ». Sans aucun repère, toutes : null. */
export const pagesDe = (livre) => {
  const pages = [...livre.matchAll(/\[p\. (\d+)\]/g)].map((m) => Number(m[1]));
  return pages.length ? new Set(pages) : null;
};

/** Légendes des plans dont la page est transcrite, dans l'ordre de lecture. scenes : [{ id, plans: [{ id, page }], textes: { plan: texte } }]. */
export const legendesDe = (scenes, pages) =>
  scenes.flatMap(({ id, plans, textes }) =>
    plans.filter((p) => textes[p.id] && (!pages || pages.has(p.page))).map((p) => ({ lieu: `${id} ${p.id}`, texte: [textes[p.id]].flat().join(' ') })),
  );

/** Scènes dont les légendes sont sur cette machine : { 'ch01-s01': { plan: texte } }, dans l'ordre de lecture. */
export const lireLegendes = () => Object.fromEntries(fichiers('livre/legendes/', /^(ch.+)\.json$/).map((id) => [id, JSON.parse(lire(`livre/legendes/${id}.json`))]));

/** Transcriptions présentes sur cette machine : { ch01: texte }. */
export const lireTranscriptions = () => Object.fromEntries(fichiers('livre/texte/', /^(ch\d+)\.txt$/).map((ch) => [ch, lire(`livre/texte/${ch}.txt`)]));

async function lancer() {
  const [legendes, transcriptions] = [lireLegendes(), lireTranscriptions()];
  if (!Object.keys(transcriptions).length) return void console.log('Aucune transcription dans livre/texte/ : rien à comparer sur cette machine.');
  const scenes = await Promise.all(
    Object.entries(legendes).map(async ([id, textes]) => ({ id, textes, plans: (await import(new URL(`src/histoire/scenes/${id}.js`, DEPOT).href)).default.plans })),
  );
  for (const [ch, livre] of Object.entries(transcriptions)) {
    const pages = pagesDe(livre);
    const l = legendesDe(
      scenes.filter((s) => s.id.startsWith(`${ch}-`)),
      pages,
    );
    const { ecarts, coupes, fin } = comparer(l, livre);
    console.log(`${ch}${pages ? `, p. ${[...pages].join(', ')}` : ''} : ${l.length} légendes, ${ecarts.length} écart(s), ${coupes.length} coupe(s) voulue(s)`);
    for (const e of ecarts) console.log(`  écart  ${e}`);
    for (const c of coupes) console.log(`  coupe  ${c}`);
    if (fin) console.log(`  reste à illustrer : « ${fin.slice(0, 160)}… »`);
    if (ecarts.length) process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await lancer();
