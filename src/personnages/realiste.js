/**
 * Personnages du style Cinéma : peau, yeux, cheveux et tissus photoréalistes, éclairés comme sur un plateau.
 * Même corps, mêmes gestes et mêmes expressions que la version peinte (voir peinture.js).
 */
import * as THREE from 'three';
import { ajuster, geometrieCorps, geometriesPiece } from './habillage.js';
import { lisser } from './lissage.js';
import { grisonner, matiereCheveux, matiereCornee, matiereOeil, matierePeau, matierePoils, matierePoilsCourts, matiereTissu } from './matieres.js';
import { texture } from './paquet.js';
import { indexOs } from './squelette.js';
import { ton } from '../moteur/couleurs.js';

/** Barbe et cheveux ras : couches de poils qui partagent les sommets de la peau, donc ses expressions. */
function poilsCourts(perso, peau) {
  const { adn } = perso;
  const { corps } = perso.paquet;
  const poser = (nom, canal, reglages) => {
    const g = new THREE.InstancedBufferGeometry();
    for (const [n, a] of Object.entries(peau.attributes)) g.setAttribute(n, a);
    const { de } = corps.affichage;
    const repos = new Float32Array(de.length * 3);
    de.forEach((s, i) => repos.set(corps.sommets.subarray(s * 3, s * 3 + 3), i * 3));
    g.setAttribute('repos', new THREE.BufferAttribute(repos, 3));
    const ix = peau.index.array;
    const m = peau.attributes.masque;
    const l = [];
    for (let i = 0; i < ix.length; i += 3)
      if (m.array[ix[i] * 4 + canal] + m.array[ix[i + 1] * 4 + canal] + m.array[ix[i + 2] * 4 + canal] > 24) l.push(ix[i], ix[i + 1], ix[i + 2]);
    if (!l.length) return;
    g.setIndex(l);
    g.instanceCount = reglages.couches ?? 12;
    perso.ajouter(nom, g, matierePoilsCourts({ zone: 'xyzw'[canal], ...reglages }), { ombre: false });
  };
  const b = adn.barbe;
  if (b?.longueur > 0)
    poser('barbe', 1, {
      couleur: grisonner(b.couleur || adn.cheveux.couleur, b.gris ?? adn.cheveux.gris ?? 0),
      longueur: b.longueur,
      densite: b.densite ?? 0.8,
      chute: 0.5,
      modele: b.style || 0,
      couches: b.longueur > 0.012 ? 18 : 12,
    });
  if (adn.cheveux.coupe === 'rase')
    poser('cheveux', 2, { couleur: grisonner(adn.cheveux.couleur, adn.cheveux.gris), longueur: adn.cheveux.longueur ?? 0.004, densite: 1, chute: 0.15, couches: 8 });
}

async function coiffer(perso, { coupe, piece, q, retoucher, epi }) {
  const { couleur, gris, meches } = perso.adn.cheveux;
  // Les reflets s'étirent en travers des mèches, qui partent toutes du sommet du crâne.
  const tangentes = (qq, n) => {
    const t = new Float32Array(qq.length);
    const d = new THREE.Vector3();
    const o = new THREE.Vector3();
    for (let i = 0; i < qq.length; i += 3) {
      d.set(qq[i], qq[i + 1], qq[i + 2]).sub(epi);
      o.set(n[i], n[i + 1], n[i + 2]).cross(d);
      if (o.lengthSq() < 1e-10) o.set(1, 0, 0);
      o.normalize().toArray(t, i);
    }
    return t;
  };
  // Les chevelures peu détaillées sont arrondies ; les autres ont déjà leurs mèches.
  const fin = piece.panneaux[0].index.length / 3 < 6000 ? lisser(piece) : null;
  const qf = fin ? fin.appliquer(q) : q;
  const caches = perso.chapeau ? perso.aplatir(qf, perso.chapeau) : null;
  const [g] = geometriesPiece(fin?.piece ?? piece, qf, perso.paquet.corps.peau, { retoucher, tangentes, garder: caches && ((i) => !caches[i]) });
  const { coeur, pointes, uniformes } = await matiereCheveux(coupe, couleur, { gris, meches });
  perso.ajouter('cheveux', g, coeur);
  perso.ajouter('cheveux', g, pointes, { ombre: false, ordre: 6 });
  perso.uniformesCheveux = uniformes;
}

async function habiller(perso, portees) {
  const { corps, images } = perso.paquet;
  const uniformes = [];
  for (const { place, piece, choix, q, garder } of portees) {
    const geometries = geometriesPiece(piece, q, corps.peau, { garder });
    const at = new Float32Array(piece.sommet.length * 3);
    piece.sommet.forEach((s, i) => at.set(piece.atelier.subarray(s * 3, s * 3 + 3), i * 3));
    const attribut = new THREE.BufferAttribute(at, 3);
    const infos = images.tissus[piece.tissu] || {};
    for (const g of geometries) {
      g.setAttribute('atelier', attribut);
      const t = choix.teintes?.[g.userData.panneau] || choix;
      const m = await matiereTissu({
        tissu: piece.tissu,
        matiere: t.matiere || g.userData.matiere,
        couleur: t.couleur || '#6b7280',
        accent: t.accent,
        fonce: t.fonce,
        relief: !!infos.relief,
        ombre: !!infos.ombre,
        coupe: choix.coupe || null,
      });
      uniformes.push(m.userData.uniformes);
      perso.ajouter(place, g, m);
    }
  }
  perso.uniformesTissus = uniformes;
}

