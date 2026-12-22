# Plateaux et jeu des acteurs

Un plateau est un décor de tournage construit une fois et partagé par ses cases : personnages et lieux y restent identiques. Trois existent.

## `libre` : tout en JSON

À essayer d'abord. Le sol est à y = 0, les distances sont en mètres.

```json
"jeu": {
  "decor": [
    { "asset": "sol" },
    { "asset": "porte-bois", "en": [0, 0, -2], "tourne": [0, 90, 0], "fait": { "ouvrir": { "de": 0, "a": 1.4, "temps": [0.5, 2.5] } } },
    { "asset": "propulseur", "en": [0, 3, 0], "nom": "moteur", "fait": { "pousser": { "de": 0.1, "a": 1, "temps": [0, 2] } } }
  ],
  "acteurs": {
    "heros": { "variante": "souvenir-1890", "en": [0, 0, 0], "cap": 20, "action": "marche", "avance": 1.2,
               "tenu": [{ "asset": "cimeterre", "main": "D" }] }
  },
  "lumiere": { "ciel": 2.4, "cle": 1.2, "position": [2, 5, 4], "ombres": true,
               "appoint": { "en": [1, 2, 1], "force": 6, "teinte": "#ffb45a" } }
}
```

- `decor` : `asset`, `options` (construction), `en`, `tourne` (degrés), `taille`, `nom` (ancre pour la caméra), `fait` (méthodes de l'asset, listées par `npm run assets -- --fiche id`). Un objet s'anime seul ; `fait` précise.
- `acteurs` : `variante`, `en`, `cap` (0 : face à +z), `avance` (m/s), `tenu`, puis le jeu ci-dessous. La clé est l'id du personnage, ou un nom quelconque avec `"id"`.
- Ambiances : `jour`, `soir`, `nuit`, `orage`, `noir`, `vide`, `papier`, `sepia` (souvenirs du héros).

## `nef` : l'alignement des dormeurs

Le lieu des pages 7 à 9. Axes, distances et place fixe de chaque voisin : en tête de `src/plateaux/nef.js`. Le héros est couché en `[0, 0, 0]`, tête vers +x ; la tige proche de sa tête est en x = 1,1. Pour cadrer dans son axe, mettre `"haut": [1, 0, 0]`.

- `heros` : jeu ci-dessous, plus `roulis`, `vitesse` (degrés par seconde), `lacet`, `tangage`, `decale`, `sansTete` (vue subjective), `cicatrices: [début, fin]`, `mue` (l'ancien corps se dissout dans le nouveau).
- `acteurs` : voisins identifiés, placés d'office. `foule` : `false` ou `{ portee, vide, chute, colonnes, sans }`. `tiges` : `false` ou `"seule"`.
- Effets : `coeur`, `tempes`, `douleurs`, `cocon`, `force`, `remous`, `souffle`, `sueur`, `contact`, `irradiation`, `ombre`, `vitre`, `fleches`, `mesure`, `cotes`, `cotesMobiles`, `poussiere`. Réglages : `jouerEffets` dans `nef.js`, exemples dans `src/pages/`.
- Ambiances : `net` (vue claire), `leger`, `portrait`, `voile` (vue trouble), `blanc`, `noir`.

## `chambre` : Trieste, 1890

La chambre du mourant (p. 7). `couple` (`lui`, `elle`, `crispation`) ou `false`, `porte` (radians), `lampe`, `vent`, `poussiere`, `dromadaire`, `mort`, `lumiere`. Ambiances : `nuit`, `desert`.

## Jeu d'un acteur

| Champ | Valeurs |
| --- | --- |
| `action` | `tient`, `marche`, `dort`, `flotte`, `ouvre-les-yeux`, `puissance`, `se-redresse`, `tend-la-main`, `moulinets`, `se-regarde`, `leve-la-main`, `stupeur`, `aveu`, `serre-le-poing`, `cri-etouffe`, `main-au-coeur`, `ramasse`, `detend`, `repousse`, `crawl`, `touche`, `bascule`, `tombe`, `chute`, `barre` |
| `attitude` | posture tenue par `tient` ou `flotte` : `debout`, `dormeur`, `flottant`, `fier`, `lecture`, `aveu`, `redresse`, `recroqueville`, `gisant`, `brandit`… Liste : `ATTITUDES` dans `src/assets/humain/poses.js` |
| `expression` | `calme`, `resolu`, `peur`, `cri`, `souffle`, `effort`, `ironie`, `rire`, `tristesse` |
| `gestes` | mains gauche et droite : `detendue`, `tendue`, `tension`, `prise`, `poing`, `pointe` |
| `paupieres` | 0 fermées, 1 ouvertes, 1,35 écarquillées |
| `regard` | `[gauche-droite, haut-bas]` en radians ; `cherche: true` balaie les alentours |

Les réglages propres à chaque action sont commentés dans `src/plateaux/actions.js`. Une nouvelle action est une fonction qui rend une pose pour l'instant `t` ; elle sert ensuite à tous les personnages.

## Écrire un nouveau plateau

Copier la structure de `chambre.js` : construire le décor une fois, puis rendre `{ scene, ambiances, ambiance, jouer(plan, t, { aspect, duree }), apresCamera(plan, t, camera, ambiance) }`. `jouer` renvoie `{ ancres }`. Écrire en tête du fichier les axes, les distances et la place de chaque chose. L'inscrire dans `PLATEAUX` (`src/plateaux/index.js`).
