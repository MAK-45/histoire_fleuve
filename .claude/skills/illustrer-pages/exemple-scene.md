# Une scène, pas à pas

Exemple complet et qui tourne : `src/histoire/scenes/essai-matin.js`. Squelette :

```js
const RIVE = [0, 0, -3];

/** Le décor est le même pour tous les plans de la scène. */
function berge(p) {
  p.ambiance('pluie').fond('#5d7480', ['#8fa6ad', 6, 40]); // brume : couleur, début, fin en mètres
  p.lumiere({ depuis: [-3, 5, 2], vers: [0, 1, 0], rayon: 4 });
  p.poser('canoe', { pos: RIVE, rot: 0.4 });
}

export default {
  titre: 'Le départ', // le titre du livre s'il y en a un, sinon null
  rangs: [['large'], ['visage', 'mains']], // cases côte à côte sur ordinateur, l'une sous l'autre au téléphone
  plans: [
    {
      id: 'large',
      page: 12,
      format: 16 / 9,
      alt: 'Ce qu’on voit, pour quelqu’un qui ne voit pas l’image.',
      async tourner(p) {
        berge(p);
        const lea = await p.acteur('lea', { tenue: 'pluie', geste: 'debout', pos: [1, 0, -2], rot: -0.6, expression: 'tristesse' });
        lea.regarder([0, 0.5, -3]);
        p.cadrer({ de: [3, 1.6, 4], vers: [0, 0.9, -2], focale: 28, derive: [0.2, 0, 0] });
      },
    },
  ],
};
```

## Le plateau

- `ambiance(nom | { lumiere, ombre, penombre })`, `fond(couleur | [centre, bords] | { haut, bas }, brume)`, `lumiere({ depuis, vers, rayon, carte })` : `rayon` couvre ce qui doit porter une ombre, pas plus.
- `poser(id, { pos, rot, ech, dans, ...paramètres })` rend l'objet, qu'on peut mettre dans un `THREE.Group` pour l'animer.
- `action((t, dt) => …)` avant les acteurs, `action(fn, { apres: true })` une fois les corps en place.
- `cadrer({ de, vers, focale, roulis, derive, vise, periode })`.

## Un acteur

- `acteur(id, { tenue, geste, pos, rot, assise, expression })` ; `assise` est la hauteur du siège.
- `jouer(geste, { fondu })`, `exprimer(nom | réglages)`, `regarder(point | objet, { tete })`.
- `saisir('l' | 'r', { objet, p, doigts, paume, coude, epaisseur })` : la main suit l'objet. `appuyer('l' | 'r', { point })` : le pied reste posé. `tenir(objet, main)`, `lacher(main)`.
- Gestes et poses : `src/personnages/gestes.js` et `poses.js`. Expressions : `src/personnages/visage.js`.

## Voyage, eau, moteur

`src/moteur/mouvement.js` : `defiler` (route, berge, étoiles), `tomber` (pluie, neige), `semer` (ronds dans l'eau, étincelles), `balancer` (tangage). Le véhicule reste au centre et c'est le décor qui recule.
