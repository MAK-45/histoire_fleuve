# Mémoire du récit

À lire avant d'illustrer, à compléter après chaque lot de pages. On y résume ce que le livre établit, avec la page. On ne recopie pas le texte (dépôt public) et on n'ajoute rien qui n'y soit pas.

**Pages reçues : 7 à 9, le début du chapitre 1.** Elles sont illustrées en entier, de `ch01-s01` à `ch01-s13` : 93 cases, une par phrase ou presque. La page 9 s'arrête en pleine chute ; la suite reprend là, à la page 10. L'auteur les garde telles quelles (22 décembre 2026) : visages, décors et cadrages sont fixés, y compris nos choix.

Une scène prévue mais pas encore tournée a déjà sa ligne dans la chronologie : `npm run reprendre` la rappelle.

## Personnages

### `triestin` : l'homme que l'on suit

- **Ces pages ne donnent pas son nom.** Dire « il » ou « l'homme de Trieste », même dans les descriptions d'images.
- Avant (p. 7, 8) : 69 ans, marié, meurt chez lui à Trieste en 1890. Goutte, foie et cœur malades, mains aux veines gonflées, une centaine de cicatrices.
- Depuis `ch01-s02` (p. 7, 8) : l'allure d'un homme de vingt-cinq ans, fort, musclé, la peau lisse. Plus de cheveux, plus un poil, plus une cicatrice, plus une douleur.
- Caractère (p. 8, 9) : il a beaucoup voyagé et beaucoup lu, connaît ce que les religions disent de l'après-vie et en riait. Il se flattait d'ignorer la peur. Une décision prise, il agit, et ne lâche qu'à bout de forces.
- Notre choix, faute d'indication : visage osseux, pommettes hautes, yeux bruns, moustache et cheveux gris plaqués, chemise de nuit écrue. Dans ses souvenirs, costume sombre, cravate rouge sombre, chapeau.

### `epouse` : sa femme

Elle le tient dans ses bras quand il meurt (p. 7). Ni nom, ni description. Notre choix : la soixantaine, cheveux châtains grisonnants relevés, robe bleu violet.

### `eunuque` : la Mort, vue par le mourant

Visage noir démesuré sous un turban, cimeterre géant, il avance comme porté par une nuée (p. 7). C'est une vision : il ne revient que si le texte le rappelle.

### Les dormeurs

Tous paraissent avoir vingt-cinq ans au plus ; il y a aussi des enfants (p. 8). Aucun ne s'éveille : il est le seul conscient (p. 9). Chacun garde sa place dans la grille (`PLACES`, dans `src/histoire/chambre.js`).

| Identifiant       | Ce qu'en dit le livre                                                                                 | Page | Où                             |
| ----------------- | ----------------------------------------------------------------------------------------------------- | ---- | ------------------------------ |
| `dormeuse-pale`   | Peau très pâle, endormie, droite et raide                                                             | 7, 8 | Deux mètres au-dessous de lui  |
| `dormeur-noir`    | Un homme noir                                                                                         | 8    | Tout près, dans le rang voisin |
| `toscan`          | Teint mat, profil toscan                                                                              | 8    | Son voisin d'un côté           |
| `asiatique`       | Une femme asiatique                                                                                   | 8    | Sa voisine de l'autre côté     |
| `nordique`        | Très grand ; avant-bras droit rouge vif sous le coude, l'épiderme manque                              | 8    | Au-delà de l'Asiatique         |
| `sans-visage`     | Homme adulte, ni peau ni muscles sur la face                                                          | 8    | À plusieurs rangs              |
| `quatre-doigts`   | Pas un humain : quatre doigts, quatre orteils, nez et lèvres de cuir noir, oreilles pleines de replis | 9    | Cinq rangées plus loin         |
| asset `squelette` | Un squelette rempli d'organes, mal distinct                                                           | 8    | Loin dans la brume             |

Notre choix pour `quatre-doigts` : des oreilles enroulées en spirale.

## Lieux

### La chambre de Trieste (p. 7), `ch01-s01`

Le texte ne nomme que la porte, qui s'ouvre cette nuit-là sur un désert. Le reste est notre choix : nuit, lampe à pétrole, murs vert olive, soubassement brun, lit de bois à couverture bordeaux. Tête du lit contre le mur de gauche ; chevet et lampe du côté de la porte ; porte dans le mur du fond, à droite, gonds à droite.

### La chambre des dormeurs (p. 7 à 9), `src/histoire/chambre.js`

- Ni sol, ni plafond, ni horizon. Lumière vive qui vient de partout, silence complet, gris où tout se perd.
- Des tiges de métal rouge vif montent et descendent à l'infini, à vingt centimètres des têtes et des pieds. Deux mètres entre un corps et celui du dessus.
- Chaque corps tourne sur son axe, un tour en dix secondes environ, retenu par une force qui le ramène à sa place et repousse quiconque approche d'une tige.
- Une tige est chaude et solide. La toucher rompt l'enveloppe qui portait le corps : il tombe.
- Nos axes : `x` le long des corps, tête vers `+x` ; `y` vers le haut ; `z` d'une rangée à l'autre. Il est à l'origine ; la tige qu'il saisit est du côté de sa tête. Écart entre deux rangées voisines, non précisé : 2,40 m.
- La brume suit sa perception : épaisse au réveil, percée peu à peu, dissipée d'un coup en `ch01-s06`. Tout reste net ensuite.

