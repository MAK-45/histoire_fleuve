# Mémoire du récit

À lire avant d'illustrer, à compléter après chaque lot de pages. On y résume ce que le livre établit, avec la page. On ne recopie pas le texte (dépôt public) et on n'ajoute rien qui n'y soit pas.

**Pages reçues : 7 à 15.** Le chapitre 1 est complet (`ch01-s01` à `ch01-s16`, p. 7 à 10). Le chapitre 3 commence en bas de la p. 11 et il est complet (`ch03-s01` à `ch03-s11`, p. 11 à 15). Le haut de la p. 11, entre les deux, est écarté par l'auteur : on passe du chapitre 1 au chapitre 3, et on ne le réclame pas. La p. 15 reçue pour Monat montre le début du chapitre 4 jusqu’au sourire. Le personnage est prêt, la scène reste à illustrer.

Les scènes parues restent telles quelles, y compris nos choix : visages, décors et cadrages sont fixés.

Une scène prévue mais pas encore tournée a déjà sa ligne dans la chronologie : `npm run reprendre` la rappelle.

## Personnages

### `triestin` : Burton, l'homme que l'on suit

- **Son nom, Burton, n'arrive qu'à la p. 11** (`ch03-s01`). Dans les scènes du chapitre 1, dire « il » ou « l'homme de Trieste », même dans les descriptions d'images. Son identifiant reste `triestin` : des scènes parues l'emploient.
- Avant (p. 7, 8) : 69 ans, marié, meurt chez lui à Trieste en 1890. Goutte, foie et cœur malades, mains aux veines gonflées, une centaine de cicatrices.
- Depuis `ch01-s02` (p. 7, 8) : l'allure d'un homme de vingt-cinq ans, fort, musclé, la peau lisse. Plus de cheveux, plus un poil, plus une cicatrice, plus une douleur.
- Caractère (p. 8, 9) : il a beaucoup voyagé et beaucoup lu, connaît ce que les religions disent de l'après-vie et en riait. Il se flattait d'ignorer la peur. Une décision prise, il agit, et ne lâche qu'à bout de forces.
- Il aime compter et mesurer (p. 10). Il se croyait indifférent au péché ; la peur du Jugement le rattrape (p. 13).
- Son nom entier est donné p. 15. Il ne suit aucune religion et doute même d'un Créateur (p. 15). Il portait une grosse moustache, disparue avec le reste (p. 15).
- Depuis `ch03-s03` (p. 12) : un cylindre de métal au poignet, le gauche (notre choix).
- Notre choix, faute d'indication : visage osseux, pommettes hautes, yeux bruns, moustache et cheveux gris plaqués, chemise de nuit écrue. Dans ses souvenirs, costume sombre, cravate rouge sombre, chapeau.

### `epouse` : sa femme

Elle le tient dans ses bras quand il meurt (p. 7). Ni nom, ni description. Notre choix : la soixantaine, cheveux châtains grisonnants relevés, robe bleu violet.

### `eunuque` : la Mort, vue par le mourant

Visage noir démesuré sous un turban, cimeterre géant, il avance comme porté par une nuée (p. 7). C'est une vision : il ne revient que si le texte le rappelle.

### `passager-1` et `passager-2` : ceux de la pirogue

Deux hommes au teint brun, aux cheveux bruns et touffus, de belle allure, aux traits du Nord (p. 10). Ils parlent une langue inconnue, pleine de voyelles. `passager-1` parle ; `passager-2` vise avec l'objet de métal (répartition : notre choix). Ce sont les seuls êtres éveillés qu'il ait croisés dans la chambre, et les seuls à avoir des cheveux.

### Les gens de la plaine

Tous chauves, tous nus, tous réveillés en même temps que Burton (p. 12, 13). Aucun n'a de nom. Ceux que nous montrons de près sont dans `GENS` (`src/histoire/plaine.js`) : les reprendre plutôt que d'en inventer d'autres. `pleureuse` est la première à gémir (p. 13). La `dormeuse-pale` est couchée tout près de Burton (p. 12) ; elle dort encore quand il la voit.

### Celui qui approche (p. 15)

Une silhouette sortie de la foule, qui vient vers Burton ; ce n'est pas un humain. Le texte ne dit rien d'autre. Notre choix : une forme sombre et unie, trop haute, aux bras trop longs (`silhouette`, dans `ch03-s11.js`). Rien ne la relie encore à l'être endormi de `ch01-s09` : attendre le livre pour lui donner un corps, un visage, une couleur.

### Dieu, tel que Burton le craint et l'a vu en rêve

