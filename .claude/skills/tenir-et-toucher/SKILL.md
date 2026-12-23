---
name: tenir-et-toucher
description: Pose juste les bras, les mains et le corps des personnages 3D du livre — tenir, prendre, lâcher ou donner un objet, toucher quelqu'un ou soi-même, s'appuyer, porter, regarder, se placer à deux. Rend le geste tout prêt à recopier, mesure les défauts en quelques secondes et dit comment les corriger.
when_to_use: Dès qu'un personnage a quelque chose dans les mains, touche une chose, un meuble, quelqu'un ou son propre corps, ou change de posture, en écrivant un plan comme en le retouchant ; et chaque fois qu'un bras, un poignet, des doigts ou un objet tenu paraissent faux, sur la planche ou au téléphone. À lancer avant d'écrire saisir, tenir, appuyer ou regarder, même pour un geste qui semble simple.
argument-hint: '[scène, plan ou geste]'
---

# Tenir et toucher

Demande : $ARGUMENTS

La scène dit **où est la chose** et **de quelle façon on la tient**. Le moteur trouve seul l'épaule, le coude, le poignet et les doigts les plus à l'aise pour ce corps-là, sans traverser ni ce corps ni celui qu'il touche, et recommence à chaque image. D'où trois habitudes :

- Ne jamais tourner à la main un os du bras ou des doigts : l'angle serait faux dès que le corps, l'objet ou l'instant change.
- Un bras laid vient presque toujours de la **place** : trop loin, trop près, mal tourné. Déplacer le corps ou l'objet, pas ajouter des consignes à la main.
- Donner le moins de consignes possible. `doigts`, `paume` et `coude` ne s'écrivent que si l'image le demande.

## 1. Lire la phrase

Avant de coder : qui agit, de quelle main, sur quoi et par où, ce que fait l'autre main, où va le regard, ce qui bouge. Quand le livre ne dit pas la main, prendre celle qui est du côté de la chose et que la caméra voit, puis **garder la même d'un plan à l'autre**, comme la place de l'objet.

## 2. Partir d'un geste réglé

```bash
npm run geste -- verre table     # le code d'un geste voisin, mesuré et regardé ; sans mot : la liste
npm run asset -- pagaie          # par où se tient un objet de la bibliothèque : prendre(o, 'olive')
```

Recopier, puis changer les gens (`p.acteur`), l'objet (`p.poser`), les places. Avec d'autres corps, plus grands, plus petits ou plus vieux, neuf gestes sur dix sont justes du premier coup ; pour le dixième, la mesure (étape 4) dit de combien se déplacer. Le geste rendu est complet, et cette page dit tout ce qu'une scène peut demander à une main : ouvrir les planches d'essai en entier ou le moteur (`bras.js`, `contacts.js`, `doigts.js`, `controle.js`) coûte cher et n'apprend rien de plus.

Aucun geste ne ressemble ? Choisir la façon de tenir ici, et ouvrir le geste cité pour le reste. Toutes viennent de `src/personnages/prises.js`, où chacune est expliquée.

