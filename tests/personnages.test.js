import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { creerAdn, decrire, retoucher, TRANCHES, verifierAdn } from '../src/personnages/adn.js';
import { ajuster, geometrieCorps } from '../src/personnages/habillage.js';
import { modeler } from '../src/personnages/corps.js';
import { creerSquelette } from '../src/personnages/squelette.js';
import { ornementsMonat, paupieresMonat, yeuxMonat } from '../src/personnages/monat.js';
import { KitPeinture } from '../src/styles/peinture/kit.js';
import { POSES } from '../src/personnages/poses.js';
import { EXPRESSIONS, Visage } from '../src/personnages/visage.js';
import { Personnage } from '../src/personnages/personnage.js';
import { auMoment, convoquer, PERSONNAGES } from '../src/histoire/personnages.js';
import { chargerCorps } from './outils.js';

const graines = Array.from({ length: 150 }, (_, i) => `essai-${i}`);
const paquet = await chargerCorps();
const { corps, garderobe } = paquet;
const stature = (p) => {
  const y = corps.affichage.de.reduce(([a, b], s) => [Math.min(a, p[s * 3 + 1]), Math.max(b, p[s * 3 + 1])], [9, -9]);
  return y[1] - y[0];
};

test('une graine redonne toujours la même personne, deux graines jamais la même', () => {
  assert.deepEqual(creerAdn('lomira-482'), creerAdn('lomira-482'));
  assert.equal(new Set(graines.map((g) => JSON.stringify(creerAdn(g)))).size, graines.length);
});

test('tous les personnages tirés au sort sont valides et décrits', () => {
  for (const g of graines) {
    const adn = creerAdn(g);
    assert.deepEqual(verifierAdn(adn, corps), [], g);
    assert.ok(decrire(adn).length > 20);
    assert.ok(adn.tenue.haut && adn.tenue.chaussures, `${g} n’est pas habillé`);
    if (adn.age < 16) assert.ok(!(adn.barbe?.longueur > 0), `${g} : barbe à ${adn.age} ans`);
  }
});

test('le genre et l’âge demandés sont respectés', () => {
  for (const [nom, { ages }] of Object.entries(TRANCHES))
    for (const genre of ['f', 'h']) {
      const adn = creerAdn('graine', { genre, tranche: nom });
      assert.equal(adn.genre, genre === 'h' ? 1 : 0);
      assert.ok(adn.age >= ages[0] && adn.age <= ages[1]);
    }
});

test('une fiche abîmée est refusée avec une explication', () => {
  const adn = creerAdn('lomira-482');
  assert.ok(verifierAdn({}).length);
  assert.ok(verifierAdn({ ...adn, age: 'vieux' }).length);
  assert.ok(verifierAdn(retoucher(adn, { 'cheveux.coupe': 'inconnue' })).length);
});

test('retoucher ne modifie jamais la fiche d’origine', () => {
  const adn = creerAdn('lomira-482');
  const avant = structuredClone(adn);
  const plus = retoucher(adn, { 'cheveux.couleur': '#ffffff', age: 50 });
  assert.deepEqual(adn, avant);
  assert.equal(plus.age, 50);
});

test('les tailles suivent la croissance réelle', () => {
  const adn = creerAdn('taille', { genre: 'f', tranche: 'jeune' });
  const tailles = [6, 10, 14, 30].map((age) => stature(modeler(corps, { ...adn, age, taille: 0.5 })));
  for (let i = 1; i < tailles.length; i++) assert.ok(tailles[i] > tailles[i - 1], tailles.join(', '));
  assert.ok(tailles[0] > 1.02 && tailles[0] < 1.3, `6 ans : ${tailles[0]} m`);
  assert.ok(tailles[3] > 1.5 && tailles[3] < 1.8, `30 ans : ${tailles[3]} m`);
});

