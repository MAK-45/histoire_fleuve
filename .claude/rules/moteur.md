---
paths:
  - "src/moteur/**"
---

# Moteur de rendu

- Une image se fait en trois temps : scène en aplats, normales et identifiants (plusieurs cibles à la fois), trait et hachures (`encrage.js`), effets transparents (calque 1). Le résultat est copié dans le canvas de la case.
- Une modification ici touche toutes les cases. Capturer avant et après au moins une page entière et la couverture, puis comparer.
- Les sculptures sont calculées dans des fils séparés (`atelier.worker.js`, inclus en ligne pour marcher depuis le disque). Leur résultat dépend seulement des paramètres passés à `memoriser`.
- Les plateaux s'exécutent aussi dans Node pour les tests : pas de `document` ni de `window` hors de `studio.js`.
- Le même instant donne la même image. Aucune horloge ici : le temps vient de l'appelant.
