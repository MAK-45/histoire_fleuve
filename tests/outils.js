/** Charge les morphologies depuis public/corps/, sans navigateur. */
import { servirCorps } from '../scripts/atelier.js';

export async function chargerCorps() {
  servirCorps();
  const { chargerPaquet } = await import('../src/personnages/paquet.js');
  return chargerPaquet();
}