test('corps, squelette et vêtements restent des nombres pour toutes les morphologies', () => {
  for (const g of graines.slice(0, 24)) {
    const p = modeler(corps, creerAdn(g));
    assert.ok(p.every(Number.isFinite), g);
    const sq = creerSquelette(corps, p);
    assert.equal(sq.squelette.bones.length, 67);
    for (const os of sq.squelette.bones) assert.ok(Number.isFinite(os.position.lengthSq()), `${g} : ${os.name}`);
    for (const piece of Object.values(garderobe.visage)) assert.ok(ajuster(piece, p).every(Number.isFinite));
  }
});

test('aucun vêtement n’efface un morceau de main', () => {
  const doigt = (v) =>
    [0, 1, 2, 3].reduce((n, k) => n + (/^(thumb|index|middle|ring|pinky)_/.test(corps.os[corps.peau.os[v * 4 + k]]?.nom) ? corps.peau.poids[v * 4 + k] : 0), 0) > 127;
  for (const [nom, piece] of [...Object.entries(garderobe.hauts), ...Object.entries(garderobe.bas)]) {
    const effaces = [...piece.caches].filter(doigt).length;
    assert.equal(effaces, 0, `${nom} : ${effaces} points de doigts seraient cachés`);
  }
});

test('poses et expressions n’utilisent que des os et des muscles qui existent', () => {
  const os = new Set(corps.os.map((o) => o.nom));
  for (const [nom, pose] of Object.entries(POSES)) for (const [k, v] of Object.entries(pose)) if (Array.isArray(v) && k !== 'bassin') assert.ok(os.has(k), `${nom} : ${k}`);
  for (const [nom, e] of Object.entries(EXPRESSIONS)) for (const muscle of Object.keys(e)) assert.ok(corps.expressions.table[muscle], `${nom} : ${muscle}`);
});

test('les gens ordinaires se tiennent droit, et un pied posé ne glisse pas', () => {
  const perso = new Personnage(paquet, creerAdn('debout-1', { genre: 'h', tranche: 'adulte' }));
  perso.vivant = 0;
  const place = (os) => new THREE.Vector3().setFromMatrixPosition(perso.os.get(os).matrixWorld);
  /** Le geste, soixante fois par seconde : ce que f mesure à chaque image. */
  const filmer = (geste, secondes, f) => {
    perso.jouer(geste, { fondu: 0 });
    return Array.from({ length: Math.round(secondes * 60) }, (_, k) => {
      perso.maj(k / 60, k ? 1 / 60 : 0);
      perso.objet.updateMatrixWorld(true);
      return f();
    });
  };
  const penche = () => {
    const d = place('neck_01').sub(place('pelvis'));
    return THREE.MathUtils.radToDeg(Math.atan2(d.z, d.y));
  };
  for (const geste of ['attente', 'discussion', 'interagir', 'marche', 'marcheDigne'])
    for (const angle of filmer(geste, 1.5, penche)) assert.ok(Math.abs(angle) < 12, `${geste} : buste penché de ${angle.toFixed(0)}°`);
  for (const geste of ['attente', 'discussion']) {
    const [debut, ...suite] = filmer(geste, 2, () => place('foot_l'));
    for (const p of suite) assert.ok(p.distanceTo(debut) < 0.01, `${geste} : le pied glisse`);
  }
  // En marchant, la plante du pied d'appui recule à la vitesse annoncée : c'est elle qui fait défiler le décor.
  const pas = filmer('marche', 3, () => [place('ball_l'), place('ball_r')]);
  const appui = ([g, d]) => (g.y < d.y ? 0 : 1);
  const reculs = pas.slice(1).flatMap((p, k) => (appui(p) === appui(pas[k]) ? (pas[k][appui(p)].z - p[appui(p)].z) * 60 : []));
  const moyenne = reculs.reduce((a, b) => a + b, 0) / reculs.length;
  assert.ok(Math.abs(moyenne - perso.vitesse) < 0.04, `le pied recule à ${moyenne.toFixed(2)} m/s pour ${perso.vitesse.toFixed(2)}`);
});