Une face aveuglante, une taille de montagne (p. 13), rien d'autre. Notre choix : jamais de visage. Une clarté blanche au-dessus des montagnes, puis une silhouette de lumière en longue robe (asset `apparition`), dans un paysage d'or. Il ne vient pas pour de bon : c'est une crainte, puis le souvenir d'une vision.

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

### `monat` · Le visiteur du chapitre 4

- Page 15. Burton reconnaît un dormeur de la chambre. Ce bipède rose de deux mètres a une silhouette filiforme, deux taches carmin en haut du torse, quatre doigts par main et quatre orteils longs et fins par pied. Son sourire découvre des dents proches des nôtres.
- Deux arcs noirs encadrent le visage. Un duvet brun couvre ses pommettes saillantes. Le nez présente une fente médiane et un fin rebord aux narines. Les lèvres sont noires et tombantes. Les oreilles sans lobe portent des replis spiralés.
- Le nom Monat vient de l’auteur. Ne pas l’introduire dans les légendes avant que le texte le donne. Garder `quatre-doigts` pour la vision ancienne de la p. 9. À partir du chapitre 4, appeler `p.acteur('monat')`. Même base, mêmes yeux ambrés, même crâne glabre et même caleçon de lin clair pour la lecture familiale. L’âge de la base humaine sert au modelage, celui de Monat est inconnu.
- Pour le chapitre 4 et les suivants, suivre le dessin fourni par l’auteur. Deux grands arcs noirs partent du front et retombent en pointe de part et d’autre des oreilles évasées, à hauteur des épaules. Un sillon médian descend du dôme arrondi au museau fin, entre de petits yeux obliques. Deux touffes brunes pendent des joues. Les taches carmin forment deux ovales verticaux. Les poignets sont fins, les doigts très longs et les pieds ouverts vers l’extérieur.
- Les gestes, les prises et le regard sont ceux de la troupe. Pour son premier sourire, employer l’expression commune `sourireDents`. Pour les répliques, viser les yeux de l’interlocuteur plutôt qu’une hauteur fixe.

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

### La vallée du fleuve (p. 11 à 15), `src/histoire/plaine.js`

- Un gazon court, vert et dru monte en pente douce sur deux kilomètres jusqu'à des collines boisées, larges de quatre kilomètres : arbres roses, pourpres, jaunes, mauves. Derrière, des montagnes droites comme des murs, turquoise et noir, veinées, couvertes au quart de lichen.
- Le fleuve est à cent mètres de Burton, large d'un kilomètre et demi, vert et miroitant. L'autre rive est pareille. Il fait doux ; une brise légère.
- L'est est de l'autre côté du fleuve : le soleil se lève au-dessus des montagnes d'en face.
- Couché sur le dos, Burton a les collines à sa droite et le fleuve à sa gauche.
- Nos axes : fleuve et soleil vers `-z`, collines vers `+z`. La vallée est une toile peinte à soixante mètres (`vallee`) ; près de nous, un mètre vaut un mètre. Le fleuve est donc rapproché, pour qu'on le voie.
- Des rochers de granit gris tachetés de rouge, en forme de champignon, se suivent à intervalles réguliers sur les deux rives : pied épais d'un mètre cinquante au plus, chapeau de quinze mètres (`champignon`). On ne sait pas à quoi ils servent.

### La lisière (p. 14, 15), `src/histoire/foret.js`

Entre la plaine et les collines. Un pin rouge géant, plus de soixante mètres, contre lequel Burton se tient ; à côté, un arbre d'environ cent mètres que personne ne connaît : écorce noirâtre, tronc noueux, grandes feuilles en triangle, vertes à veines rouges. Autour, des arbres proches des chênes, sapins, ifs et araucarias (les ifs ne sont pas distingués), des touffes proches du bambou, de l'herbe partout. **Aucun animal**, ni insecte ni oiseau : n'en jamais montrer ici. La foule reste loin, du côté du fleuve.

### Trieste (p. 8), case `trieste` de `ch01-s07`

Le livre ne donne que la ville, l'empire et l'année. Notre choix : un quai au soleil, des voiliers, une église à coupole, le drapeau noir et jaune de l'empire.

## Objets importants

