# Recettes de mise en scène

Tout ce qui suit a été tourné et regardé : copier, puis changer les gens, le lieu, la lumière et les cadrages. Un test relit ces modèles à chaque `npm run verifier`.

## Un plan déjà tourné qui ressemble

Ouvrir le fichier de la scène dans `src/histoire/scenes/`, chercher le plan, reprendre sa construction. Ne jamais modifier la scène d'origine.

| Le texte demande                                    | Plan à ouvrir                                                         |
| --------------------------------------------------- | --------------------------------------------------------------------- |
| Quelqu'un au lit, un autre qui le tient             | `ch01-s01` : `etreinte`, `cri`                                        |
| Une porte qui s'ouvre, la lumière qui entre         | `ch01-s01` : `porte`                                                  |
| Une apparition immense, un animal                   | `ch01-s01` : `dromadaire`, `cimeterre`                                |
| Tenir une chose, toucher quelqu'un, donner, porter  | `npm run geste -- <mots>`, skill `/tenir-et-toucher`                  |
| Une main tendue vers quelqu'un, une main posée      | `ch01-s01` : `mort`, `etreinte`                                       |
| Attablé, une tasse entre les mains, la pluie dehors | `essai-matin` : `moyen`, `mains`                                      |
| Une ville, un port, une vue lointaine               | `ch01-s07` : `trieste`                                                |
| Un visage de tout près, un regard qui se décide     | `ch01-s02` : `yeux` ; `ch01-s10` : `agir`                             |
| Une main, des pieds, un détail du corps             | `ch01-s09` : `quatre`, `orteils` ; `ch01-s12` : `paume`               |
| Un cœur qui bat, un souffle, un choc, une douleur   | `ch01-s02` : `coeur` ; `ch01-s03` : `souffle` ; `ch01-s12` : `hanche` |
| Voir par les yeux du personnage                     | `ch01-s05` : `muscles`, `mains` ; `ch01-s07` : `rotations`            |
| Seul, minuscule, perdu                              | `ch01-s02` : `seul` ; `ch01-s07` : `ou`                               |
| Un souvenir, la même personne à un autre âge        | `ch01-s08` : `moque` ; `ch01-s07` : `trieste` ; `ch01-s05` : `vieux`  |
| Une comparaison qui devient une image               | `ch01-s04` : `broche` ; `ch01-s11` : `sirop` ; `ch01-s06` : `craque`  |
| Une foule à perte de vue, des rangées               | `ch01-s06` : `monde` ; `ch01-s04` : `rangees`                         |
| Nager, se débattre, pousser sur ses jambes          | `ch01-s11` : `crawl` ; `ch01-s03` : `bras` ; `ch01-s10` : `detente`   |
| Tomber, se raccrocher, freiner                      | `ch01-s12` : tous                                                     |
| Des gens ou des objets qui passent en file          | `ch01-s13` : `vitesse`, `colonne`                                     |
| Un livre, des objets sur une table                  | `ch01-s08` : `livres`                                                 |

## Dehors, et se parler

`lointain` avec `courbure: 3` entoure toute la scène : on tourne la caméra sans jamais voir le bord. Sa place : reculé en z de `largeur / 3`. La dune reverdie dépanne ; un pré, une plage ou une forêt que le livre décrit méritent leur asset (`/creer-asset`).

