---
paths:
  - "src/assets/**"
  - "src/catalog.json"
  - "src/characters.json"
---

# Bibliothèque d'assets

- Chercher avant de créer : `npm run assets -- mots`. Marche à suivre : `/creer-asset`, `/personnage`.
- L'apparence d'un asset ou d'une variante visible dans une case (`src/index-cases.json`) ne change pas : ajouter une option dont la valeur par défaut garde l'existant.
- Mètres, y vers le haut, avant vers +z (véhicules vers +x), origine au point d'appui.
- `encre()` pour l'opaque, `effet()` et `enEffet()` pour le transparent. Pas de matière Three.js nue.
- `animer(t)` ne dépend que de `t` et n'alloue rien. Pas de `Math.random()` : utiliser `alea(graine)`.
- Sculpture toujours dans `memoriser()`, géométrie jamais modifiée ensuite.
- Pas de fichier 3D, de texture ni d'adresse web : tout est du code.
- Toute option, méthode ou variante nouvelle apparaît dans la fiche du catalogue.
