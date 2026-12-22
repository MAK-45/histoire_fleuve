# Quand ça bloque

Lire le message en entier, trouver sa ligne, appliquer. Ne jamais supprimer, sauter ou assouplir un test pour passer. Un message absent d'ici : lire le fichier et la ligne qu'il nomme, corriger la cause, puis ajouter la ligne qui manque à cette fiche.

## Machine et Git

| Message                                                                    | Cause et remède                                                                                                                                                                                         |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Cannot find package 'three'`, `vite: not found`, `prettier: not found`    | Les dépendances manquent : `npm ci`                                                                                                                                                                     |
| « Cette session est sur « … » »                                            | Aller sur `Claude_work_2` avec la commande affichée. L'auteur l'a choisie : elle passe avant la branche que propose la session                                                                          |
| Pas de `CLAUDE.md`, pas de skill, un tout autre projet                     | La session s'est ouverte sur une ancienne branche : `git fetch origin Claude_work_2 && git switch -c Claude_work_2 FETCH_HEAD`, puis lire `CLAUDE.md`                                                   |
| `rejected`, `non-fast-forward`, `fetch first` au moment de pousser         | Quelqu'un a poussé entre-temps : `git fetch origin Claude_work_2 && git merge --no-edit FETCH_HEAD`, `npm run verifier`, pousser. Jamais de `--force`                                                   |
| `403`, `Permission denied`, `could not read Username` au moment de pousser | L'accès à GitHub manque : garder le commit, le dire à l'auteur, continuer. Ne pas pousser ailleurs                                                                                                      |
| Une commande s'arrête sans résultat, `timed out`, code 143                 | Trop court : la relancer avec `timeout: 600000`, ou en arrière-plan, une seule à la fois                                                                                                                |
| `ENOSPC`, `no space left on device`                                        | Vider `captures/` et `dist/`, qui se refont. Ne jamais effacer `livre/` ni `affiches/`                                                                                                                  |
| `Cannot find module 'playwright'`, `Executable doesn't exist`              | Le navigateur manque : `npm install -g playwright && npx playwright install chromium`. Impossible ici ? Écrire et tester sans images, et dire à l'auteur que rien n'a été regardé : ne pas livrer ainsi |
| « L'état du livre ne se lit pas en entier »                                | Un fichier de `src/histoire/` a une faute : `npx eslint src/histoire`                                                                                                                                   |

## Tourner et photographier

| Message                                                                                                | Cause et remède                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| « Le banc ne démarre pas »                                                                             | Une faute de code : elle est écrite juste dessous. `npx eslint src`                                                                                   |
| « Geste inconnu », « Expression inconnue », « Pièce inconnue », « Asset inconnu », « Tenue inconnue »… | Un nom mal écrit : prendre dans la liste qui suit le message, ou dans `docs/jeu.md` et `docs/assets.md`                                               |
| « n'a pas de paramètre »                                                                               | Même chose, pour un réglage d'asset : la liste des choix suit                                                                                         |
| « déborde de N fois l'image »                                                                          | Une grande pièce passe sous la caméra. Sol, mur, eau : `k.fond(mailler(geo, 3), …)` dans l'asset. Autres remèdes au début de `src/moteur/demesure.js` |
| « pixels tremblent »                                                                                   | La peinture bouge alors que rien ne bouge : chercher un `Math.random` ou un shader qui lit l'heure                                                    |
| « Sans légende sur cette machine », « Sans son texte »                                                 | Pas une panne. Scène en travail : écrire `livre/legendes/<scène>.json`                                                                                |
| « Pas de texte sur cette machine pour… » (`affiches`)                                                  | Idem : le texte d'abord, l'affiche ensuite                                                                                                            |
| Image noire, vide, ou personnage absent                                                                | La caméra est dans un mur ou dans un corps, ou `lumiere` n'atteint pas le lieu. Reculer `de`, vérifier `vers`, agrandir `rayon`                       |
| Plus de 1,3 million de triangles                                                                       | Trop pour un téléphone : moins de figurants proches, `paliers` de la foule plus courts, moins d'objets loin                                           |

