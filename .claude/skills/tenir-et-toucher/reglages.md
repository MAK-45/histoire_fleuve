# Réglages fins

À lire quand un geste résiste. Les chiffres viennent de gestes mesurés puis regardés ; ils valent pour un adulte de taille moyenne.

## Dans quels axes on parle

Dans les axes de quelqu'un : +x est **sa gauche**, +y le haut, +z devant lui. Un coude gauche pointe donc vers +x, un coude droit vers -x. `rot` vaut 0 quand il regarde vers +Z, `Math.PI / 2` vers +X, `-Math.PI / 2` vers -X.

| Ce qu'on donne                                                        | Dans les axes de                                                                      |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `p`, `axe`, `haut`, `dehors`, `ecart`, `doigts`, `paume` avec `objet` | l'objet                                                                               |
| `ecart`, `doigts`, `paume` avec `sur`                                 | le buste du corps touché ; `axes: 'Head'` pour le visage, `'pelvis'` pour les hanches |
| `normale`, `doigts`, `paume` avec `point`                             | celui qui agit                                                                        |
| `coude`                                                               | celui qui agit, toujours                                                              |

En miroir (`'lr'`), x change de signe **dans les axes de l'objet** : tourner l'objet comme celui qui le tient, sinon les deux mains vont du même côté.

`pouce` : le moteur choisit le côté facile. Écrire `pouce: 1` (le pouce du côté où va `axe`) pour une lame, un outil, un verre, et vérifier à l'image.

## Tenir un objet

- **Dressé devant soi** (bâton, lance, perche) : à 34 ou 36 cm devant, main à hauteur de poitrine. À deux mains : l'une à 1,36 m du sol, l'autre juste dessous, `coude: [±0.6, -1, 0.1]`. Gestes `baton`, `berger`.
- **Sur l'épaule** (lame, rame) : la main à hauteur d'épaule, coude ouvert à 125°, l'objet couché en arrière, sa garde à 5 cm de la mâchoire. Plan `mort` de `src/histoire/scenes/ch01-s01.js`.
- **Pour frapper du bout** (cylindre, pilon) : à 40 cm devant et 1,45 m du sol, l'axe levé de 45°, le coude plus bas que la main. Un objet dans le prolongement du bras tendu est impossible à tenir.
- **Lourd, au bout du bras** (valise, seau, lanterne) : l'objet a son propre balancement et la main le suit, l'anse un peu plus haut que la main qui pend, la paume vers la cuisse. Geste `valise`.
- **Tirer une corde :** se mettre de profil ; la corde passe en travers, devant le ventre. Geste `corde`.
- **Écrire :** pincer à 3 ou 4 cm de la pointe, le stylo penché de 30° vers le bras. Geste `ecrire`.
- **Attablé :** `geste: 'attable'`, `assise: 0.545`, le bord de la table à 25 cm du bassin. Accoudé : `geste: 'accoude'`, la table 17 cm plus près.
- **Grimper :** le corps à 42 cm des barreaux et 20 cm plus haut que le sol, une main et le pied opposé en haut. Geste `echelle`.
- **Un objet accroché au corps** sans être tenu (sac, carquois, bracelet) : `a.accrocher(objet, 'spine_03')`. Sur la tête : `a.coiffer(objet)`.

## Toucher son propre corps

- Facile, sans autre consigne : joue, tempe, oreille, cou, gorge, crâne, épaule opposée, ventre, genou, hanche. `toucher({ sur: 'joueG' })` suffit.
- Le front : du dos de la main, `revers`. La bouche, le menton : gestes `stupeur`, `silence`, `menton`.
- Son propre bras : `membre`, jamais `toucher`, l'avant-bras plié devant soi, la paume vers le ciel ; l'autre main vers `part: 0.42`. La main qui tient l'autre bras se pose d'elle-même en second.
- Regarder ses mains : coudes bas, mains à hauteur de poitrine, `tendre({ sur: 'sternum', ecart: [0.15, 0.13, 0.27], main: 'ouverte', doigts: [-0.3, 0.95, 0.1], paume: [0, 0, -1] })`, et la caméra un peu au-dessus.
- Montrer sa main, compter ses doigts : une main ouverte vue de dos cache son pouce ; `main: 'ecartee'` l'étale sur le côté.
- Montrer ce qui pend au poignet : la main pas plus haut que l'épaule, les doigts vers le bas et l'avant.

## À deux