```js
import { creerAdn, retoucher } from '../../personnages/adn.js';

// taille va de 0 à 1 : deux graines au hasard donnent parfois un géant face à un enfant.
const LEA = retoucher(creerAdn('passant-3', { genre: 'f', tranche: 'adulte' }), { taille: 0.5 });
const PAUL = retoucher(creerAdn('passant-8', { genre: 'h', tranche: 'adulte' }), { taille: 0.5 });
/** Hauteur des yeux de quelqu'un debout. */
const yeux = (a) => a.taille * 0.93;

/** Un pré au bord d'un fleuve. relief : hauteur des bosses, en mètres. */
function pre(p, { relief = 0.35 } = {}) {
  p.ambiance('jour').fond('#cfdad6', ['#cfdad6', 14, 60]);
  p.lumiere({ depuis: [2.5, 4.5, 3.5], vers: [0, 1, 0], rayon: 2.6, carte: 2048 });
  p.poser('dune', { largeur: 30, profondeur: 18, relief, couleurs: ['#7f9450', '#6f8747', '#90a35a', '#5f783f', '#9aa763'] });
  p.poser('lointain', { pos: [0, -1.6, -26], largeur: 78, hauteur: 17, horizon: 0.26, courbure: 3, temps: 'jour' });
}

/** Deux personnes face à face, qui se regardent dans les yeux. */
async function faceAFace(p) {
  pre(p);
  const lea = await p.acteur(LEA, { geste: 'discussion', pos: [-0.6, 0, 0], rot: Math.PI / 2 });
  const paul = await p.acteur(PAUL, { geste: 'brasCroises', pos: [0.6, 0, 0], rot: -Math.PI / 2, expression: 'mefiance' });
  lea.regarder(paul);
  paul.regarder(lea);
  return { lea, paul };
}

/** Les deux ensemble. */
export async function deux(p) {
  await faceAFace(p);
  p.cadrer({ de: [0.2, 1.4, 3.6], vers: [0, 0.98, 0], focale: 37, derive: [0.12, 0, 0] });
}
// La caméra reste du même côté d'eux (ici z > 0) : Léa regarde toujours vers la droite de l'image, Paul vers la gauche.
export async function champ(p) {
  const { lea } = await faceAFace(p);
  p.cadrer({ de: [1.2, yeux(lea) + 0.08, 0.62], vers: [-0.42, yeux(lea) - 0.1, 0.08], focale: 50, derive: [0.03, 0, 0] });
}
export async function contrechamp(p) {
  const { paul } = await faceAFace(p);
  p.cadrer({ de: [-1.2, yeux(paul) - 0.02, 0.62], vers: [0.42, yeux(paul) - 0.1, 0.08], focale: 50, derive: [-0.03, 0, 0] });
}
```

## Marcher : le décor défile

Le marcheur reste au centre et avance sur place ; ce qui est proche recule à son allure (`a.vitesse`), ce qui est loin ne bouge pas. Même chose pour `footing`, `sprint`, une voiture ou un train, avec une vitesse à soi. Le motif se répète tous les `longueur` mètres : il doit remplir cette longueur. `cadence: 60` sur le plan.

```js
import * as THREE from 'three';
import { creerAdn } from '../../personnages/adn.js';
import { defiler } from '../../moteur/mouvement.js';

export async function promenade(p) {
  p.ambiance('matin').fond('#dfe3dc', ['#dfe3dc', 12, 50]);
  p.lumiere({ depuis: [4, 5, 3], vers: [0, 0.9, 0], rayon: 2.2 });
  const lui = await p.acteur(creerAdn('passant-8', { genre: 'h', tranche: 'adulte' }), { geste: 'marche' }); // il avance vers +Z
  const quai = new THREE.Group(); // tout ce qui file : le sol, les bittes, les arbres du chemin
  p.poser('quai', { dans: quai, pos: [-1.3, 0, 0], rot: -Math.PI / 2, largeur: 20, profondeur: 8, bittes: 4 });
  const avancer = defiler(p.scene, quai, { longueur: 20 });
  p.action((t) => avancer(t * lui.vitesse));
  p.poser('eau', { pos: [-14, -1.1, 0], largeur: 25, profondeur: 44, brosse: 3 });
  p.poser('lointain', { pos: [-27, -3, 0], rot: Math.PI / 2, largeur: 90, hauteur: 18, horizon: 0.3, temps: 'jour' });
  p.cadrer({ de: [4.4, 1.35, 1.1], vers: [0, 1, 0.15], focale: 40, derive: [0, 0.05, 0.3] });
}
```

## Descendre un fleuve en canoë

