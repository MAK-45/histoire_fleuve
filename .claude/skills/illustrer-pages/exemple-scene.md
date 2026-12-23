# Une scène, pas à pas

Un modèle complet, à adapter. Dialogue, marche, canoë, veillée, foule, et l'index des plans déjà tournés : [recettes.md](recettes.md). Celui-ci tourne tel quel ; dans une vraie scène, quelqu'un de la troupe s'appelle par son identifiant, `p.acteur('triestin', …)`. Pour lire une scène du livre : `src/histoire/scenes/ch01-s01.js` (un intérieur, des acteurs qui se touchent) et `src/histoire/scenes/ch01-s08.js` (souvenirs, objets, foule).

```js
/** Chapitre 1, p. 12. Le départ : ce qui se passe, en une phrase. */
import { creerAdn } from '../../personnages/adn.js';

/** Le décor est le même pour tous les plans : mêmes objets, même place, même lumière. averse : où tombe la pluie, jamais devant l'objectif. */
function berge(p, { averse = -1 } = {}) {
  p.ambiance('pluie').fond('#8fa6ad', ['#8fa6ad', 6, 40]); // couleurs de la lumière ; brume : couleur, début, fin en mètres
  p.lumiere({ depuis: [-3, 5, 2], vers: [0, 0.8, 0], rayon: 4 });
  p.poser('lointain', { pos: [0, -1.4, -26], largeur: 78, hauteur: 17, horizon: 0.3, courbure: 3 }); // il entoure la scène : aucun plan n'en voit le bord
  p.poser('eau', { pos: [0, 0, 0], largeur: 26, profondeur: 22, courant: 0.3, brosse: 2 });
  p.poser('canoe', { pos: [0, 0.02, 0], rot: 1.1 }); // plus bas, l'eau passerait dans la coque
  p.poser('pluie', { pos: [0, 0, averse], zone: [10, 5], hauteur: 5 });
}

export default {
  titre: 'Le départ', // celui du livre s'il y en a un, sinon le nôtre, court
  rangs: [['large', 'visage']], // cases côte à côte sur ordinateur : chaque plan une fois, dans l'ordre
  plans: [
    {
      id: 'large', // nomme aussi la légende et la prise de vue debout
      nom: 'Plan d’ensemble',
      page: 12,
      format: 1.6,
      cadence: 60, // tout file, ici la pluie : à 30 images par seconde, elle saccaderait
      alt: 'Sous la pluie, une femme assise dans un canoë rouge, au milieu d’un fleuve gris.',
      async tourner(p) {
        berge(p);
        p.cadrer({ de: [2.6, 1.5, 4.2], vers: [0, 0.7, 0], focale: 32, derive: [0.2, 0, 0] });
        const lea = await p.acteur(creerAdn('passant-3', { genre: 'f', tranche: 'adulte' }), {
          geste: 'assisCanoe',
          assise: 0.32,
          pos: [0, 0, 0],
          rot: 1.1,
          expression: 'tristesse',
        });
        lea.regarder([4, 0.6, 1]);
      },
    },
    {
      id: 'visage',
      nom: 'Gros plan',
      page: 12,
      format: 1,
      cadence: 60,
      alt: 'Son visage fermé, tourné vers la rive ; la pluie tombe derrière elle.',
      async tourner(p) {
        berge(p, { averse: -3 });
        p.cadrer({ de: [1.5, 1.2, 1.1], vers: [0, 1.06, 0], focale: 75 });
        const lea = await p.acteur(creerAdn('passant-3', { genre: 'f', tranche: 'adulte' }), {
          geste: 'assisCanoe',
          assise: 0.32,
          pos: [0, 0, 0],
          rot: 1.1,
          expression: 'tristesse',
        });
        lea.regarder([4, 1.35, 1.6]);
      },
    },
  ],
};
```

## Le plateau

- `ambiance(nom | { lumiere, ombre, penombre })` : `jour`, `pluie`, `matin`, `soir`, `nuit`, `lampe`. `penombre` entre 0,3 et 0,45 : au-dessous, le côté sombre d'un visage ne se lit plus.
- `fond(couleur | [centre, bords] | { haut, bas }, brume)`. Un vrai lointain : assets `lointain`, `vide`, `dune`.
- `lumiere({ depuis, vers, rayon, carte })` : une seule source. `rayon` couvre ce qui doit porter une ombre, pas plus ; `carte: 2048` pour un grand décor.
- `poser(id, { pos, rot, ech, dans, ...paramètres })` rend l'objet, qu'on peut mettre dans un `THREE.Group` pour l'animer. Mètres, Y vers le haut, tout objet regarde vers +Z, origine au sol.
- `action((t, dt) => …)` avant les acteurs ; `action(fn, { apres: true })` une fois les corps en place.
- `cadrer({ de, vers, focale, derive, periode, roulis, vise, haut, repere })`. Focale : 24 à 31 mm pour un ensemble, 40 à 50 pour un plan moyen, 75 à 90 pour un visage, 60 à 135 pour un détail. `derive` : quelques centimètres, aller et retour.

