/**
 * Un personnage complet, prêt à jouer dans une scène.
 *
 *   const lea = await creerPersonnage(fiche.adn, { tenue: fiche.tenues.pluie });
 *   scene.add(lea.objet);
 *   lea.jouer('marche'); lea.exprimer('sourire'); lea.regarder(camera.position);
 *   // à chaque image : lea.maj(t, dt)
 */
import * as THREE from 'three';
import { modeler } from './corps.js';
import { chargerPaquet } from './paquet.js';
import { creerSquelette, indexOs } from './squelette.js';
import { ajuster, geometrieCorps, geometriesPiece, rentrer, superposer } from './habillage.js';
import { grisonner, matiereCheveux, matiereCornee, matiereOeil, matierePeau, matierePoils, matierePoilsCourts, matiereTissu } from './matieres.js';
import { clipGeste } from './gestes.js';
import { clipPose, POSES, tableBase } from './poses.js';
import { poserMain, poserPied } from './contacts.js';
import { lisser } from './lissage.js';
import { Visage } from './visage.js';
import { ton } from '../moteur/couleurs.js';
import { texture } from './paquet.js';

const V = () => new THREE.Vector3();
const hasard = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export class Personnage {
  constructor(paquet, adn) {
    this.paquet = paquet;
    this.adn = adn;
    this.objet = new THREE.Group();
    this.objet.name = adn.nom || 'personnage';
    this.neutre = modeler(paquet.corps, adn);
    this.sq = creerSquelette(paquet.corps, this.neutre);
    this.os = this.sq.os;
    this.objet.add(this.sq.racine);
    this.melangeur = new THREE.AnimationMixer(this.objet);
    this.geste = null;
    this.cible = null;
    this.vivant = 1;
    this.graine = [...String(adn.graine ?? 'x')].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 1000;
    this.mailles = new Map();
    this.prises = {};
    this.base = tableBase(paquet.corps.os);
    this.taille = this.neutre[this.paquet.corps.joints.sommet[0] * 3 + 1] - this.sq.sol;
  }

  ajouter(nom, geo, matiere, { ombre = true, recoit = true, ordre = 0 } = {}) {
    const m = new THREE.SkinnedMesh(geo, matiere);
    m.name = nom;
    m.castShadow = ombre;
    m.receiveShadow = recoit;
    m.renderOrder = ordre;
    m.frustumCulled = false;
    m.bind(this.sq.squelette, new THREE.Matrix4());
    this.objet.add(m);
    if (!this.mailles.has(nom)) this.mailles.set(nom, []);
    this.mailles.get(nom).push(m);
    return m;
  }

  /** Construit la tête et la peau ; à rappeler si l'ADN change. */
  async construire(tenue = this.adn.tenue) {
    const { corps, garderobe, images } = this.paquet;
    const { adn, neutre } = this;
    this.vider();
    const nos = indexOs(corps);
    const pieces = await this.habiller(tenue);
    const caches = new Set();
    for (const { piece, garder } of pieces) for (const v of piece.caches) if (!garder || garder(corps.sommets, v)) caches.add(v);
    const geo = geometrieCorps(corps, neutre, caches);
    this.ajouter('peau', geo, await matierePeau(adn, images));

    // Yeux : un os chacun, cornée transparente séparée du globe.
    const yeux = garderobe.visage.yeux;
    const q = ajuster(yeux, neutre);
    const [gy] = geometriesPiece(yeux, q, corps.peau, { osFixe: (x) => nos.get(x > 0 ? 'eye_l' : 'eye_r') });
    const c = [this.sq.joints.eye_l, this.sq.joints.eye_r];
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
    this.ajouter('yeux', gy, await matiereOeil(adn.yeux), { ombre: false });
    this.ajouter('cornee', gc, matiereCornee(), { ombre: false, recoit: false, ordre: 5 });

    // Tout ce qui suit les mouvements du visage.
    const fixes = [];
    const surVisage = async (nom, piece, matiere, options) => {
      const geometries = geometriesPiece(piece, ajuster(piece, neutre), corps.peau);
      this.ajouter(nom, geometries[0], matiere, options);
      fixes.push({ piece, geometries });
    };
    const poil = ton(grisonner(adn.sourcils?.couleur || adn.cheveux.couleur, (adn.cheveux.gris || 0) * 0.7), -0.05).multiplyScalar(0.7);
    const homme = adn.genre >= 0.5;
    await surVisage('sourcils', garderobe.visage[`sourcils${adn.sourcils?.forme ?? 1}`], await matierePoils(`sourcils${adn.sourcils?.forme ?? 1}`, poil, { opacite: adn.sourcils?.densite ?? 0.9 }), { ombre: false, ordre: 3 });
    const cils = adn.cils ?? (homme ? 1 : 2);
    await surVisage('cils', garderobe.visage[`cils${cils}`], await matierePoils(`cils${cils}`, homme ? '#2a211c' : '#120d0b', { opacite: homme ? 0.55 : adn.age > 45 || adn.age < 14 ? 0.65 : 0.85 }), { ombre: false, ordre: 4 });
    // L'intérieur de la bouche est à l'ombre : un peu de lumière propre garde des dents claires.
    const bouche = async (n, rugosite, lueur) => {
      const map = await texture(`visage/${n}.webp`, { couleur: true });
      return new THREE.MeshPhysicalMaterial({ map, emissiveMap: map, emissive: lueur, roughness: rugosite, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    };
    await surVisage('dents', garderobe.visage.dents, await bouche('dents', 0.3, '#5c5248'), { ombre: false });
    await surVisage('langue', garderobe.visage.langue, await bouche('langue', 0.45, '#0c0605'), { ombre: false });

    this.poilsCourts(geo);
    await this.coiffer();
    this.visage = new Visage(corps, neutre, geo, fixes);
    this.visage.exprimer(adn.expression || 'neutre');
    this.visage.maj(0);
    this.tenue = tenue;
    return this;
  }

  /** Barbe et cheveux ras : couches de poils qui partagent les sommets de la peau, donc ses expressions. */
  poilsCourts(peau) {
    const { adn } = this;
    const { corps } = this.paquet;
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
      for (let i = 0; i < ix.length; i += 3) if (m.array[ix[i] * 4 + canal] + m.array[ix[i + 1] * 4 + canal] + m.array[ix[i + 2] * 4 + canal] > 24) l.push(ix[i], ix[i + 1], ix[i + 2]);
      if (!l.length) return;
      g.setIndex(l);
      g.instanceCount = reglages.couches ?? 12;
      this.ajouter(nom, g, matierePoilsCourts({ zone: 'xyzw'[canal], ...reglages }), { ombre: false });
    };
    const b = adn.barbe;
    if (b?.longueur > 0) poser('barbe', 1, { couleur: grisonner(b.couleur || adn.cheveux.couleur, b.gris ?? adn.cheveux.gris ?? 0), longueur: b.longueur, densite: b.densite ?? 0.8, chute: 0.5, modele: b.style || 0, couches: b.longueur > 0.012 ? 18 : 12 });
    if (adn.cheveux.coupe === 'rase') poser('cheveux', 2, { couleur: grisonner(adn.cheveux.couleur, adn.cheveux.gris), longueur: adn.cheveux.longueur ?? 0.004, densite: 1, chute: 0.15, couches: 8 });
  }

  async coiffer() {
    const { corps, garderobe } = this.paquet;
    const { coupe, couleur, gris, meches } = this.adn.cheveux;
    if (!coupe || coupe === 'chauve' || coupe === 'rase') return;
    const piece = garderobe.cheveux[coupe];
    if (!piece) throw new Error(`Coupe inconnue : ${coupe}. Choix : ${Object.keys(garderobe.cheveux).join(', ')}, rase, chauve`);
    const q = ajuster(piece, this.neutre);
    const tete = this.sq.joints.Head.clone().lerp(this.sq.joints.sommet, 0.45);
    // Les mèches sont des feuilles : on les éclaire comme un volume arrondi, pas comme des facettes.
    const retoucher = (qq, n) => {
      const v = V();
      const o = V();
      for (let i = 0; i < n.length; i += 3) {
        v.set(qq[i], qq[i + 1], qq[i + 2]).sub(tete);
        if (v.y < 0) v.y *= 0.15;
        v.normalize();
        // Pondérer par l'alignement évite tout saut là où une mèche se présente par la tranche.
        o.set(n[i], n[i + 1], n[i + 2]);
        o.multiplyScalar(o.dot(v)).lerp(v, 0.6).normalize().toArray(n, i);
      }
    };
    const ouverture = { carre: [0.86, 0.045], meche: [0.86, 0.045], carreAsymetrique: [0.6, 0.095], tresse: [0.55, 0.06] }[coupe];
    if (ouverture) this.degagerRegard(q, piece, ...ouverture);
    // Les reflets s'étirent en travers des mèches, qui partent toutes du sommet du crâne.
    const epi = this.sq.joints.sommet.clone().add({ x: 0, y: 0.01, z: -0.025 });
    const tangentes = (qq, n) => {
      const t = new Float32Array(qq.length);
      const d = V();
      const o = V();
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
    const caches = this.chapeau ? this.aplatir(qf, this.chapeau) : null;
    const [g] = geometriesPiece(fin?.piece ?? piece, qf, corps.peau, { retoucher, tangentes, garder: caches && ((i) => !caches[i]) });
    const { coeur, pointes, uniformes } = await matiereCheveux(coupe, couleur, { gris, meches });
    this.ajouter('cheveux', g, coeur);
    this.ajouter('cheveux', g, pointes, { ombre: false, ordre: 6 });
    this.uniformesCheveux = uniformes;
  }

  /**
   * Dégage le regard : ouvre la chevelure devant le visage en faisant glisser les mèches autour de la tête,
   * de la raie jusqu'à la tempe. Les mèches gardent leur distance au crâne et leur ordre : rien ne se déchire.
   */
  degagerRegard(q, piece, ouverture = 0.86, depart = 0.045) {
    const { eye_l: oeil, sommet } = this.sq.joints;
    const e = (sommet.y - oeil.y) / 0.112;
    const [A, B] = [0.078 * e, 0.1 * e];
    const cz = oeil.z - 0.085 * e;
    const n = q.length / 3;
    const angle = new Float32Array(n);
    const rayon = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const [x, z] = [q[i * 3] / A, (q[i * 3 + 2] - cz) / B];
      angle[i] = Math.atan2(x, z);
      rayon[i] = Math.hypot(x, z);
    }
    // Niveau par niveau, l'intervalle sans cheveux le plus large devant le visage.
    const [bas, haut, N] = [oeil.y - 0.16 * e, oeil.y + 0.11 * e, 54];
    const y = (k) => bas + ((haut - bas) * k) / N;
    const gauche = new Float32Array(N + 1);
    const droite = new Float32Array(N + 1);
    const large = 1.75;
    const tri = piece.panneaux.flatMap((p) => [...p.index]).map((i) => piece.sommet[i]);
    for (let k = 0; k <= N; k++) {
      const coupes = [];
      for (let i = 0; i < tri.length; i += 3) {
        const t = [tri[i], tri[i + 1], tri[i + 2]];
        if (t.some((v) => Math.abs(angle[v]) > 2.6)) continue;
        const h = t.map((v) => q[v * 3 + 1] - y(k));
        if (Math.min(...h) > 0 || Math.max(...h) < 0) continue;
        const l = [];
        for (let j = 0; j < 3; j++) {
          const [u, v] = [h[j], h[(j + 1) % 3]];
          if (u * v <= 0 && u !== v) l.push(angle[t[j]] + ((angle[t[(j + 1) % 3]] - angle[t[j]]) * u) / (u - v));
        }
        if (l.length > 1) coupes.push([Math.min(...l), Math.max(...l)]);
      }
      coupes.sort((a, b) => a[0] - b[0]);
      let fin = -large;
      let mieux = [0, 0];
      for (const [a, b] of [...coupes, [large, large]]) {
        const [u, v] = [Math.max(fin, -large), Math.min(a, large)];
        // On préfère l'ouverture la plus proche du centre du visage.
        if (v - u > mieux[1] - mieux[0] && u < 0.7 && v > -0.7) mieux = [u, v];
        fin = Math.max(fin, b);
      }
      [gauche[k], droite[k]] = mieux;
    }
    for (const t of [gauche, droite]) for (let p = 0; p < 3; p++) for (let k = 1, a = t[0]; k < N; k++) [a, t[k]] = [t[k], (a + 2 * t[k] + t[k + 1]) / 4];
    let raie = N;
    while (raie > 0 && droite[raie] - gauche[raie] < 0.12) raie--;
    const sommetRaie = Math.max(y(raie), oeil.y + depart * e);
    const doux = THREE.MathUtils.smoothstep;
    for (let i = 0; i < n; i++) {
      const h = q[i * 3 + 1];
      if (Math.abs(angle[i]) >= large || h > sommetRaie) continue;
      const k = Math.min(N - 1e-3, Math.max(0, ((h - bas) / (haut - bas)) * N));
      const f = Math.floor(k);
      const [a, b] = [gauche[f] + (gauche[f + 1] - gauche[f]) * (k - f), droite[f] + (droite[f + 1] - droite[f]) * (k - f)];
      const vise = ouverture * (1 - doux(h, oeil.y + 0.012 * e, sommetRaie));
      const [na, nb] = [Math.min(a, -vise), Math.max(b, vise)];
      const phi = angle[i];
      const p = phi > (a + b) / 2 ? nb + ((phi - b) * (large - nb)) / Math.max(0.05, large - b) : na + ((phi - a) * (large + na)) / Math.max(0.05, large + a);
      q[i * 3] = Math.sin(p) * rayon[i] * A;
      q[i * 3 + 2] = cz + Math.cos(p) * rayon[i] * B;
    }
  }

  /**
   * Sous un chapeau, la chevelure rentre dans la coiffe. Renvoie les sommets cachés par le chapeau,
   * qu'il est inutile de dessiner. q est modifié sur place.
   */
  aplatir(q, chapeau) {
    const cz = this.sq.joints.eye_l.z - 0.085;
    const n = 16;
    const secteur = (x, z) => ((Math.atan2(x, z - cz) / (2 * Math.PI) + 1) % 1) * n;
    // Entrée de la coiffe, secteur par secteur : le point le plus proche de l'axe, au ras du bord.
    const points = Array.from({ length: n }, () => []);
    for (let i = 0; i < chapeau.length; i += 3) points[Math.round(secteur(chapeau[i], chapeau[i + 2])) % n].push([Math.hypot(chapeau[i], chapeau[i + 2] - cz), chapeau[i + 1]]);
    const entree = points.map((l) => {
      const bas = Math.min(...l.map((p) => p[1]));
      return l.filter((p) => p[1] < bas + 0.022).sort((a, b) => a[0] - b[0])[0] || [0.08, chapeau[1]];
    });
    const caches = new Uint8Array(q.length / 3);
    for (let i = 0; i < q.length; i += 3) {
      const s = secteur(q[i], q[i + 2]);
      const [a, b] = [entree[Math.floor(s) % n], entree[Math.ceil(s) % n]];
      const f = s - Math.floor(s);
      const [r, y] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      if (q[i + 1] > y + 0.004) caches[i / 3] = 1;
      const t = THREE.MathUtils.smoothstep(q[i + 1], y - 0.028, y - 0.001);
      const l = Math.hypot(q[i], q[i + 2] - cz) || 1e-6;
      const k = 1 + (Math.min(1, (r - 0.003) / l) - 1) * t;
      q[i] *= k;
      q[i + 2] = cz + (q[i + 2] - cz) * k;
    }
    return caches;
  }

  async habiller(tenue) {
    const { corps, garderobe, images } = this.paquet;
    const { neutre } = this;
    const portees = [];
    const familles = { bas: 'bas', haut: 'hauts', chaussures: 'chaussures', couvreChef: 'couvreChefs' };
    for (const [place, famille] of Object.entries(familles)) {
      const choix = tenue?.[place];
      if (!choix) continue;
      const piece = garderobe[famille][choix.piece];
      if (!piece) throw new Error(`Pièce inconnue : ${choix.piece}. Choix : ${Object.keys(garderobe[famille]).join(', ')}`);
      portees.push({ place, piece, choix, q: ajuster(piece, neutre) });
    }
    const trouver = (p) => portees.find((x) => x.place === p);
    const [bas, haut, pieds] = ['bas', 'haut', 'chaussures'].map(trouver);
    if (bas && haut) {
      // La chemise se porte rentrée dans le pantalon ; tous les autres hauts passent par-dessus.
      if (haut.choix.piece === 'chemise') superposer(bas, haut, 0.0035);
      else {
        bas.couverts = rentrer(bas, haut);
        superposer(haut, bas, 0.004);
      }
    }
    if (bas && pieds) superposer(bas, pieds, 0.004);
    const uniformes = [];
    for (const x of portees) {
      const { piece, choix, q } = x;
      if (!piece.atelier) piece.atelier = ajuster(piece, corps.sommets);
      const coupe = choix.coupe || null;
      if (coupe) x.garder = (p, v) => p[v * 3 + 1] > (coupe.bas ?? -9) + 0.012 && Math.abs(p[v * 3]) < (coupe.bras ?? 9) - 0.012;
      const { couverts } = x;
      const garder =
        coupe || couverts
          ? (s) => !couverts?.[s] && (!coupe || (piece.atelier[s * 3 + 1] >= (coupe.bas ?? -9) && Math.abs(piece.atelier[s * 3]) <= (coupe.bras ?? 9)))
          : null;
      const geometries = geometriesPiece(piece, q, corps.peau, { garder });
      const at = new Float32Array(piece.sommet.length * 3);
      piece.sommet.forEach((s, i) => at.set(piece.atelier.subarray(s * 3, s * 3 + 3), i * 3));
      const attribut = new THREE.BufferAttribute(at, 3);
      const infos = images.tissus[piece.tissu] || {};
      for (const g of geometries) {
        g.setAttribute('atelier', attribut);
        const t = choix.teintes?.[g.userData.panneau] || choix;
        const m = await matiereTissu({ tissu: piece.tissu, matiere: t.matiere || g.userData.matiere, couleur: t.couleur || '#6b7280', accent: t.accent, fonce: t.fonce, relief: !!infos.relief, ombre: !!infos.ombre, coupe });
        uniformes.push(m.userData.uniformes);
        this.ajouter(x.place, g, m);
      }
    }
    this.uniformesTissus = uniformes;
    this.chapeau = trouver('couvreChef')?.q ?? null;
    return portees;
  }

  /** Change de tenue sans toucher au personnage : il garde son geste, ses prises et son expression. */
  async vetir(tenue) {
    const muscles = this.visage?.cible;
    await this.construire(tenue);
    if (muscles) this.visage.exprimer(muscles);
    // Les semelles ont changé d'épaisseur : on repose les pieds au sol.
    if (this.geste) Object.assign(this.geste, this.contact(this.geste.clip));
    return this;
  }

  /** 0 = sec, 1 = trempé (pluie, chute à l'eau). */
  mouiller(v) {
    for (const u of this.uniformesTissus || []) u.uMouille.value = v;
    for (const m of this.mailles.get('peau') || []) m.material.userData.uniformes.uMouille.value = v * 0.8;
  }

  exprimer(expression, intensite) {
    this.visage?.exprimer(expression, intensite);
  }

  /** Lance un geste de la base ou une pose du livre, en fondu avec le précédent. */
  jouer(nom, { fondu = 0.35, vitesse = 1, boucle = null, debut = 0 } = {}) {
    if (this.geste?.nom === nom) return this.geste.action;
    const { corps, gestes } = this.paquet;
    const clip = POSES[nom] ? clipPose(corps.os, nom, this.sq.echelle) : clipGeste(gestes, nom, this.sq.echelle, corps.os);
    const action = this.melangeur.clipAction(clip);
    const enBoucle = boucle ?? clip.userData.boucle;
    action.reset();
    action.setLoop(enBoucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    action.clampWhenFinished = !enBoucle;
    action.timeScale = vitesse;
    action.time = debut;
    action.play();
    if (this.geste && fondu > 0) this.geste.action.crossFadeTo(action, fondu, false);
    else if (this.geste) this.geste.action.stop();
    this.geste = { nom, action, clip, ...this.contact(clip) };
    if (fondu === 0) this.solActuel = this.geste.sol;
    this.enCours = [...(fondu > 0 ? this.enCours || [] : []), this.geste];
    if (POSES[nom]?.expression) this.exprimer(POSES[nom].expression);
    return action;
  }

  /** Vitesse naturelle du geste en cours, en m/s : de quoi faire avancer le personnage, ou défiler le décor, sans glisser. */
  get vitesse() {
    return (this.geste?.clip.userData.vitesse || 0) * (this.geste?.action.timeScale ?? 1);
  }

  /** Points de la peau et des semelles qui servent à mesurer les contacts. */
  temoins() {
    if (this.points) return this.points;
    const l = [];
    for (const [nom, pas] of [['peau', 5], ['chaussures', 3], ['bas', 6]]) {
      const g = this.mailles.get(nom)?.[0]?.geometry;
      if (!g) continue;
      const { position: p, skinIndex: o, skinWeight: w } = g.attributes;
      for (let i = 0; i < p.count; i += pas) l.push({ x: p.getX(i), y: p.getY(i), z: p.getZ(i), o: [o.getX(i), o.getY(i), o.getZ(i), o.getW(i)], w: [w.getX(i), w.getY(i), w.getZ(i), w.getW(i)] });
    }
    const nos = indexOs(this.paquet.corps);
    const assise = new Set(['pelvis', 'thigh_l', 'thigh_r'].map((n) => nos.get(n)));
    for (const t of l) t.assise = assise.has(t.o[t.w.indexOf(Math.max(...t.w))]);
    this.points = l;
    return l;
  }

  /** Hauteurs les plus basses, dans la pose courante : tout le corps, et seulement les fesses et les cuisses. */
  pointsBas() {
    this.sq.racine.updateWorldMatrix(true, true);
    const inverse = new THREE.Matrix4().copy(this.objet.matrixWorld).invert();
    const m = new THREE.Matrix4();
    const lignes = this.sq.squelette.bones.map((b, i) => {
      m.multiplyMatrices(inverse, b.matrixWorld).multiply(this.sq.squelette.boneInverses[i]);
      return [m.elements[1], m.elements[5], m.elements[9], m.elements[13]];
    });
    let bas = Infinity;
    let assise = Infinity;
    for (const t of this.temoins()) {
      let y = 0;
      for (let k = 0; k < 4; k++) {
        if (!t.w[k]) continue;
        const l = lignes[t.o[k]];
        y += t.w[k] * (l[0] * t.x + l[1] * t.y + l[2] * t.z + l[3]);
      }
      if (y < bas) bas = y;
      if (t.assise && y < assise) assise = y;
    }
    return { bas, assise };
  }

  /**
   * Pose le geste sur le sol : les proportions changent d'un personnage à l'autre, pas les rotations.
   * sol : décalage vertical à appliquer ; assise : hauteur du siège qui convient à ce geste.
   */
  contact(clip) {
    this.contacts ??= new Map();
    if (this.contacts.has(clip.name)) return this.contacts.get(clip.name);
    const essai = new THREE.AnimationMixer(this.objet);
    const etat = [...this.os.values()].map((b) => [b, b.position.clone(), b.quaternion.clone()]);
    for (const [b] of etat) {
      b.position.copy(b.userData.repos.p);
      b.quaternion.copy(b.userData.repos.q);
    }
    essai.clipAction(clip.clone()).play();
    const n = clip.userData.pose ? 0 : 10;
    let bas = Infinity;
    let assise = Infinity;
    for (let k = 0; k <= n; k++) {
      essai.setTime(n ? (clip.duration * k) / (n + 0.001) : 0);
      const r = this.pointsBas();
      bas = Math.min(bas, r.bas);
      assise = Math.min(assise, r.assise);
    }
    essai.stopAllAction();
    essai.uncacheRoot(this.objet);
    for (const [b, p, q] of etat) {
      b.position.copy(p);
      b.quaternion.copy(q);
    }
    // Un geste en l'air ou dans l'eau garde sa hauteur.
    const sol = clip.userData.pose || Math.abs(bas) < 0.16 ? -bas : 0;
    const r = { sol, assise: assise + sol };
    this.contacts.set(clip.name, r);
    return r;
  }

  /** Regarde un point du monde (yeux, puis tête) ; null pour regarder devant soi. */
  regarder(point, { tete = 0.6 } = {}) {
    this.cible = point ? { point: point.clone ? point : V().fromArray(point), tete } : null;
  }

  /** Orientation d'un os de la base au repos (bras écartés). */
  repos(nom) {
    return this.base.get(nom).q.clone();
  }

  /** Garde une main (l, r) sur un objet ou un point : voir contacts.js. Ex. saisir('r', { objet: volant, p: [0.18, 0, 0], doigts: [0, 1, 0], paume: [-1, 0, 0] }). */
  saisir(cote, cible) {
    this.prises[cote] = cible;
  }

  /** Pose un pied (l, r) sur un objet ou un point. */
  appuyer(cote, cible) {
    this.prises[`pied_${cote}`] = cible;
  }

  /** Libère une main, un pied, ou tout. */
  lacher(quoi = null) {
    if (quoi) delete this.prises[quoi];
    else this.prises = {};
  }

  appliquerContacts() {
    const poses = [];
    for (const g of this.enCours || []) {
      const vise = POSES[g.nom]?.vise;
      const force = g.action.getEffectiveWeight();
      if (vise && force > 0.01) for (const [c, v] of Object.entries(vise)) poses.push([c, v, force]);
    }
    this.enCours = (this.enCours || []).filter((g) => g === this.geste || g.action.getEffectiveWeight() > 0.01);
    const prises = Object.entries(this.prises);
    if (!poses.length && !prises.length) return;
    this.sq.racine.updateWorldMatrix(true, true);
    for (const [c, v, force] of poses) if (!this.prises[c]) poserMain(this, c, v, force);
    for (const [c, v] of prises) {
      if (c.startsWith('pied_')) poserPied(this, c.slice(-1), v);
      else poserMain(this, c, v);
    }
  }

  /** Attache un accessoire à un os : lea.tenir(tasse, 'hand_r'). */
  tenir(objet, os = 'hand_r') {
    this.os.get(os).add(objet);
    return objet;
  }

  maj(t, dt = 1 / 60) {
    // Le mélangeur ne réécrit que ce qui change : on lui rend les os tels qu'il les avait laissés.
    this.avant ??= ['root', 'spine_03', 'neck_01', 'Head', 'clavicle_l', 'clavicle_r', ...['l', 'r'].flatMap((c) => [`upperarm_${c}`, `lowerarm_${c}`, `hand_${c}`])].map((n) => ({ b: this.os.get(n), p: V(), q: new THREE.Quaternion(), pret: false }));
    for (const a of this.avant)
      if (a.pret) {
        a.b.position.copy(a.p);
        a.b.quaternion.copy(a.q);
      }
    this.melangeur.update(dt);
    for (const a of this.avant) {
      a.p.copy(a.b.position);
      a.q.copy(a.b.quaternion);
      a.pret = true;
    }
    const g = this.geste;
    if (g) {
      this.solActuel = this.solActuel === undefined ? g.sol : this.solActuel + (g.sol - this.solActuel) * Math.min(1, dt * 8);
      this.sq.racine.position.y += this.solActuel;
    }
    const s = this.graine;
    if (this.vivant) {
      // Respiration.
      const souffle = Math.sin((t * Math.PI * 2) / 3.8 + s) * 0.011 * this.vivant;
      this.os.get('spine_03').rotateX(-souffle);
      this.os.get('neck_01').rotateX(souffle * 0.8);
      for (const c of ['l', 'r']) this.os.get(`clavicle_${c}`).rotateZ((c === 'l' ? 1 : -1) * souffle * 0.8);
    }
    this.majRegard(t, dt);
    this.appliquerContacts();
    // Clignement : intervalles irréguliers, deux fois de suite de temps en temps.
    let ferme = 0;
    if (this.vivant) {
      const k = Math.floor((t + s) / 3.1);
      const depart = 0.3 + hasard(k + s) * 2.2;
      const x = (t + s) % 3.1;
      for (const d of hasard(k * 3 + s) > 0.8 ? [depart, depart + 0.32] : [depart]) {
        const e = x - d;
        if (e > 0 && e < 0.17) ferme = Math.max(ferme, e < 0.06 ? e / 0.06 : 1 - (e - 0.06) / 0.11);
      }
    }
    this.visage?.maj(dt, ferme ? { 'paupiereG.fermee': ferme, 'paupiereD.fermee': ferme } : {});
  }

  majRegard(t, dt) {
    const tete = this.os.get('Head');
    let lacet = 0;
    let tangage = 0;
    let part = 0;
    if (this.cible) {
      this.objet.updateWorldMatrix(true, false);
      this.sq.racine.updateWorldMatrix(false, true);
      const v = tete.worldToLocal(this.cible.point.clone());
      const oeil = this.sq.joints.eye_l.y - this.sq.joints.Head.y;
      v.y -= oeil;
      lacet = Math.atan2(v.x, v.z);
      tangage = -Math.atan2(v.y, Math.hypot(v.x, v.z));
      part = this.cible.tete;
      if (Math.abs(lacet) > 1.9) lacet = part = 0;
    }
    const f = dt > 0 ? 1 - Math.exp(-dt * 6) : 1;
    this.vue ??= { x: 0, y: 0, tx: 0, ty: 0 };
    const borne = THREE.MathUtils.clamp;
    this.vue.ty += (borne(lacet * part, -0.9, 0.9) - this.vue.ty) * f;
    this.vue.tx += (borne(tangage * part, -0.5, 0.5) - this.vue.tx) * f;
    if (Math.abs(this.vue.ty) + Math.abs(this.vue.tx) > 1e-4) {
      this.os.get('neck_01').rotateY(this.vue.ty * 0.4).rotateX(this.vue.tx * 0.35);
      tete.rotateY(this.vue.ty * 0.6).rotateX(this.vue.tx * 0.65);
    }
    // Petites saccades : un regard parfaitement fixe paraît mort.
    const k = Math.floor((t + this.graine) / 0.9);
    const sx = (hasard(k) - 0.5) * 0.05 * this.vivant;
    const sy = (hasard(k + 50) - 0.5) * 0.11 * this.vivant;
    this.vue.y = borne(lacet - this.vue.ty, -0.5, 0.5) + sy;
    this.vue.x = borne(tangage - this.vue.tx, -0.3, 0.3) + sx;
    for (const c of ['l', 'r']) this.os.get(`eye_${c}`).rotation.set(this.vue.x, this.vue.y, 0);
  }

  vider() {
    for (const l of this.mailles.values())
      for (const m of l) {
        m.removeFromParent();
        m.geometry.dispose();
        m.material.dispose();
      }
    this.mailles.clear();
    this.points = null;
    this.contacts = null;
  }

  detruire() {
    this.melangeur.stopAllAction();
    this.vider();
    this.objet.removeFromParent();
    this.sq.squelette.dispose();
  }
}

/** Crée un personnage à partir de son ADN. tenue : remplace celle de l'ADN ; geste : pose de départ. */
export async function creerPersonnage(adn, { tenue = adn.tenue, geste = 'debout' } = {}) {
  const paquet = await chargerPaquet();
  const p = new Personnage(paquet, adn);
  await p.construire(tenue);
  p.jouer(geste, { fondu: 0 });
  p.maj(0, 0);
  return p;
}
