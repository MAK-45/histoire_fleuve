---
name: creer-asset
description: Crée ou enrichit un asset 3D réutilisable (objet, décor, véhicule, créature, effet comme la pluie ou une flamme) dans la bibliothèque Three.js, avec sa fiche et ses mots-clés. À utiliser quand une scène demande quelque chose que la recherche n'a pas trouvé.
argument-hint: "[ce qu'il faut créer]"
---

# Créer un asset

Demande : $ARGUMENTS

## 1. Vérifier qu'il n'existe pas

```sh
npm run assets -- "le mot"      # puis un synonyme, puis le mot anglais
npm run assets -- --categorie effet
```

- Il existe : l'utiliser.
- Un cousin existe (autre couleur, taille, époque) : ajouter une option à sa fabrique. La valeur par défaut garde l'apparence actuelle, car des cases l'utilisent déjà.
- Rien : créer.

## 2. Écrire la fabrique

Ranger dans `src/assets/objets`, `decors`, `creatures` ou `effets`, dans le fichier du même univers s'il existe. Outils, matières et exemples : [reference/fabrique.md](reference/fabrique.md).

- Mètres, y vers le haut, avant du sujet vers +z, véhicules vers +x. Origine au point d'appui (sol, prise en main).
- Soigner la silhouette d'abord, puis deux ou trois détails qui disent l'époque et la matière. Le trait et les hachures viennent du moteur.
- `animer(t)` règle l'objet pour l'instant `t`, sans mémoire. Les gestes utiles au récit deviennent des méthodes nommées : `ouvrir(angle)`, `pousser(x)`.
- Aucun fichier extérieur : ni modèle, ni texture, ni adresse web.

## 3. L'inscrire

- `src/assets/index.js` : `"id-stable": fabrique`.
- `src/catalog.json` : la fiche. Une bonne fiche évite de refaire l'asset plus tard.

```json
{
  "id": "phare-cote",
  "nom": "Phare de côte",
  "categorie": "décor",
  "description": "Tour blanche à bandes rouges ; son faisceau tourne.",
  "motsCles": ["phare", "tour", "côte", "mer", "faisceau", "signal", "navigation", "falaise"],
  "keywords": ["lighthouse", "tower", "coast", "beam", "beacon", "sea", "cliff"],
  "module": "decors/phare.js",
  "options": { "hauteur": "18 m" },
  "gestes": { "eclairer(angle)": "direction du faisceau, en radians" },
  "apercu": { "angle": 30, "haut": 0.1 }
}
```

Mots-clés : le nom, ses synonymes, les verbes (« il pleut »), la matière, l'époque, le lieu, l'usage, l'ambiance. Au moins six en français et cinq en anglais.

`apercu` règle l'image de la bibliothèque : `options`, `angle`, `haut`, `zoom`, `centre`, `rayon`, `sombre` (effets lumineux), `ciel`, `tourne: false`.

## 4. Regarder

```sh
npm run capture -- --assets phare-cote --hauteur 500
```

Lire le PNG. Reconnaît-on l'objet en une seconde, sans son nom ? Le trait est-il net, la silhouette lisible en petit ? Corriger, puis `npm test`.
