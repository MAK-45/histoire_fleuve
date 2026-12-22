/** Charge les morphologies depuis public/corps/, sans navigateur. */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { RACINE } from '../scripts/fiches.js';

export async function chargerCorps() {
  globalThis.fetch = async (url) => {
    const nom = String(url).split('corps/').pop().split('?')[0];
    const octets = await readFile(join(RACINE, 'public/corps', nom));
    return new Response(octets, { headers: { 'content-length': String(octets.length) } });
  };
  const { chargerPaquet } = await import('../src/personnages/paquet.js');
  return chargerPaquet();
}
