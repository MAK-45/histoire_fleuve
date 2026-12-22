@AGENTS.md

## Claude Code

### Commandes

| Commande | Rôle |
| --- | --- |
| `npm run assets -- pluie` | chercher dans la bibliothèque ; `--liste`, `--categorie effet`, `--fiche porte-bois` |
| `npm run capture -- p007` | planche-contact PNG d’une page dans captures/ ; `p007-04 --temps 0,2,4` pour voir une animation ; `--assets pluie,voiture` |
| `npm run index` | recalcule quels assets sont vus dans quelle case, à lancer après toute modification de src/pages/ |
| `npm test` | catalogue, personnages, toutes les cases, recherche, fuites de texte (environ 7 s) |
| `npm run parcours` | un lecteur simulé dans un vrai navigateur (environ 1 min 30) ; `-- cinema` pour un seul parcours |
| `npm run livre` | le livre en un seul fichier HTML, dist/livre/index.html |
| `npm run format` | Prettier |

### Où se trouve quoi

- `src/pages/pNNN.json` : les cases d’une page, en données (décor, caméra, jeu des acteurs). `src/pages.json` : sommaire.
- `src/plateaux/` : les décors de tournage. `libre` se règle entièrement en JSON : l’essayer avant d’écrire un nouveau plateau.
- `src/assets/` : les fabriques. `src/catalog.json` : leurs fiches. `src/characters.json` : les personnages et leurs variantes.
- `src/moteur/` : rendu encré, sculpture, caméras. `src/livre/` : la page web.
- `sources/texte/pNNN.md` : le texte affiché, case par case. Absent d’un clone neuf : le demander à l’utilisateur, les cases montrent leur description en attendant.

### Méthode

- Nouvelles pages : suivre `/integrer-pages`. Nouvel objet, décor ou effet : `/creer-asset`. Personnage nouveau ou qui change : `/personnage`. Contrôle visuel : `/verifier-planches`.
- Regarder chaque image produite (`npm run capture`, puis lire le PNG) avant de dire qu’une case est réussie. Un test vert ne prouve pas qu’une image raconte la bonne chose.
- L’utilisateur désigne une case par son numéro (p007-12), affiché au survol de l’image et en mode cinéma.
- Animation déterministe : tout dépend de `t`. Pas de `Math.random()`, d’horloge ni d’état gardé d’une image à l’autre, sinon la pause et les retours en arrière montrent autre chose.
- Un asset déjà utilisé ne change pas d’apparence. Nouvelle allure : une option ou une variante.
- Sans carte graphique (sessions en ligne), une case met une à deux secondes à se dessiner : ce n’est pas la vitesse réelle.