## Un acteur

- `acteur(id, { tenue, geste, pos, rot, assise, expression, dans, moment, etat })`. `assise` : hauteur du siège. `moment: 'ch01-s01'` : la personne telle qu'elle était alors, pour un souvenir. `etat: { 'marques.sueur': 1 }` : le temps d'un plan.
- `jouer(geste, { fondu })`, `exprimer(nom, force)`, `regarder(point | objet | quelqu'un, { tete })`. Listes : `docs/jeu.md`.
- Tenir une chose, toucher quelqu'un, s'appuyer : `saisir('l' | 'r' | 'lr', prise)`, la prise venant de `src/personnages/prises.js`. Laquelle, à quelle distance, comment corriger : `/tenir-et-toucher`. `npm run geste -- <mots>` donne le code d'un geste déjà réglé.
- `appuyer('l' | 'r', { objet | point, p })` : le pied sur une marche. `accrocher(objet, 'spine_03')` : un sac, un carquois. `coiffer(objet)` : un chapeau. `lacher('l' | 'r')`.
- `positionRepere(a, 'bouche')`, de `src/personnages/contacts.js` : un point du corps, là où il est à cet instant.
- Figurant : `p.acteur(creerAdn('passant-3', { genre: 'f', tranche: 'adulte' }), …)`.

## Voyage, eau, moteur

`src/moteur/mouvement.js` : `defiler` (route, berge, étoiles), `tomber` (pluie, neige), `semer` (ronds dans l'eau, étincelles), `balancer` (tangage). Le véhicule reste au centre et c'est le décor qui recule.

## La chambre des dormeurs

`src/histoire/chambre.js` porte le décor et ses outils : `eclairerVide`, `chambre` (foule et tiges), `suspendre`, `dresser`, `tendreVers`, `empoigner`, `tasser`, `battement`. Modèles : `ch01-s07.js` (voisins), `ch01-s12.js` (chute). Appeler `cadrer` **avant** `chambre` : la finesse des corps et des tiges dépend de la place de la caméra. Retirer ce qui barre la vue avec `sauf` et `sansTiges`.

## Pièges connus

| Ce qu'on voit                                        | Ce qu'il faut faire                                                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Une pièce reste sombre malgré la lumière             | Un mur la barre : l'ôter (`murs: ['fond', 'gauche']`) ou lui retirer son ombre (`castShadow = false`) |
| Un visage paraît fâché ou endormi sans raison        | Caméra à hauteur des yeux ; `regarder` un point un peu au-dessus de l'objectif                        |
| Une émotion ne se lit pas                            | Se rapprocher, ou la jouer aussi avec les mains et la lumière ; une moustache cache la bouche         |
| La bouche traverse les joues                         | `bouche.ouverte` ne dépasse pas 0,6                                                                   |
| Un bras, une main, un objet tenu paraît faux         | `npm run mains -- <scène>`, puis `/tenir-et-toucher` : déplacer le corps ou l'objet, pas la main      |
| Un objet et le fond se confondent                    | Donner au fond une autre valeur, pas seulement une autre couleur                                      |
| Le bord de la toile de fond                          | `lointain` avec `courbure: 3`, reculé en z du tiers de sa largeur : il entoure la scène               |
| Une goutte, un grain de sable barre l'image          | Écarter la zone de `pluie` ou de `sable` de l'objectif, plan par plan                                 |
| Un détail illisible en plan large                    | Un insert au téléobjectif                                                                             |
| Un fondu de lumière est demandé                      | `ambiance` ne s'anime pas : faire venir ou partir la brume                                            |
| Une force, un son, une douleur                       | Des traits peints : assets `champ`, `eclat`, `sillage`, `vitesse`, `lueur`                            |
| L'image saccade ou scintille                         | `cadence: 60`, moins de vitesse, et aucune surface qui en traverse une autre                          |
| Plus de 1,3 million de triangles (lu sur la capture) | Moins d'objets lointains, `paliers` de la foule plus courts                                           |