| Objet                       | Asset                     | Où il en est à la fin de `ch03-s07`                                                                                                                                                                                                                                                                                  |
| --------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Les tiges rouges            | `tige`                    | Restées dans la chambre ; Burton doute que ce soit un rêve                                                                                                                                                                                                                                                           |
| Le cimeterre, le dromadaire | `cimeterre`, `dromadaire` | Appartiennent à la vision de la mort                                                                                                                                                                                                                                                                                 |
| La pirogue volante          | `pirogue`                 | Verte, sans support visible, spirale blanche sur la proue ; repartie on ne sait où                                                                                                                                                                                                                                   |
| L'objet de métal            | `crayon`                  | Gros comme un crayon ; pointé sur lui avant qu'il perde connaissance. Le texte ne dit pas ce qu'il fait                                                                                                                                                                                                              |
| Le cylindre                 | `cylindre`, `bracelet`    | Tient dans une main : environ 11 cm sur 18 (`TAILLE`, dans `plaine.js`), **à la demande de l'auteur**, même si la p. 12 donne des mesures plus grandes. Gris, très léger, très dur ; pend au poignet de chacun. Burton ouvre le sien p. 14. L'auteur annonce une description plus précise : refaire alors son aspect |
| Les récipients              | `recipient`               | Dans le cylindre, tenus par six anneaux : bols, assiettes, plats rectangulaires, du même gris. Tous vides ; leur usage n'est pas connu (p. 14)                                                                                                                                                                       |
| Le tapis volant             | `tapis`                   | Simple comparaison (p. 10)                                                                                                                                                                                                                                                                                           |
| Les livres sur l'au-delà    | `livre`, `pileDeLivres`   | Souvenirs de ses lectures ; leurs images sont notre choix                                                                                                                                                                                                                                                            |

## Chronologie

| Scène      | Page   | Où et quand                       | Ce qui se passe                                                                                   | Ce qui change                                            |
| ---------- | ------ | --------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `ch01-s01` | 7      | Sa chambre, Trieste, 1890         | Il meurt dans les bras de sa femme ; la Mort entre par la porte                                   | Il est mort                                              |
| `ch01-s02` | 7      | Le néant, puis la lumière         | Plus rien, puis il rouvre les yeux, fort et guéri, dans un silence total                          | Il vit, dans un corps neuf                               |
| `ch01-s03` | 7      | La chambre des dormeurs           | Rien ne le porte ; il tend la main vers une tige rouge qui le repousse                            | Il tourne plus vite                                      |
| `ch01-s04` | 7, 8   | Au même endroit                   | Il découvre la dormeuse pâle, puis des rangées entières de dormeurs                               | Il sait qu'il n'est pas le seul corps                    |
| `ch01-s05` | 8      | Au même endroit                   | Il regarde son corps rajeuni ; la peur le prend                                                   | Il comprend que la vieillesse a disparu                  |
| `ch01-s06` | 8      | Au même endroit                   | La stupeur tombe d'un coup : il voit la grille entière, sans fond ni sommet                       | L'image devient nette                                    |
| `ch01-s07` | 8      | Au même endroit, puis un souvenir | Il détaille ses voisins, dont des corps inachevés, et pense à une salle funéraire géante          | Il sait qu'il n'est plus à Trieste                       |
| `ch01-s08` | 8, 9   | Souvenirs et retour au vide       | Aucune croyance ne ressemble à ce lieu ; il admet s'être trompé                                   | Il se sait seul éveillé                                  |
| `ch01-s09` | 9      | Au même endroit                   | Il repère un être qui n'est pas humain                                                            | Il n'y a pas que des hommes ici                          |
| `ch01-s10` | 9      | Au même endroit                   | Il se calme, décide de sortir de là, donne un coup de jambes ; la force le ramène                 | Il a un but : trouver quelqu'un qui explique             |
| `ch01-s11` | 9      | Au même endroit                   | Il nage le crawl au ralenti jusqu'à toucher la tige de la main gauche                             | Le contact est fait                                      |
| `ch01-s12` | 9      | Au même endroit                   | Il tombe, attrape la tige, se cogne la hanche, se brûle la paume et freine                        | Il pend à la tige, à deux mains                          |
| `ch01-s13` | 9      | Au même endroit                   | En face, au-delà de sa tige, toute la colonne se met à tomber, bien espacée                       | Son geste a déclenché quelque chose                      |
| `ch01-s14` | 10     | Au même endroit                   | La colonne tombe en le frôlant ; il compte, renonce, se laisse glisser ; un bruit vient d'en haut | Il descend le long de la tige                            |
| `ch01-s15` | 10     | Au même endroit                   | Une pirogue verte descend jusqu'à lui ; deux hommes s'y penchent, l'un lui parle                  | Quelqu'un d'autre est éveillé                            |
| `ch01-s16` | 10     | Au même endroit                   | Tout s'immobilise ; la force le décroche et l'emporte ; on le vise, il hurle sa haine             | Il perd connaissance ; fin du chapitre 1                 |
| `ch03-s01` | 11, 12 | La vallée, au lever du soleil     | Burton s'éveille dans l'herbe, engourdi, au milieu d'une foule endormie                           | Il est sorti de la chambre                               |
| `ch03-s02` | 12     | Au même endroit                   | Il voit les rochers, s'assied, tâte son crâne et ses joues                                        | Il est sûr de n'avoir pas rêvé                           |
| `ch03-s03` | 12     | Au même endroit                   | Il découvre le cylindre attaché à son poignet, puis à celui de tous                               | Chacun a le sien                                         |
| `ch03-s04` | 13     | Au même endroit                   | Tous se lèvent, hagards et muets, font quelques pas, se touchent                                  | Burton est debout                                        |
| `ch03-s05` | 13     | Au même endroit                   | Une femme se met à crier, une autre répond au loin, puis tous                                     | La panique est générale                                  |
| `ch03-s06` | 13     | Au même endroit, puis une vision  | Il redoute le Jugement et se rappelle avoir tenu tête à Dieu                                      | La peur le gagne à son tour                              |
| `ch03-s07` | 13     | À travers la plaine               | Il s'enfuit en hurlant entre les gens, le cylindre dans les jambes                                | Il court                                                 |
| `ch03-s08` | 14     | La lisière                        | Il s'écroule sous un arbre, puis regarde la foule parler, s'embrasser, et les enfants pleurer     | Le grand cri est fini                                    |
| `ch03-s09` | 14     | La lisière                        | Il se lève et découvre les arbres géants, l'espèce inconnue, l'absence d'animaux                  | Il est sûr de ne pas être sur la Terre                   |
| `ch03-s10` | 14     | La lisière                        | Il se cherche une arme, essaie le cylindre sur un tronc, l'ouvre et le referme                    | Le cylindre est ouvert une première fois                 |
| `ch03-s11` | 15     | La lisière, puis deux souvenirs   | Il a soif mais reste sous son arbre ; quelqu'un vient vers lui, et ce n'est pas un humain         | Il sait que ce n'est pas le Jugement ; fin du chapitre 3 |

