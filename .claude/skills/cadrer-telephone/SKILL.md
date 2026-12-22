---
name: cadrer-telephone
description: Donne à chaque plan d'une scène sa prise de vue debout pour la lecture qui défile au téléphone (le rouleau peint), avec le texte posé dans la toile sans jamais couvrir le sujet.
when_to_use: Une scène vient d'être tournée, un test réclame une prise de vue debout, ou un cadrage au téléphone est coupé, vide ou caché par le texte.
argument-hint: '[scènes, par exemple ch02-s01 ch02-s02]'
---

# Cadrer pour le téléphone

Scènes : $ARGUMENTS

Même plan, mêmes acteurs, même décor que la planche : seule la caméra change. Le fichier de la scène ne bouge pas. Une prise par plan, dans l'ordre de la scène, dans `src/histoire/telephone/<scène>.js`.

## Comment marche une image

`format` (largeur / hauteur) décrit la partie de l'image **toujours visible**. Le texte ajoute sa propre hauteur, au-dessus (`haut`) ou au-dessous (`bas`), et le décor s'y prolonge derrière lui. Il ne couvre donc jamais ce qui est cadré, quelle que soit sa longueur ou la largeur de l'écran : cadrer comme si le texte n'existait pas.

```js
/** Chapitre 2, p. 12, au téléphone : le départ. */
export default {
  large: {
    format: 0.72, // entre 0,45 et 1,3
    cadre: { focale: 26 }, // ce qui change de la caméra de la planche ; sans cadre, la planche est seulement recadrée
    texte: { haut: 8, x: 8, l: 80 }, // en centièmes de la largeur : marge, bord gauche, largeur des lignes
  },
  visage: {
    format: 1.05,
    cadre: { de: [0.4, 1.5, 0.9], vers: [0, 1.52, 0], focale: 70 },
    texte: { bas: 8, x: 10, l: 76, parole: true }, // parole : une phrase dite, écrite en rouge
  },
};
```

- `cadre` accepte `de`, `vers`, `focale`, `derive`, `periode`, `haut`, `repere`, `roulis`, `pres`, `ampleur`.
- `texte` : `haut` ou `bas`, jamais les deux, au moins 6 ; `x` au moins 6 ; `x + l` au plus 96.
- `ajuster(p) { … }` : déplacer une chose ou quelqu'un une fois le plan installé (`p.acteurs`, `p.scene.getObjectByName`).
- `vides: [[i, j, k]]`, `sansTiges: [[i, k]]` : dans la chambre des dormeurs, retirer un corps ou une tige qui passe devant l'objectif.

## Méthode

1. Écrire d'un coup les prises de toute la scène, d'après la planche (`npm run capture -- --scene <id>`) et les recettes.
2. `npm run rouleau -- <id>` : chaque image avec son texte, comme au téléphone, en 15 secondes environ. Deux scènes à la fois, pas plus.
3. Ouvrir l'image et la juger. Corriger seulement ce qui ne va pas : `--plan a,b`. Hésitation entre deux cadrages : `--essais captures/essais.js`, avec `export default { large: [{ format, cadre, texte }, …] }`.
4. Quand tout est bon : `npm run affiches -- <id>`, puis relire en petit (`--largeur 320`) les images au texte long.

En largeur, on voit `2 × distance × 12 / focale` mètres dès que `format` est inférieur à 1. C'est le calcul à faire pour savoir si un corps ou un visage tient.

## Recettes

| Planche                               | Au téléphone                                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Visage, buste, objet seul             | Même caméra, `format` 0,85 à 1,1, focale multipliée par 0,8 à 0,9                                                   |
| Lieu, paysage                         | `format` 0,55 à 0,7, focale plus courte, le ciel ou le sol en plus                                                  |
| Silhouette debout, chute, tige        | `format` 0,5 à 0,65 : c'est là que l'écran debout est le plus fort                                                  |
| Corps couché, objet long              | Le mettre en diagonale (`roulis` ±0,8), debout dans l'image (`haut: [1, 0, 0]`), ou de trois quarts pour l'écourter |
| Deux personnes face à face            | Se placer derrière l'épaule de l'une, ou les étager : l'une en bas, l'autre en haut                                 |
| Trois visages ou plus                 | Les regrouper comme sur une photo de famille, avec `ajuster`                                                        |
| Objet large vu de face (vitre, table) | Le tourner ou l'agrandir avec `ajuster`                                                                             |

Rythme : alterner texte en haut et texte en bas, formats hauts et presque carrés, comme une respiration. Texte court : lignes étroites (`l` 60 à 70). Texte long : `l` 80 à 86.

## À chercher sur l'image

- Une tête, une main ou un pied coupé au bord. Laisser de l'air du côté où l'on regarde.
- Un visage posé devant le bassin de quelqu'un d'autre.
- Une chose proche et sombre qui passe derrière le texte, ou une tige qui barre un visage.
- Une verticale qui penche alors que le texte la dit verticale.
- Le sujet trop petit : au téléphone, un visage doit faire au moins le quart de la largeur pour qu'on lise son émotion.
- Le premier instant : l'affiche et l'image animée partent de `t = 0`, qui doit déjà être une belle image.
- Rien de complaisant : un cadrage serré ne doit pas isoler une partie du corps.
