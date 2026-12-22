# Une scène, pas à pas

Le squelette d'une scène complète. Pour en lire une vraie : `src/histoire/scenes/ch01-s01.js` (un intérieur, des acteurs qui se touchent), `ch01-s08.js` (souvenirs, objets, foule).

```js
/** Chapitre 1, p. 12. Le départ : ce qui se passe, en une phrase. */
const RIVE = [0, 0, -3];

/** Le décor est le même pour tous les plans de la scène : même meuble, même place, même lumière. */
function berge(p) {
  p.ambiance('pluie').fond('#5d7480', ['#8fa6ad', 6, 40]); // brume : couleur, début, fin en mètres
  p.lumiere({ depuis: [-3, 5, 2], vers: [0, 1, 0], rayon: 4 });
  p.poser('canoe', { pos: RIVE, rot: 0.4 });
}

export default {
  titre: 'Le départ', // celui du livre s'il y en a un, sinon le nôtre, court
  rangs: [['large'], ['visage', 'mains']], // cases côte à côte sur ordinateur : chaque plan une fois, dans l'ordre
  plans: [
    {
      id: 'large', // nomme aussi la légende et la prise de vue debout
      nom: 'Plan d’ensemble',
      page: 12,
      format: 16 / 9,
      // cadence: 60, pour une chute, une vue qui tourne, du vent : à 30 images par seconde, il saccaderait
      alt: 'Ce qu’on voit, pour quelqu’un qui ne voit pas l’image, sans citer le livre.',
      async tourner(p) {
        berge(p);
        p.cadrer({ de: [3, 1.6, 4], vers: [0, 0.9, -2], focale: 28, derive: [0.2, 0, 0] });
        const lea = await p.acteur('lea', { tenue: 'pluie', geste: 'debout', pos: [1, 0, -2], rot: -0.6, expression: 'tristesse' });
        lea.regarder([0, 0.5, -3]);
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
- `jouer(geste, { fondu })`, `exprimer(nom, force)`, `regarder(point | objet, { tete })`. Listes : `docs/jeu.md`.
- `saisir('l' | 'r', { objet | point, p, doigts, paume, coude, epaisseur })` : la main suit l'objet. `appuyer('l' | 'r', { point })` : le pied reste posé. `tenir(objet, os)`, `coiffer(objet)`, `lacher(main)`.
- `positionRepere(a, 'sternum')`, de `src/personnages/contacts.js` : poser la main de l'un sur l'autre, dans une `action`.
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
| Une main serre le vide ou traverse l'objet           | Orienter `doigts` et `paume` le long de l'objet, éloigner le `coude` du corps                         |
| Un objet et le fond se confondent                    | Donner au fond une autre valeur, pas seulement une autre couleur                                      |
| Un détail illisible en plan large                    | Un insert au téléobjectif                                                                             |
| Un fondu de lumière est demandé                      | `ambiance` ne s'anime pas : faire venir ou partir la brume                                            |
| Une force, un son, une douleur                       | Des traits peints : assets `champ`, `eclat`, `sillage`, `vitesse`, `lueur`                            |
| L'image saccade ou scintille                         | `cadence: 60`, moins de vitesse, et aucune surface qui en traverse une autre                          |
| Plus de 1,3 million de triangles (lu sur la capture) | Moins d'objets lointains, `paliers` de la foule plus courts                                           |