- L'ordre d'entrée en scène compte : celui que l'on touche d'abord, celui qui touche ensuite. Les corps se mettent en place dans cet ordre.
- **Une étreinte :** le plus grand passe par-dessus, mains sur les omoplates ; l'autre par-dessous, mains sur les côtes.
- **Tirer par le poignet :** tous deux du même côté, gauche sur gauche, celui qui tire à demi tourné, à 56 cm. Sinon son bras passe derrière son dos.
- **Soutenir quelqu'un qui marche :** flanc contre flanc, les bassins à 41 cm, celui qui aide un demi-pas en arrière et tourné de 10° vers l'autre. Le bras du blessé passe derrière la nuque et retombe devant l'épaule d'en face ; on le tient par le poignet, l'autre main au flanc. Geste `soutenir`.
- **Se tenir la main :** bras bout à bout (saluer, relever, un enfant), `serrerMain({ qui, sa })` ; bras qui pendent côte à côte, `face: false`.
- **Relever quelqu'un :** `geste: 'reclamer'` avance déjà le bras gauche ; les deux tendent la gauche.
- **Donner :** l'objet commande. Celui qui donne le tient par les côtés, l'autre le prend par le bord d'en face. Pour qu'il change de mains, monter la `force` de celui qui prend, bouger l'objet, puis baisser celle de celui qui donne.
- **Porter dans ses bras :** pose `porte` pour l'un, `porter` pour l'autre ; un bras sous le dos, l'autre sous les genoux. Geste `porterQuelquun`.
- Très grand face à très petit : une distance réglée pour deux adultes ne vaut plus, `npm run mains` donne la bonne.

## Le reste du corps

- **Choisir d'abord la pose**, dans `docs/jeu.md` : elle fait les neuf dixièmes de l'attitude, les mains le reste. Entre deux poses, les mélanger : `a.melanger({ marche: 0.5, penche: 0.35, debout: 0.15 })` ; pencher tout le corps d'un côté : `a.objet.rotation.z = 0.12`. Une pose filmée (`marche`, `coupEpee`) garde ses mains en mouvement ; pour une main précise, partir d'une pose tenue.
- **Les pieds** touchent le sol tout seuls. Sur une marche, un barreau, un étrier : `a.appuyer('l', { objet, p })`.
- **Le siège :** `assise` est la hauteur où l'on s'assoit. Trop haut, on flotte ; trop bas, on s'enfonce : cela ne se mesure pas, le regarder de côté.
- **Le regard :** `regarder(b)` suit les yeux de quelqu'un, `regarder(objet)` le milieu d'une chose, `regarder([x, y, z])` un point. `tete`, de 0 à 1 : la part que prend la tête, 0.6 si l'on ne dit rien. La tête tourne de 50° au plus, les yeux de 30° ; au-delà de 109°, le regard est perdu : tourner le corps. Quelqu'un qui agit regarde ce qu'il fait, ou celui à qui il le fait.
- **Le buste et l'épaule** ne se plient pas pour atteindre : si le geste demande de se pencher, il faut une pose penchée (`penche`, `accoude`, `pencheSurSesTalons`, `reclamer`), ou une nouvelle (`/creer-personnage`).

## Ajouter un geste qui manque

Le livre en demandera d'autres. Un geste réglé une fois ne se cherche plus jamais :

1. Le mettre au point dans la scène, jusqu'à « à l'aise » et une belle image.
2. Le recopier en `essai(id, nom, mots, alt, jouer, cadre)` dans `src/histoire/scenes/essai-objets.js` (une personne et une chose) ou `src/histoire/scenes/essai-corps.js` (soi, un meuble, quelqu'un), avec les figurants `lui`, `elle`, `enfant`. `mots` : ce qu'on taperait pour le trouver, verbes, objets, synonymes.
3. `npm run mains -- essai-objets --plan <id> --images`, regarder.
4. `npm run catalogue`, puis `npm test` : dès lors, un test mesure ce geste à chaque changement du moteur.

Un objet de la bibliothèque que l'on tient dit par où dans sa fiche : `prises: { anse: { par: 'barre', p: [0, 0.33, 0], axe: [1, 0, 0], rayon: 0.006, pour: 'au bout du bras' } }`. La scène écrit `a.saisir('r', prendre(o, 'anse'))`, et un test vérifie que la main tombe sur l'objet.

Ne pas modifier un geste ni une pose déjà employés : des scènes parues s'en servent.
