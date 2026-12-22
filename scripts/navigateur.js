/** Navigateur des scripts qui regardent la page : Playwright, installé dans le projet ou sur la machine. */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);

function trouver() {
  try {
    return require('playwright');
  } catch {
    return require(`${execSync('npm root -g').toString().trim()}/playwright`);
  }
}

/**
 * Sert le banc d'essai (banc.html), à une adresse libre. Three.js y est lu tel quel : le paquet que Vite en fait d'ordinaire se
 * range dans node_modules, et deux scripts lancés ensemble se le disputeraient (« Outdated Optimize Dep »).
 */
export async function ouvrirBanc() {
  const serveur = await createServer({ server: { port: 0, hmr: false, watch: null, fs: { strict: false } }, optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error' });
  await serveur.listen();
  return serveur;
}

/** Ouvre Chromium avec un rendu 3D logiciel : le même sur toutes les machines, sans carte graphique. */
export const ouvrirNavigateur = (...args) => trouver().chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...args] });
