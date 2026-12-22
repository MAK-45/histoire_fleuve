/** Navigateur des scripts qui regardent la page : Playwright, installé dans le projet ou sur la machine. */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);

function trouver() {
  try {
    return require('playwright');
  } catch {
    return require(`${execSync('npm root -g').toString().trim()}/playwright`);
  }
}

/** Ouvre Chromium avec un rendu 3D logiciel : le même sur toutes les machines, sans carte graphique. */
export const ouvrirNavigateur = (...args) => trouver().chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...args] });