### Trieste (p. 8), case `trieste` de `ch01-s07`

Le livre ne donne que la ville, l'empire et l'année. Notre choix : un quai au soleil, des voiliers, une église à coupole, le drapeau noir et jaune de l'empire.

## Objets importants

| Objet                       | Asset                     | À la fin de `ch01-s13`                                       |
| --------------------------- | ------------------------- | ------------------------------------------------------------ |
| Les tiges rouges            | `tige`                    | Il en tient une à deux mains, suspendu, et sa chute ralentit |
| Le cimeterre, le dromadaire | `cimeterre`, `dromadaire` | Appartiennent à la vision de la mort                         |
| Les livres sur l'au-delà    | `livre`, `pileDeLivres`   | Souvenirs de ses lectures ; leurs images sont notre choix    |

## Chronologie

| Scène      | Page | Où et quand                       | Ce qui se passe                                                                          | Ce qui change                                |
| ---------- | ---- | --------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------- |
| `ch01-s01` | 7    | Sa chambre, Trieste, 1890         | Il meurt dans les bras de sa femme ; la Mort entre par la porte                          | Il est mort                                  |
| `ch01-s02` | 7    | Le néant, puis la lumière         | Plus rien, puis il rouvre les yeux, fort et guéri, dans un silence total                 | Il vit, dans un corps neuf                   |
| `ch01-s03` | 7    | La chambre des dormeurs           | Rien ne le porte ; il tend la main vers une tige rouge qui le repousse                   | Il tourne plus vite                          |
| `ch01-s04` | 7, 8 | Au même endroit                   | Il découvre la dormeuse pâle, puis des rangées entières de dormeurs                      | Il sait qu'il n'est pas le seul corps        |
| `ch01-s05` | 8    | Au même endroit                   | Il regarde son corps rajeuni ; la peur le prend                                          | Il comprend que la vieillesse a disparu      |
| `ch01-s06` | 8    | Au même endroit                   | La stupeur tombe d'un coup : il voit la grille entière, sans fond ni sommet              | L'image devient nette                        |
| `ch01-s07` | 8    | Au même endroit, puis un souvenir | Il détaille ses voisins, dont des corps inachevés, et pense à une salle funéraire géante | Il sait qu'il n'est plus à Trieste           |
| `ch01-s08` | 8, 9 | Souvenirs et retour au vide       | Aucune croyance ne ressemble à ce lieu ; il admet s'être trompé                          | Il se sait seul éveillé                      |
| `ch01-s09` | 9    | Au même endroit                   | Il repère un être qui n'est pas humain                                                   | Il n'y a pas que des hommes ici              |
| `ch01-s10` | 9    | Au même endroit                   | Il se calme, décide de sortir de là, donne un coup de jambes ; la force le ramène        | Il a un but : trouver quelqu'un qui explique |
| `ch01-s11` | 9    | Au même endroit                   | Il nage le crawl au ralenti jusqu'à toucher la tige de la main gauche                    | Le contact est fait                          |
| `ch01-s12` | 9    | Au même endroit                   | Il tombe, attrape la tige, se cogne la hanche, se brûle la paume et freine               | Il pend à la tige, à deux mains              |
| `ch01-s13` | 9    | Au même endroit                   | En face, au-delà de sa tige, toute la colonne se met à tomber, bien espacée              | Son geste a déclenché quelque chose          |

## Scènes adaptées

- **Les corps nus** (p. 8, 9). Hommes en caleçon de lin clair, femmes et enfants en tunique du même lin ; les enfants ne se voient que de loin. Le dénuement passe par les crânes lisses, la matière pâle et l'absence de tout objet. Garder ces vêtements tant que le texte n'habille pas les dormeurs autrement.
- **Deux mentions anatomiques** sont coupées dans les légendes et marquées « […] » : p. 8 (`ch01-s05`, case `ages`), p. 9 (`ch01-s09`, case `museau`).
- **Les corps inachevés** (p. 8) sont peints comme de la matière, sans sang ni souffrance : faisceaux rouges, os clairs, distance et brume.

## Choix de mise en scène à garder

- Une comparaison du texte devient une image : la volaille et le cochon à la broche, le bain épais couleur d'ambre, la vitre qui éclate, le filet qui l'enveloppe.
- Une force invisible se montre par des traits clairs peints ; un battement de cœur, par des traits chauds autour de la poitrine ou de la tempe.
- Le décor des souvenirs a sa propre lumière, chaude, contre le gris bleu de la chambre des dormeurs.

## Questions pour l'auteur

Ambiguïtés, passages illisibles, contradictions. Rayer quand c'est répondu, avec la réponse.

- ~~À quoi ressemble l'homme de Trieste avant sa mort ?~~ Les pages 7 à 9 ne le disent pas ; l'auteur garde notre proposition. Si une page le décrit plus loin, lui demander avant de changer quoi que ce soit.
- Le texte du livre peut-il entrer dans le dépôt, ou le dépôt doit-il devenir privé ? En attendant, il reste dans `livre/`, hors de Git.