test('ranger une doublure n’efface rien de ce que les autres montrent encore', () => {
  const p = new Personnage(paquet, creerAdn('essai-1'));
  const peau = new THREE.BufferGeometry();
  for (const nom of ['position', 'normal', 'color', 'skinIndex']) peau.setAttribute(nom, new THREE.BufferAttribute(new Float32Array(corps.affichage.de.length * 3), 3));
  peau.setIndex([0, 1, 2]);
  p.ajouter('peau', peau, new THREE.MeshBasicMaterial());
  p.visage = new Visage(corps, p.neutre, peau, []);
  // Détruire une forme efface de la carte graphique tout ce qu'elle porte à cet instant.
  const effaces = new Set();
  const [a, b] = [p.doubler(), p.doubler()];
  const forme = (d) => d.mailles.get('peau')[0].geometry;
  const portes = (g) => [...Object.values(g.attributes), g.index];
  for (const d of [a, b]) forme(d).addEventListener('dispose', (e) => portes(e.target).forEach((x) => x && effaces.add(x)));
  const montres = portes(forme(b));
  a.detruire();
  assert.ok(effaces.size > 0, 'la doublure rangée rend sa propre peau');
  assert.deepEqual(
    montres.filter((x) => effaces.has(x)),
    [],
  );
  b.detruire();
  assert.ok(
    montres.every((x) => effaces.has(x)),
    'la dernière rend tout',
  );
});

