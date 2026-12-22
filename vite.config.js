import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/** Le texte du livre n'est pas dans Git. Joint tel quel à la page, qui reste privée, il se reprend dans une nouvelle session. */
const texteDuLivre = {
  name: 'texte-du-livre',
  apply: 'build',
  generateBundle() {
    const f = new URL('livre/textes.json', import.meta.url);
    if (existsSync(f)) this.emitFile({ type: 'asset', fileName: 'livre/textes.json', source: readFileSync(f) });
    else this.warn('livre/textes.json est absent : cette page n’a pas le texte du livre. Le reprendre dans la page privée avant de la mettre à jour.');
  },
};

export default defineConfig({
  // Chemins relatifs : la page fonctionne aussi bien à la racine d'un site que dans un sous-dossier.
  base: './',
  plugins: [texteDuLivre],
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
});