## Scènes adaptées

- **Les corps nus** (p. 8, 9). Hommes en caleçon de lin clair, femmes et enfants en tunique du même lin ; les enfants ne se voient que de loin. Le dénuement passe par les crânes lisses, la matière pâle et l'absence de tout objet. Garder ces vêtements tant que le texte n'habille pas les dormeurs autrement ; la foule de la plaine et les hommes de la pirogue (p. 10 à 15) portent les mêmes.
- **Deux mentions anatomiques** sont coupées dans les légendes et marquées « […] » : p. 8 (`ch01-s05`, case `ages`), p. 9 (`ch01-s09`, case `museau`).
- **Les corps inachevés** (p. 8) sont peints comme de la matière, sans sang ni souffrance : faisceaux rouges, os clairs, distance et brume.

## Choix de mise en scène à garder

- Une comparaison du texte devient une image : la volaille et le cochon à la broche, le bain épais couleur d'ambre, la vitre qui éclate, le filet qui l'enveloppe.
- Une révélation à la fois : les cylindres ne se montrent qu'à partir de `ch03-s03`, quand Burton remarque le sien. Ne pas en déduire qu'ils n'étaient pas là avant.
- Le contenu du cylindre se montre en vue éclatée : les six récipients flottent au-dessus, un étage chacun (`ch03-s10`, case `ouvre`).
- Pour montrer un arbre entier, `zenith` prolonge le ciel peint.
- Quand quelqu'un court, il reste sur place et la plaine tourne sous lui (`course`, dans `ch03-s07.js`) : pas de coupure.
- La même main d'une page à l'autre (notre choix, sauf mention du texte). Burton porte le cylindre au poignet gauche et s'en sert de la main droite : il le soupèse, le mesure, le cogne, l'ouvre. La Mort tient son cimeterre de la main droite ; l'homme de la pirogue, son petit objet de métal aussi.
- Une force invisible se montre par des traits clairs peints ; un battement de cœur, par des traits chauds autour de la poitrine ou de la tempe.
- Le décor des souvenirs a sa propre lumière, chaude, contre le gris bleu de la chambre des dormeurs.

## Questions pour l'auteur

Ambiguïtés, passages illisibles, contradictions. Rayer quand c'est répondu, avec la réponse.

- ~~À quoi ressemble l'homme de Trieste avant sa mort ?~~ Les pages 7 à 9 ne le disent pas ; l'auteur garde notre proposition. Si une page le décrit plus loin, lui demander avant de changer quoi que ce soit.
- Les mesures imprimées p. 12 pour le cylindre ne vont pas avec un objet qui tient dans une main. L'auteur a tranché pour la petite taille ; le texte affiché reste celui du livre.
- ~~Le texte du livre peut-il entrer dans le dépôt ?~~ Non, réponse de l'auteur : ni photos des pages, ni texte recopié, ni images du téléphone. Tout le reste (code, listes, mémoire du récit) peut y aller sans redemander, sur `Claude_work_2`.