L'eau de l'asset file vers +x : le canoë regarde donc vers -x. La pale passe dehors, les deux mains suivent la pagaie.

```js
import * as THREE from 'three';
import { creerAdn, retoucher } from '../../personnages/adn.js';
import { prendre } from '../../personnages/prises.js';

export async function canoe(p, { vitesse = 1.4 } = {}) {
  p.ambiance('jour').fond('#cfdad6', ['#cfdad6', 14, 60]);
  p.lumiere({ depuis: [-2, 5, 4], vers: [0, 0.6, 0], rayon: 3, carte: 2048 });
  p.poser('lointain', { pos: [0, -1.4, -30], largeur: 90, hauteur: 20, horizon: 0.26, courbure: 3, temps: 'jour' });
  p.poser('eau', { largeur: 34, profondeur: 40, courant: vitesse, brosse: 2 });
  const barque = new THREE.Group(); // le canoë, la rameuse et sa pagaie tanguent ensemble
  barque.rotation.set(0, -Math.PI / 2, 0, 'YXZ');
  p.scene.add(barque);
  p.poser('canoe', { dans: barque, pos: [0, 0.02, 0], pagaie: false }); // plus bas, l'eau passerait dans la coque
  const lea = await p.acteur(retoucher(creerAdn('passant-3', { genre: 'f', tranche: 'adulte' }), { taille: 0.5 }), {
    geste: 'assisCanoe',
    dans: barque,
    pos: [0.14, 0, -0.75], // du côté où elle pagaie, et un peu tournée vers l'eau : sans cela, ses bras n'y arrivent pas
    rot: 0.12,
    assise: 0.32, // le banc
    expression: 'concentration',
  });
  const pagaie = p.poser('pagaie', { dans: barque });
  lea.saisir('r', prendre(pagaie, 'olive')); // la main du haut
  lea.saisir('l', prendre(pagaie, 'manche', { p: [0, 1.02, 0] })); // celle du bas
  p.action((t) => {
    barque.position.y = 0.012 * Math.sin(t * 1.7);
    barque.rotation.z = 0.02 * Math.sin(t * 1.1);
    const c = t * 2.6; // la pale entre devant, tire, sort derrière et revient : 2,4 secondes
    pagaie.position.set(0.8, -0.22 + 0.2 * Math.max(0, -Math.sin(c)), -0.4 + 0.2 * Math.cos(c));
    pagaie.rotation.set(-0.2 * Math.cos(c), 0, 0.42);
  });
  p.cadrer({ de: [1.4, 1.5, 4.6], vers: [-0.2, 0.55, 0], focale: 34, derive: [0.3, 0.05, 0] });
  // De face, plus près : { de: [-1.9, 1.15, 1.3], vers: [0.62, 0.7, 0.1], focale: 52 }
}
```

## Le soir, autour d'un feu

La lumière vient de devant, à hauteur du feu : juste au-dessus des flammes, elle laisserait les visages dans le noir.

```js
import { creerAdn, retoucher } from '../../personnages/adn.js';

export async function veillee(p) {
  p.ambiance({ lumiere: '#ffb978', ombre: '#23264f', penombre: 0.3 }).fond(['#2b2c4d', '#14142b'], ['#1c1d3a', 12, 60]);
  p.lumiere({ depuis: [0.25, 1.1, 1.5], vers: [0, 0.6, -0.7], rayon: 2.6 });
  p.poser('dune', { largeur: 22, profondeur: 16, relief: 0.3, couleurs: ['#5f6a44', '#525d3c', '#6d7550', '#48522f', '#78805a'] });
  p.poser('lointain', { pos: [0, -1.4, -26], largeur: 78, hauteur: 15, horizon: 0.3, courbure: 3, temps: 'nuit' });
  p.poser('feu', { pos: [0, 0, 0.35], largeur: 0.6, hauteur: 0.5 });
  const lea = await p.acteur(retoucher(creerAdn('passant-3', { genre: 'f', tranche: 'adulte' }), { taille: 0.5 }), {
    geste: 'genouxContreSoi',
    pos: [-1.05, 0, -0.45],
    rot: 0.95,
    expression: 'reverie',
  });
  const paul = await p.acteur(retoucher(creerAdn('passant-8', { genre: 'h', tranche: 'adulte' }), { taille: 0.5 }), { geste: 'assisSol', pos: [0.95, 0, -0.55], rot: -0.85 });
  lea.regarder([0, 0.4, 0.35]);
  paul.regarder([-1.05, 0.8, -0.45]);
  p.cadrer({ de: [0.5, 1.05, 3.5], vers: [0, 0.5, -0.3], focale: 40, derive: [0.2, 0.04, 0] });
}
```

