# Vocabulaire du kit Peinture

Source : `src/styles/peinture/kit.js` et `src/moteur/etabli.js`. Tout est en mètres et en radians.

| Appel                                                                                 | Ce qu'il peint                                                                 |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `k.bloc(l, h, p, pos, couleur, { rot, largeur, longueur, deborde, cachees: ['y-'] })` | Boîte, face par face                                                           |
| `k.barre(a, b, l, e, couleur, { largeur, longueur })`                                 | Pièce droite de `a` à `b` ; `l` et `e` acceptent `[début, fin]` pour l'effiler |
| `k.tige(points, rayon, couleur, { tours, longueur })`                                 | Tige courbe ; `rayon` peut être une fonction de 0 à 1                          |
| `k.rond(rx, ry, rz, pos, couleur, { rot, e1, e2, largeur, longueur })`                | Boule, coussin ; `e1`, `e2` sous 1 rapprochent d'une boîte                     |
| `k.couvrir((u, v, p) => p.set(x, y, z), couleur, { … })`                              | N'importe quelle surface : coque, tissu, toit, colline                         |
| `k.coup(points, normale, largeur, couleur, { poils, valeur, leve })`                  | Un seul coup de brosse : reflet, veine, trait                                  |
| `k.fond(geometrie, couleur)`                                                          | Sous-couche sombre d'une surface peinte avec `couvrir`                         |
| `k.en(pos, rot, ech, (k) => { … })`                                                   | Tout ce qui suit dans un repère local                                          |
| `k.groupe('nom', (g) => { … }, { pos, ombre })`                                       | Partie mobile, renvoyée comme un `THREE.Group`                                 |

Options de `couvrir` utiles :

- `largeur`, `longueur` : la brosse. `poils` : 3 pour un trait sec, 8 pour un grand aplat. `charge` : épaisseur de peinture, 0.3 pour un petit objet vu de près. `pas` : finesse des courbes.
- `couleurPar: (u, v) => couleur` : planches, dégradé de feuillage, reflets.
- `inverser: true` si la surface est éclairée à l'envers. `boucle: true` si `u` fait le tour de la forme.
- `valeur` : éclaircit ou assombrit ; `CIEL` (exporté par `kit.js`) pour ce que la lumière ne touche pas : ciel, lointain, flamme, écran allumé.

## Profondeur des touches

Deux touches qui se couvrent à la même distance de la caméra clignotent dès qu'elle bouge. `couvrir`, `bloc`, `barre`, `tige` et `rond` s'en gardent. Pour des `coup` posés à la main :

- un filet ou une étoile passe franchement devant ce qu'il décore : `leve` de 9 mm ou plus sur un meuble, un sol, un mur ;
- une série de grandes touches (ciel, eau, flaque) s'étale en profondeur avec `etager(rang)` de `src/moteur/alea.js`, voir `lointain`.

Contrôler avec `npm run capture -- --asset <id> --scintille`.

Hasard : `k.alea.entre(a, b)`, `k.alea.choix(liste)`, `k.alea.melanger(liste)`, `k.alea.chance(p)`. Jamais `Math.random`, ni un tri au hasard : l'asset ne serait pas peint pareil dans Firefox et dans Chrome.

Une surface peinte avec `couvrir` seule est trouée entre les touches : poser d'abord un `fond` un peu plus petit (`placer(boite(…))`, `tube`, `ellipsoide`, `coussin`, `tournage`, `grille`, de `src/moteur/geo.js`).