/** Yeux : un os chacun, cornée transparente séparée du globe. */
async function poserYeux(perso) {
  const { corps, garderobe } = perso.paquet;
  const nos = indexOs(corps);
  const yeux = garderobe.visage.yeux;
  const [gy] = geometriesPiece(yeux, ajuster(yeux, perso.neutre), corps.peau, { osFixe: (x) => nos.get(x > 0 ? 'eye_l' : 'eye_r') });
  const c = [perso.sq.joints.eye_l, perso.sq.joints.eye_r];
  const relatif = new Float32Array(gy.attributes.position.count * 3);
  let rayon = 0;
  const pos = gy.attributes.position;
  for (let i = 0; i < pos.count; i++) rayon = Math.max(rayon, Math.abs(pos.getY(i) - c[pos.getX(i) > 0 ? 0 : 1].y));
  for (let i = 0; i < pos.count; i++) {
    const o = c[pos.getX(i) > 0 ? 0 : 1];
    relatif[i * 3] = (pos.getX(i) - o.x) / rayon;
    relatif[i * 3 + 1] = (pos.getY(i) - o.y) / rayon;
    relatif[i * 3 + 2] = (pos.getZ(i) - o.z) / rayon;
  }
  gy.setAttribute('relatif', new THREE.BufferAttribute(relatif, 3));
  const globe = [];
  const cornee = [];
  const uv = gy.attributes.uv;
  for (let i = 0; i < gy.index.count; i += 3) {
    const t = [gy.index.getX(i), gy.index.getX(i + 1), gy.index.getX(i + 2)];
    (uv.getX(t[0]) > 0.865 && uv.getY(t[0]) < 0.135 ? cornee : globe).push(...t);
  }
  const gc = new THREE.BufferGeometry();
  for (const [n, a] of Object.entries(gy.attributes)) gc.setAttribute(n, a);
  gc.setIndex(cornee);
  gy.setIndex(globe);
  perso.ajouter('yeux', gy, await matiereOeil(perso.adn.yeux), { ombre: false });
  perso.ajouter('cornee', gc, matiereCornee(), { ombre: false, recoit: false, ordre: 5 });
}

/** Construit toutes les mailles du personnage. Renvoie ce que les expressions devront déformer. */
export async function realiser(perso, { portees, caches, coiffure }) {
  const { corps, garderobe, images } = perso.paquet;
  const { adn, neutre } = perso;
  await habiller(perso, portees);
  const geo = geometrieCorps(corps, neutre, caches);
  perso.ajouter('peau', geo, await matierePeau(adn, images));
  await poserYeux(perso);

  // Tout ce qui suit les mouvements du visage.
  const fixes = [];
  const surVisage = async (nom, piece, matiere, options) => {
    const geometries = geometriesPiece(piece, ajuster(piece, neutre), corps.peau);
    perso.ajouter(nom, geometries[0], matiere, options);
    fixes.push({ piece, geometries });
  };
  const poil = ton(grisonner(adn.sourcils?.couleur || adn.cheveux.couleur, (adn.cheveux.gris || 0) * 0.7), -0.05).multiplyScalar(0.7);
  const homme = adn.genre >= 0.5;
  await surVisage(
    'sourcils',
    garderobe.visage[`sourcils${adn.sourcils?.forme ?? 1}`],
    await matierePoils(`sourcils${adn.sourcils?.forme ?? 1}`, poil, { opacite: adn.sourcils?.densite ?? 0.9 }),
    { ombre: false, ordre: 3 },
  );
  const cils = adn.cils ?? (homme ? 1 : 2);
  await surVisage(
    'cils',
    garderobe.visage[`cils${cils}`],
    await matierePoils(`cils${cils}`, homme ? '#2a211c' : '#120d0b', { opacite: homme ? 0.55 : adn.age > 45 || adn.age < 14 ? 0.65 : 0.85 }),
    { ombre: false, ordre: 4 },
  );
  // L'intérieur de la bouche est à l'ombre : un peu de lumière propre garde des dents claires.
  const bouche = async (n, rugosite, lueur) => {
    const map = await texture(`visage/${n}.webp`, { couleur: true });
    return new THREE.MeshPhysicalMaterial({ map, emissiveMap: map, emissive: lueur, roughness: rugosite, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  };
  await surVisage('dents', garderobe.visage.dents, await bouche('dents', 0.3, '#5c5248'), { ombre: false });
  await surVisage('langue', garderobe.visage.langue, await bouche('langue', 0.45, '#0c0605'), { ombre: false });

  poilsCourts(perso, geo);
  if (coiffure) await coiffer(perso, coiffure);
  return { geo, fixes };
}
