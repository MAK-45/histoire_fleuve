---
paths:
  - "index.html"
  - "src/main.js"
  - "src/style.css"
  - "src/recherche.js"
  - "src/livre/**"
---

# Page web

- Un seul moteur WebGL pour toute la page (`src/livre/atelier.js`). Une case est un canvas 2D ; le `Projecteur` choisit lesquelles dessiner. Ne pas créer de second `WebGLRenderer`.
- Le texte reste du HTML sélectionnable. Chaque canvas porte sa description. Tout s'atteint au clavier, y compris le cinéma et les fiches.
- « Figer » arrête toutes les images. `prefers-reduced-motion` montre l'instant `pose`.
- La page fonctionne sans `sources/` (elle affiche les descriptions), sans WebGL (elle garde le texte) et ouverte depuis le disque.
- Le rouge est réservé à la tige et à l'état courant. Couleurs et mesures : variables en tête de `src/style.css`.
- Vérifier à 1360 et à 390 pixels de large, puis `npm run parcours`.
