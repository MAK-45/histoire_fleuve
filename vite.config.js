import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : la page fonctionne aussi bien à la racine d'un site que dans un sous-dossier.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
});
