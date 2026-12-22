---
name: personnage
description: Crée un personnage récurrent ou fait évoluer son apparence (tenue, âge, blessure, coiffure) sans perdre sa cohérence d'une page à l'autre. À utiliser quand une page introduit quelqu'un ou décrit un changement chez un personnage connu.
argument-hint: "[personnage] [changement]"
---

# Personnage récurrent

Demande : $ARGUMENTS

## Chercher d'abord

`npm run assets -- --categorie personnage`, puis lire sa fiche dans `src/characters.json`. Un personnage déjà vu garde son id, son visage et ses proportions, même s'il change de nom dans le récit.

## Il évolue : ajouter une variante

Ne jamais retoucher une variante déjà utilisée : les scènes passées changeraient.

```json
"variantes": {
  "ressuscite": { … },
  "voyage-p042": {
    "nom": "Tenue de voyage",
    "source": "p. 42",
    "faits": "Ce que le texte dit, avec d'autres mots.",
    "choix": "Ce que le texte ne dit pas et que l'on a décidé.",
    "peau": "#e2ab84",
    "morpho": { "carrure": 1.05, "muscle": 1.18, "masse": 1.03 },
    "vetement": "#6b5a43"
  }
}
```

- Repartir des valeurs de la variante précédente et ne changer que ce que le texte change.
- Les traits de `invariants` et `visage`, au niveau du personnage, valent pour toutes ses variantes.
- Nommer explicitement la variante dans chaque case concernée. `defaut` ne sert qu'à la bibliothèque.
- Dans un souvenir, reprendre la variante de l'époque du souvenir.

## Il est nouveau

1. Fiche dans `src/characters.json` : `nom`, `role`, `asset`, `identite`, `invariants`, `visage`, `defaut`, `variantes`. Réglages possibles : `VISAGE` (`src/assets/humain/tete.js`), `MORPHO` (`corps.js`), cheveux et barbe (`pilosite.js`), tenues (`vetements.js`, à inscrire dans `TENUES` de `personnages/fabrique.js`).
2. Fabrique dans `src/assets/index.js` : `"son-id": humain("son-id")`.
3. Fiche dans `src/catalog.json`, catégorie `personnage`, avec des mots-clés sur son rôle, son métier, son époque et son allure.
4. Lui donner une silhouette reconnaissable de loin et deux couleurs qui le distinguent des autres.

Ne pas révéler dans `nom` ou `identite` ce que le récit n'a pas encore dit : le lecteur voit ces fiches dans la bibliothèque.

## Contrôler

```sh
npm run capture -- --assets son-id --hauteur 700
npm run capture -- --assets heros --options '{"variante":"voyage-p042"}' --hauteur 700
```

Comparer avec la variante précédente : reconnaît-on la même personne ? Vérifier aussi une ancienne case, qui ne doit pas avoir changé. Puis `npm test`.
