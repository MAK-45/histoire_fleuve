import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/**
 * Le texte du livre et les affiches ne sont pas dans Git : un fichier par scène, joint tel quel à la page, qui reste privée.
 * Ne sont joints que ceux de cette machine : les autres sont déjà dans la page en ligne, et y restent.
 */
const fichiersPrives = {
  name: 'fichiers-prives',
  apply: 'build',
  generateBundle() {
    for (const dossier of ['livre/legendes/', 'affiches/']) {
      const d = new URL(dossier, import.meta.url);
      const l = existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.json')) : [];
      for (const f of l) this.emitFile({ type: 'asset', fileName: dossier + f, source: readFileSync(new URL(f, d)) });
    }
  },
};

/** Un chapitre tient dans un seul fichier : ses scènes et leurs prises de vue pour le téléphone. */
const parChapitre = {
  debugName: 'chapitre',
  name: (id) => id.match(/\/src\/histoire\/(?:scenes|telephone)\/(ch\d+)-/)?.[1] ?? null,
  includeDependenciesRecursively: false,
};

export default defineConfig({
  // Chemins relatifs : la page fonctionne aussi bien à la racine d'un site que dans un sous-dossier.
  base: './',
  // Un fichier absent répond 404, jamais la page d'accueil à sa place.
  appType: 'mpa',
  plugins: [fichiersPrives],
  build: { target: 'es2022', chunkSizeWarningLimit: 1500, rolldownOptions: { output: { codeSplitting: { groups: [parChapitre] } } } },
});