| Ce que fait la main                                                    | Façon de tenir                                                                      | Geste à recopier                                                          |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Se ferme sur un manche, un barreau, une corde, un verre, une bouteille | `barre({ objet, p, axe, rayon })`                                                   | `boire`, `verser`, `epee`, `baton`, `corde`, `echelle`, `rampe`, `valise` |
| Coiffe une chose ronde, ou prend par-dessus ce qui est posé            | `boule({ objet, p, rayon, paume })`                                                 | `prendre`, `ramasser`, `lancer`, `canne`                                  |
| Pince une chose fine ; écrit ; pointe un petit objet                   | `pincer({…})` ; `plume({…})` ; `braquer({…})`                                       | `fumer` ; `ecrire` ; `braquer`                                            |
| Prend un bord : rebord, livre, paquet, dossier                         | `bord({ objet, p, haut, dehors, epaisseur })`                                       | `lire`, `donner`, `muret`, `dossier`                                      |
| Se pose à plat sur une table, un mur, le sol                           | `plat({ point, normale })`                                                          | `mur`, `accoude`, `trancher`                                              |
| Porte une chose debout sur la paume                                    | `porter({ objet, rayon })`                                                          | `service`                                                                 |
| À deux mains, de part et d'autre ; mains jointes                       | `a.saisir('lr', entre({ objet, p, largeur, rond }))`                                | `caisse`, `bol`, `prier`, `applaudir`                                     |
| Frappe, du poing                                                       | `cogner({ point, normale })`                                                        | `frapper`, `frapperQuelquun`                                              |
| Se pose sur un corps, le sien ou celui de `qui`                        | `toucher({ qui, sur })` ; du dos de la main `revers` ; du bout du doigt `effleurer` | `coeur`, `consoler`, `joue`, `etreinte` ; `sueur` ; `silence`             |
| Serre un poignet, un bras, une cheville                                | `membre({ qui, de, vers, part })`                                                   | `poignet`, `entrainer`, `sonBras`, `soutenir`, `porterQuelquun`           |
| Prend une main qu'on lui tend                                          | l'un `tendre({…})`, l'autre `serrerMain({ qui, sa, face })`                         | `poigneeDeMain`, `mainDansLaMain`, `enfant`, `relever`                    |
| Reste en l'air : tendue, levée, ouverte pour parler                    | `tendre({ sur, ecart })`                                                            | `montrer`, `saluer`                                                       |
| Suit un geste filmé (coup d'épée, téléphone)                           | `a.tenir('r', objet, { p, axe, paume, main })` : là, c'est l'objet qui suit         | `sabrer`, `telephoner`                                                    |

`'lr'` donne la même prise aux deux mains, en miroir. Les repères du corps (`sur`) sont dans `docs/jeu.md`. Bras croisés, mains dans le dos, sur les hanches, au menton : des poses toutes faites, `geste: 'brasCroises'`.

## 3. Placer les corps

Une main est à l'aise entre la hanche et l'épaule, à 30 ou 45 cm devant la poitrine, coude plié. Le reste en découle :

- **Une barre se tient d'équerre avec l'avant-bras.** Elle est debout ? La main se lève à hauteur de coude ou plus haut. Le bras pend ? La barre se couche, ou se penche. C'est la première cause de poignet cassé.
- **Il manque quelques centimètres :** rapprocher, tourner ou baisser le corps plutôt que tendre le bras. Trop près donne le même message, bras replié à fond : reculer.
- **Une table est basse** pour quelqu'un debout : `geste: 'penche'`, et prendre par-dessus. Au sol : `geste: 'pencheSurSesTalons'`, la chose à 56 cm devant.
- **À deux**, entre les bassins : 32 cm pour une étreinte, 42 à 50 pour toucher une épaule ou une joue, 76 pour une poignée de main, 80 pour donner. La main du côté de l'autre, jamais celle qui croiserait la poitrine. **Celui que l'on touche entre en scène le premier.**

## 4. Mesurer, corriger, recommencer

```bash
npm run mains -- <scène> --plan <plan>
```

En quelques secondes, sans navigateur, à quatre instants : poignet cassé, main qui n'arrive pas, bras ou objet dans un corps, corps qui se traversent, pied sans appui, regard impossible. Chaque défaut vient avec un conseil chiffré (`pos`, `rot`, consigne à ôter) : l'appliquer, relancer, jusqu'à lire « à l'aise ».

| Message                                                     | Remède, dans cet ordre                                                                                         |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| « il manque N cm »                                          | Rapprocher le corps ou la chose ; se pencher ; l'autre main. Très près déjà : reculer                          |
| « poignet cassé », « avant-bras tordu », « épaule tournée » | Ôter `doigts`, `paume`, `coude` ; incliner l'objet ; lever ou baisser la main ; tourner le corps ; `pouce: -1` |
| « bras forcé, effort N »                                    | Possible, mais cela se voit : même remède                                                                      |
| « le coude entre dans son propre corps »                    | `coude: [±0.7, -1, 0]` vers l'extérieur ; éloigner la chose de la poitrine                                     |
| « le bras entre dans le corps de… »                         | La main de l'autre côté ; `evite: [b]` ; reculer d'un pas                                                      |
| « passe derrière son dos »                                  | Plier devant soi le bras que l'on tient (geste `poignet`) ; avancer la chose                                   |
| « ce que tient X entre de N cm »                            | Écarter l'objet du corps, l'incliner, le prendre plus loin de son bout                                         |
| « regarde à N° de ce qu'on lui montre »                     | Tourner le corps ; `regarder(b)` pour les yeux de quelqu'un, `regarder([x, y, z])` pour un point plus haut     |
| « aucune place voisine n'arrange ce geste »                 | Le geste est impossible ainsi : changer de prise, de pose, ou la direction de l'objet                          |

## 5. Regarder

```bash
npm run mains -- <scène> --plan <plan> --images     # chaque main de près : planche, téléphone, de côté, de derrière
```

La mesure ne voit ni un objet tourné à l'envers, ni un geste qui ne veut rien dire. Ouvrir l'image avec Read et répondre :

- Quelqu'un qui n'a pas lu la phrase nommerait-il le bon geste ? Un poing levé, l'autre main sur le biceps, est une insulte ; deux mains trop hautes sur un cou, un étranglement.
- Les doigts sont-ils autour de la chose, ni dedans, ni à côté ? Le tranchant, le goulot, l'anse sont-ils du bon côté ?
- La main se voit-elle, à l'instant zéro, sur la planche et au téléphone ? C'est l'image fixe que le lecteur voit d'abord.
- La même main que dans les plans voisins ? Autant de doigts visibles que la phrase en compte ?

## 6. Bouger

L'objet commande et la main suit : animer l'objet dans une `action`, jamais la main.

- **Prendre, lâcher :** garder la prise dans une variable et changer sa `force`, de 0 (le bras du geste) à 1 (la main sur la chose). À l'instant zéro, la chose est déjà en main. Geste `prendre`.
- **Caresser, frapper, applaudir :** changer le tableau donné à `ecart`, ou `entre.largeur`. Gestes `joue`, `frapper`, `applaudir`.
- **Verser :** le goulot reste en un point, au-dessus du verre ; `amener(bouteille, bout, goulot)` dans l'action, et la bouteille penche autour de lui. Geste `verser`.
- **Porter à la bouche :** `amener(verre, p, positionRepere(a, 'bouche'))` dans l'action ; la main suit. Geste `boire`.
- **Une porte, un couvercle :** tourner la pièce ; `prendre(porte, 'bouton')` suit le battant. Geste `ouvrir`.

Le détail (axes, objets lourds, toucher son propre corps, pieds, siège, regard) et la façon d'**ajouter un geste** qui manque : [reglages.md](reglages.md). Le lire quand deux essais n'ont pas suffi, ou pour un geste à deux qui n'est pas dans la liste.