## Des dizaines de gens debout

Jusqu'à huit personnes : `p.acteur`. Au-delà, les plus proches sont des acteurs, les autres une `Foule`, à plus de six mètres de la caméra : leurs yeux ne sont qu'un trait. Couchés et en suspens : `src/histoire/chambre.js`.

```js
import { creerAdn } from '../../personnages/adn.js';
import { Foule, modelerFoule } from '../../personnages/foule.js';
import { hasard } from '../../moteur/mouvement.js';

/** pre : le décor, voir plus haut ; presque plat, sinon les bosses cachent les jambes. */
export async function assemblee(p, pre) {
  pre(p, { relief: 0.06 });
  const gens = Array.from({ length: 8 }, (_, i) => ({
    adn: creerAdn(`foule-${i}`, { genre: i % 2 ? 'h' : 'f' }),
    pose: ['debout', 'mainsHanches', 'brasCroises', 'mainsDos'][i % 4],
  }));
  const modeles = await modelerFoule(gens);
  const [PX, PZ] = [1.5, 1.8]; // une personne au plus tous les 1,5 m sur 1,8 m
  const foule = new Foule(modeles, {
    debout: true,
    maille: [PX, 4, PZ],
    portee: 26,
    paliers: [9, 14, 20],
    // Numéro du modèle, ou -1 si la place est vide. Un seul étage (j = 0), quatre rangs, un quart de vides.
    qui: (i, j, k) => (j || k > -1 || k < -4 || Math.abs(i) > 6 || hasard(i * 13 + k * 101) < 0.25 ? -1 : Math.floor(hasard(i * 7 + k * 31, 2) * modeles.length)),
    place(i, j, k, t, s) {
      s[0] = (i + 0.6 * (hasard(i, k) - 0.5)) * PX;
      s[1] = 0; // le sol
      s[2] = (k + 0.6 * (hasard(k, i) - 0.5)) * PZ;
      s[3] = 0.9 * (hasard(i + 50, k) - 0.5); // où ils regardent : 0 vers nous, Math.PI de dos
    },
  });
  p.scene.add(foule.objet);
  p.action((t) => foule.maj(p.camera, t), { apres: true });
  p.surLiberer(() => foule.liberer());
  await p.acteur(creerAdn('passant-3', { genre: 'f', tranche: 'adulte' }), { geste: 'mainsHanches', pos: [-1.1, 0, 0.9], rot: 0.3 });
  p.cadrer({ de: [1.2, 1.75, 5.2], vers: [-0.3, 1.05, -3], focale: 32, derive: [0.3, 0.03, 0] });
}
```

## Un geste au milieu du plan

Un plan se relit en boucle : le geste part, tient, puis revient à son point de départ avant de recommencer.

```js
import { lisse } from '../../moteur/geo.js';

/** a : un acteur debout. Toutes les 7 secondes, il montre du doigt, puis laisse retomber son bras. */
export function montrer(p, a) {
  const D = 7;
  p.action((t) => {
    const v = lisse(0.8, 1.5, t % D) * (1 - lisse(4.5, 5.6, t % D));
    a.melanger({ debout: 1 - v, pointer: v });
    a.exprimer(v > 0.5 ? 'surprise' : 'neutre');
  });
}
```
