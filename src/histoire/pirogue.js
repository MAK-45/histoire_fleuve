/** La pirogue verte et ses deux passagers, dans la chambre des dormeurs (p. 10). */
import * as THREE from 'three';
import { coque, LONGUEUR } from '../assets/embarcation/canoe/gabarit.js';
import { bord } from '../personnages/prises.js';

/** Le couloir où elle descend : entre la colonne qui tombe et la rangée voisine. La proue vers +X, le flanc vers l'homme. */
export const COULOIR = [0.75, 0, 1.2];

/** La pirogue est la coque du canoë, un peu plus grande ; une baguette ronde borde le haut. */
const [ECHELLE, BAGUETTE] = [1.12, 0.0224];
/** Le dessus du plat-bord, du côté où ils se penchent, à la distance z du milieu de la coque. */
const platBord = (z) => {
  const p = coque((2 * z) / (LONGUEUR * ECHELLE), 1, 0.006).multiplyScalar(ECHELLE);
  return [p.x, p.y + BAGUETTE, z];
};

/**
 * Pose la pirogue et ses passagers. place(t) : position de la coque ; tangage : amplitude du balancement.
 * penche : de combien ils se penchent vers lui, de 0 (le dos droit) à 0.5.
 * regard(t) : point du monde que les deux passagers fixent ; expressions : une par passager. Renvoie { nef, un, deux }.
 */
export async function pirogue(
  p,
  { place = () => COULOIR, rot = Math.PI / 2, regard = null, expressions = ['concentration', 'mefiance'], tangage = 0.012, passagers = true, penche = 0.3 } = {},
) {
  const nef = new THREE.Group();
  nef.rotation.order = 'YXZ';
  p.scene.add(nef);
  p.poser('pirogue', { dans: nef });
  p.action((t) => {
    nef.position.set(...place(t));
    nef.position.y += 0.012 * Math.sin(t * 1.9);
    nef.rotation.set(tangage * Math.sin(t * 1.3), rot, tangage * Math.sin(t * 1.7 + 1));
  });
  nef.position.set(...place(0));
  nef.rotation.set(0, rot, 0);
  if (!passagers) return { nef };
  // Assis sur leurs talons, au fond de la coque ; les deux mains tiennent le bord du côté où ils se penchent.
  const bas = Math.min(1, penche / 0.5);
  const asseoir = async (qui, z, tour, expression) => {
    const a = await p.acteur(qui, { geste: 'surSesTalons', dans: nef, pos: [-0.12, 0.05, z], rot: tour, expression });
    a.melanger({ surSesTalons: 1 - bas, pencheSurSesTalons: bas });
    a.saisir('l', bord({ objet: nef, p: platBord(z - 0.12), epaisseur: 2 * BAGUETTE + 0.01 }));
    a.saisir('r', bord({ objet: nef, p: platBord(z + 0.36), epaisseur: 2 * BAGUETTE + 0.01 }));
    return a;
  };
  const un = await asseoir('passager-1', 0.6, 1.05, expressions[0]);
  const deux = await asseoir('passager-2', -0.24, 1.15, expressions[1]);
  if (regard)
    p.action((t) => {
      un.regarder(regard(t), { tete: 0.85 });
      deux.regarder(regard(t), { tete: 0.85 });
    });
  return { nef, un, deux };
}
