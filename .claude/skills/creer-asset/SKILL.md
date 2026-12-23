---
name: creer-asset
description: Modèle un nouvel objet, décor, véhicule ou effet en Three.js dans le style du livre, et l'ajoute à la bibliothèque avec ses mots-clés.
when_to_use: Un objet, un lieu, un véhicule ou un effet manque pour une scène, ou un asset existant doit gagner un paramètre.
argument-hint: '[objet à modeler]'
---

# Créer un asset

Demande : $ARGUMENTS

## 1. Vérifier qu'il n'existe pas

`npm run asset -- <mots>` avec plusieurs synonymes, en français et en anglais. S'il en existe un proche, lui ajouter un paramètre plutôt que d'en refaire un. Le paramètre garde par défaut l'aspect actuel : les scènes déjà parues ne bougent pas.

## 2. Le dessiner avant de coder

- Ses vraies dimensions en mètres, et la partie que la scène montrera de près.
- Trois à six volumes simples qui le rendent reconnaissable en silhouette. L'objet doit se reconnaître à 3 cm de haut à l'écran.
- Deux à quatre couleurs. Ce que le livre dit de sa couleur, de son âge, de son usure.
- Ce qui bouge, s'il bouge.

## 3. L'écrire

Deux fichiers dans `src/assets/<categorie>/<id>/`. Partir de [exemple-asset.md](exemple-asset.md), complet et essayé ; le vocabulaire du kit est dans [kit-peinture.md](kit-peinture.md), les tailles de touches dans `docs/style.md`.

**`fiche.js`**, la carte d'identité :

- `<id>` : court, en minuscules, sans accent ni tiret. Catégories en place : `docs/assets.md`.
- `motsCles` : 8 au minimum, du plus au moins caractéristique ; `keywords` : 6 au minimum, en anglais. C'est par eux qu'une autre session le retrouvera.
- `dimensions` : largeur, hauteur, profondeur vraies, en mètres ; un test les mesure sur l'objet.
- `vue` : l'angle de la vignette. `fond: ['#6d8290', '#33434f']` : fond sombre pour un effet ou un objet clair. `exemple: { … }` : d'autres paramètres pour la vignette.
- `params` : ce qu'une scène peut demander, avec sa valeur par défaut et son rôle.
- `prises` : pour ce qui se tient, par où et comment (`barre`, `boule`, `bord`, `entre`…), avec le rayon vrai. La scène n'aura qu'à écrire `prendre(o, 'anse')` ; un test vérifie que la main tombe sur l'objet. Voir `/tenir-et-toucher`.

**`peinture.js`**, le modelage. Autres modèles, dans `src/assets/` : `mobilier/table` (objet simple), `embarcation/canoe` (coque), `cuisine/tasse` (petit objet), `architecture/fenetre` (pièces mobiles), `meteo/pluie` (effet).

## 4. Pièges fréquents

| Ce qu'on voit                                   | Ce qu'il faut faire                                                                                 |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| L'objet paraît noir ou creux                    | Ses normales sont à l'envers : `inverser: true` dans `couvrir`                                      |
| Des trous entre les touches                     | Une sous-couche `k.fond(…)` un peu plus petite, avant `couvrir`                                     |
| La forme bave, l'objet a l'air fondu            | Des touches trop larges : `largeur` au plus le quart de la partie peinte                            |
| Il flotte ou s'enfonce                          | L'origine est au sol, au centre                                                                     |
| Deux couleurs clignotent au même endroit        | Écarter les deux touches : `leve`, ou `etager`, voir [kit-peinture.md](kit-peinture.md)             |
| `capture` refuse, « déborde de N fois l'image » | Une étendue d'une seule pièce : `k.fond(mailler(geo, 3), …)`, avec `mailler` de `src/moteur/geo.js` |
| Trop de triangles                               | Moins de touches sur ce qui est caché (`cachees`) ou loin, `pas` plus grand                         |

## 5. Contrôler

1. `npm run capture -- --asset <id> --angles 4`, puis regarder : silhouette, trous, faces noires, taille des touches.
2. Le voir à côté d'un objet connu : `npm run capture -- --asset <id>,chaise`.
3. `npm run catalogue`, puis `npm test` : taille annoncée, mots-clés, poids, construction identique à chaque fois.
4. Moins de 40 000 triangles pour un objet, 120 000 pour un grand décor.