test('la troupe de l’histoire : identifiants uniques, fiches et évolutions valides', () => {
  assert.equal(new Set(PERSONNAGES.map((p) => p.id)).size, PERSONNAGES.length);
  for (const p of PERSONNAGES) {
    assert.match(p.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(p.nom && p.role, `${p.id} : il manque le nom ou le rôle`);
    assert.deepEqual(verifierAdn(p.adn, corps), [], p.id);
    for (const e of p.evolutions || []) {
      assert.ok(e.depuis && e.pourquoi, `${p.id} : une évolution doit dire depuis quelle scène et pourquoi`);
      assert.deepEqual(verifierAdn(retoucher(p.adn, e.changements || {}), corps), [], `${p.id} depuis ${e.depuis}`);
    }
  }
});

test('Monat garde les gestes, la visée et les expressions de la base humaine', () => {
  const { adn } = convoquer('monat');
  const dormeur = convoquer('quatre-doigts').adn;
  assert.equal(dormeur.espece, 'quatreDoigts');
  assert.equal(adn.graine, dormeur.graine);
  assert.equal(adn.tenue.bas.piece, 'calecon');
  const m = new Personnage(paquet, adn);
  const humain = new Personnage(paquet, convoquer('triestin', 'ch03-s11').adn);
  assert.ok(Math.abs(m.taille - 2) < 0.001);
  assert.deepEqual([...m.os.keys()], [...humain.os.keys()]);
  const { eye_l, eye_r, sommet, Head } = m.sq.joints;
  assert.ok(Math.abs(eye_l.distanceTo(eye_r) - 0.073) < 0.008, 'petites orbites de part et d’autre du sillon');
  assert.ok(Math.abs(Head.z - sommet.z) < 0.045, 'dôme à la verticale de la nuque');
  const arcs = new THREE.Group();
  const kit = new KitPeinture(arcs, 'monat');
  ornementsMonat(kit);
  kit.fin();
  const boite = new THREE.Box3().setFromObject(arcs);
  for (const x of [boite.max.x, -boite.min.x]) assert.ok(x > 0.23 && x < 0.25, 'arcs extérieurs aux oreilles');
  assert.ok(boite.min.y > -0.14 && boite.min.y < -0.12 && boite.max.y > 0.07, 'les sourcils s’arrêtent à hauteur du menton');
  m.greffer(arcs, eye_l.clone().lerp(eye_r, 0.5).toArray());
  assert.equal(arcs.parent, m.os.get('Head'));
  for (const a of [m, humain]) {
    const peau = geometrieCorps(corps, a.neutre);
    a.ajouter('peau', peau, new THREE.MeshBasicMaterial());
    a.visage = new Visage(corps, a.neutre, peau, []);
    a.jouer('debout', { fondu: 0 });
    a.maj(0, 0);
    a.objet.updateMatrixWorld(true);
  }
  yeuxMonat(m, new THREE.MeshBasicMaterial());
  m.visage.ajusterPaupieres = paupieresMonat(corps, m.neutre, m.sq.joints);
  for (const [i, oeil] of m.mailles.get('yeux').entries()) {
    const os = m.sq.squelette.bones[oeil.geometry.attributes.skinIndex.getX(0)];
    assert.equal(os.name, i === 0 ? 'eye_l' : 'eye_r');
  }
  // Les deux bords de la paupière au milieu de l'œil gauche.
  const ouverture = () => m.visage.p[6784 * 3 + 1] - m.visage.p[7760 * 3 + 1];
  const auRepos = m.neutre[6784 * 3 + 1] - m.neutre[7760 * 3 + 1];
  assert.ok(auRepos > 0.008 && auRepos < 0.013, 'ouverture en amande');
  assert.ok(ouverture() > 0.006);
  m.exprimer('sommeil');
  m.visage.maj(0);
  assert.ok(Math.abs(ouverture()) < 0.002, 'les paupières se rejoignent');
  humain.objet.position.z = 1.4;
  humain.objet.updateMatrixWorld(true);
  m.regarder(humain);
  const place = (nom) => m.os.get(nom).getWorldPosition(new THREE.Vector3());
  for (const geste of ['debout', 'marche', 'discussion', 'attable']) {
    m.jouer(geste, { fondu: 0 });
    m.exprimer('sourireDents');
    for (let i = 0; i < 12; i++) {
      m.maj(i / 12, 1 / 12);
      m.objet.updateMatrixWorld(true);
      for (const os of m.os.values()) assert.ok(os.matrixWorld.elements.every(Number.isFinite), geste + ' ' + os.name);
    }
    assert.ok(m.vise().distanceTo(humain.os.get('eye_l').getWorldPosition(new THREE.Vector3())) < 0.05);
    assert.ok(m.visage.p.every(Number.isFinite));
    for (const cote of ['l', 'r']) {
      const longueur = (doigt) => place(doigt + '_01_' + cote).distanceTo(place(doigt + '_04_leaf_' + cote));
      assert.ok(longueur('pinky') < 0.01);
      for (const d of ['thumb', 'index', 'middle', 'ring']) assert.ok(longueur(d) > 0.025, d);
    }
  }
  m.detruire();
  humain.detruire();
});

test('une évolution agit à partir de sa scène, jamais avant', () => {
  const troupe = [
    {
      id: 'lea',
      nom: 'Léa',
      role: 'exemple',
      adn: creerAdn('exemple', { genre: 'f', tranche: 'jeune' }),
      tenues: { ville: { haut: 'a' } },
      evolutions: [
        { depuis: 'ch01-s04', pourquoi: 'elle se coupe les cheveux', changements: { 'cheveux.coupe': 'carre' } },
        { depuis: 'ch02-s01', pourquoi: 'dix ans plus tard', changements: { age: 40 }, tenues: { ville: { haut: 'b' }, pluie: {} } },
      ],
    },
  ];
  const [avant, pendant, apres] = ['ch01-s03b', 'ch01-s04', 'ch03-s01'].map((s) => convoquer('lea', s, troupe));
  assert.deepEqual(avant.adn, troupe[0].adn);
  assert.deepEqual([pendant.adn.cheveux.coupe, pendant.adn.age], ['carre', troupe[0].adn.age]);
  assert.deepEqual([apres.adn.cheveux.coupe, apres.adn.age, apres.tenues.ville.haut], ['carre', 40, 'b']);
  assert.deepEqual(auMoment(troupe[0]).tenues, { ville: { haut: 'a' } });
  assert.throws(() => convoquer('inconnu', 'ch01-s01', troupe), /Troupe : lea/);
});