## `npm run fidelite` et `npm run verifier`

| Message                                                     | Cause et remède                                                                                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| « oublié juste avant », « pas dans le livre à cet endroit » | Une légende saute, change ou déplace une phrase : la recopier depuis `livre/texte/`. Coupe voulue : la marquer « […] »               |
| « reste à illustrer »                                       | Normal en cours de route. À la fin du lot, il ne doit rester que la phrase coupée en bas de la dernière page                         |
| Un test montre `<fichier> : « sept mots du livre »`         | Du texte du livre est dans un fichier que Git suivrait : reformuler avec nos mots                                                    |
| « Des scènes déjà parues changeraient »                     | Revenir en arrière et ajouter un paramètre, une tenue ou une évolution. L'auteur l'a demandé : suivre la dernière ligne du message   |
| « Commun à des scènes déjà parues, à comparer à l'œil »     | Un fichier commun a changé : photographier deux scènes qui s'en servent, avant (`git stash`) et après (`git stash pop`), et comparer |
| « n'est plus à jour : lancer npm run catalogue »            | `npm run catalogue`                                                                                                                  |
| « annoncé … m, mesuré … m »                                 | Les `dimensions` de la fiche ne sont pas celles de l'objet : mettre les vraies                                                       |
| `Code style issues`                                         | `npm run format`                                                                                                                     |
| Une prise de vue debout manque                              | `/cadrer-telephone`                                                                                                                  |

## Page privée

| Message                                               | Cause et remède                                                                                                                                                                           |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| « La page construite est plus vieille que… »          | `npm run build`, puis reprendre `npm run livraison`                                                                                                                                       |
| « La page n'aurait ni ici ni en ligne : … »           | Une scène n'a pas son texte ou ses affiches : les faire, puis `npm run build`                                                                                                             |
| « Des scènes déjà en ligne changent »                 | Normal si on les a refaites à la demande de l'auteur. Sinon, ôter d'ici leurs fichiers dans `livre/legendes/` et `affiches/`, puis `npm run build`                                        |
| Conflit de version à la publication                   | La page a changé entre-temps : relire `list_files` et `fichiers.json`, refaire la livraison                                                                                               |
| Les outils de la page n'existent pas, ou sont refusés | Pousser le code, fabriquer `npm run fichier`, l'envoyer à l'auteur avec SendUserFile, et lui dire que sa page n'est pas encore à jour. Garder la session ouverte : son texte n'est qu'ici |

## Défauts vus par l'auteur

Demander le navigateur, la scène et une capture d'écran, si le message ne les donne pas. La lecture se fait sur un téléphone Android (360 points de large), dans Firefox et dans Chrome. Causes déjà rencontrées :

| À l'écran                                                   | Cause                                                                   | Où regarder                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------- |
| Une case montre l'image d'une autre (Firefox)               | Une image 3D recopiée hors du studio, trop tard                         | Début de `src/moteur/studio.js`                          |
| Un carré de couleur clignote sur l'image (Chrome)           | Une facette géante passe sous la caméra                                 | Début de `src/moteur/demesure.js`                        |
| La peinture frémit ou scintille                             | Deux touches à la même profondeur, ou des traits trop fins pour l'écran | `npm run capture -- --scene <id> --plan <p> --scintille` |
| Les touches ne sont pas les mêmes d'un navigateur à l'autre | Un tri au hasard                                                        | `melanger(liste)` de `creerAlea`                         |
| L'ancienne version s'affiche encore                         | La page était restée ouverte                                            | La recharger                                             |
| Le texte couvre le sujet, ou une tête est coupée            | La prise debout                                                         | `/cadrer-telephone`                                      |

Trouver la cause avant de corriger, chercher le même défaut dans les autres scènes, et ajouter un contrôle qui l'empêche de revenir. Rendu logiciel d'ici et téléphone ne montrent pas tout pareil : dire à l'auteur ce qui a été vérifié et ce qu'il doit regarder lui-même.
