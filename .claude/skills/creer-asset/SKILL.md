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

## 3. Écrire la fiche

`src/assets/<categorie>/<id>/fiche.js`. L'identifiant est court, en minuscules, sans accent. Catégories en place : voir `docs/assets.md`.

```js
export default {
  nom: 'Lampe à huile',
  description: 'Lampe à huile en laiton, verre bombé, flamme qui vacille. Anse sur le dessus.',
  motsCles: ['lampe', 'lampe à huile', 'lanterne', 'flamme', 'lumière', 'éclairer', 'nuit', 'cabane'], // du plus au moins caractéristique, 8 au minimum
  keywords: ['oil lamp', 'lantern', 'lamp', 'flame', 'light', 'night'], // 6 au minimum
  dimensions: { l: 0.16, h: 0.34, p: 0.16 },
  vue: { az: 0.6, el: 0.2 },
  ancres: { anse: [0, 0.33, 0], flamme: [0, 0.17, 0] },
  params: { allumee: { defaut: true, role: 'La flamme brûle et vacille' } },
};
```

Un effet ou un objet clair se présente sur un fond sombre : `fond: ['#6d8290', '#33434f']`. `exemple: { … }` donne d'autres paramètres à la vignette.

## 4. Le peindre

`peinture.js`, dans le même dossier : `export default function lampePeinture(k, params) { … }`. Le vocabulaire du kit est dans [kit-peinture.md](kit-peinture.md) ; les tailles de touches dans `docs/style.md`. Modèles à relire : `mobilier/table` (objet simple), `embarcation/canoe` (coque), `cuisine/tasse` (petit objet), `architecture/fenetre` (pièces mobiles), `meteo/pluie` (effet).

Pièges fréquents : normales à l'envers (l'objet paraît noir ou creux : `inverser: true`), touches trop larges pour la forme, faces invisibles peintes pour rien (`cachees`), objet qui flotte (l'origine est au sol), grand sol ou grande étendue d'eau d'une seule pièce (`k.fond(mailler(geo, 3), …)`, sinon il clignote sur certains téléphones).

## 5. Contrôler

1. `npm run capture -- --asset <id> --angles 4`, puis regarder : silhouette, trous, faces noires, taille des touches.
2. Le voir à côté d'un objet connu : `npm run capture -- --asset <id>,chaise`.
3. `npm run catalogue`, puis `npm test` : taille annoncée, mots-clés, poids, construction identique à chaque fois.
4. Moins de 40 000 triangles pour un objet, 120 000 pour un grand décor.
