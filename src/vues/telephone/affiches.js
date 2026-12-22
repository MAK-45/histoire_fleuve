/** Affiches de la lecture au téléphone : l'image fixe que chaque plan montre avant de s'animer. Un paquet par scène (« npm run affiches »). */
import { lirePrive } from '../../histoire/prives.js';

const paquets = new Map();
/** On n'en garde que quelques-uns : celui de la scène en cours et ses voisins. */
const GARDES = 4;

export async function affiche(scene, plan) {
  const paquet = paquets.get(scene) ?? lirePrive(`affiches/${scene}.json`).catch(() => null);
  // Le dernier demandé passe en fin de file ; le plus ancien s'en va.
  paquets.delete(scene);
  paquets.set(scene, paquet);
  if (paquets.size > GARDES) paquets.delete(paquets.keys().next().value);
  return (await paquet)?.[plan] ?? null;
}
