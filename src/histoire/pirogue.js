/** La pirogue verte et ses deux passagers, dans la chambre des dormeurs (p. 10). */
import * as THREE from 'three';

/** Le couloir où elle descend : entre la colonne qui tombe et la rangée voisine. La proue vers +X, le flanc vers l'homme. */
export const COULOIR = [0.75, 0, 1.2];

/**
 * Pose la pirogue et ses passagers. place(t) : position de la coque ; tangage : amplitude du balancement.
 * penche : angle dont ils se penchent vers lui, en radians.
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
  const asseoir = async (qui, z, tour, expression) => {
    const a = await p.acteur(qui, { geste: 'aGenoux', dans: nef, pos: [-0.04, 0.05 + penche * 0.3, z], rot: tour, expression });
    a.objet.rotation.order = 'YXZ';
    a.objet.rotation.x = penche;
    a.saisir('l', { objet: nef, p: [0.55, 0.43, z - 0.16], doigts: [0.95, -0.3, -0.1], paume: [-0.3, -0.95, 0], coude: [0.8, -0.1, -0.6] });
    a.saisir('r', { objet: nef, p: [0.53, 0.43, z + 0.36], doigts: [0.95, -0.3, 0.1], paume: [-0.3, -0.95, 0], coude: [-0.8, -0.1, -0.6] });
    return a;
  };
  const un = await asseoir('passager-1', 0.62, 0.85, expressions[0]);
  const deux = await asseoir('passager-2', -0.2, 0.95, expressions[1]);
  if (regard)
    p.action((t) => {
      un.regarder(regard(t), { tete: 0.85 });
      deux.regarder(regard(t), { tete: 0.85 });
    });
  return { nef, un, deux };
}
