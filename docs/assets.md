# Bibliothèque d’assets

Fichier écrit par `npm run catalogue`, à ne pas modifier à la main. Recherche : `npm run asset -- <mots>`.

Dans une scène : `p.poser('<id>', { pos: [x, y, z], rot, ech, ...paramètres })`. Mètres, Y vers le haut, avant de l’objet vers +Z, origine au sol.

## architecture

### fenetre : Fenêtre

Fenêtre à deux battants et petits bois, avec appui et rideaux noués. Origine au milieu du bas de l’ouverture, l’intérieur est vers +Z.

- Mots-clés : fenêtre, vitre, carreau, croisée, battant, rideau, rideaux, appui, lumière, jour, intérieur, maison, chambre, regarder dehors, pluie
- Keywords: window, glass, pane, curtain, curtains, sill, light, daylight, indoor, house, bedroom, look outside, rain
- Taille : 1.95 × 1.95 × 0.3 m (largeur, hauteur, profondeur)
- Ancres : appui [0, 0.03, 0.1] ; centre [0, 0.68, 0]
- Paramètre `l` (1.3) : Largeur de l’ouverture
- Paramètre `h` (1.35) : Hauteur de l’ouverture
- Paramètre `cadre` ('#efe5cd') : Couleur du bois peint
- Paramètre `rideaux` (true) : Deux rideaux ouverts, qui bougent à peine
- Paramètre `tissu` ('#c9803e') : Couleur des rideaux
- Paramètre `pluie` (false) : Gouttes qui coulent sur les vitres
- Code : src/assets/architecture/fenetre/ (peinture)

### piece : Pièce

Une pièce de maison : plancher, deux ou trois murs et plinthes, ouverte du côté de la caméra. Un mur peut être percé pour une fenêtre.

- Mots-clés : pièce, chambre, salon, cuisine, intérieur, maison, appartement, mur, murs, sol, plancher, parquet, plinthe, décor, hôtel, auberge
- Keywords: room, bedroom, living room, kitchen, interior, house, apartment, wall, floor, wooden floor, baseboard, set, inn, hotel
- Taille : 4.4 × 2.6 × 3.6 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (4.4) : Longueur du mur du fond, en mètres
- Paramètre `profondeur` (3.6) : Longueur des murs de côté, en mètres
- Paramètre `hauteur` (2.6) : Hauteur des murs
- Paramètre `murs` (['fond','gauche']) : Murs présents : fond, gauche, droite
- Paramètre `plafond` (true) : Ferme la pièce par le haut
- Paramètre `mur` ('#7fa39b') : Couleur des murs
- Paramètre `soubassement` ('#5d7f7c') : Couleur du bas des murs
- Paramètre `bois` ('#b98350') : Couleur du plancher
- Paramètre `ouverture` (aucun) : Trou pour une fenêtre ou une porte : { mur, a, y, l, h } ; a = position du centre le long du mur, y = hauteur du bas
- Code : src/assets/architecture/piece/ (peinture)

## cuisine

### tasse : Tasse

Tasse à anse en céramique, remplie d’une boisson sombre.

- Mots-clés : tasse, mug, café, thé, chocolat chaud, boisson, boire, céramique, vaisselle, cuisine, petit déjeuner, anse, accessoire
- Keywords: cup, mug, coffee, tea, hot chocolate, drink, ceramic, tableware, kitchen, breakfast, prop
- Taille : 0.13 × 0.1 × 0.1 m (largeur, hauteur, profondeur)
- Ancres : surface [0, 0.085, 0] ; anse [0.06, 0.05, 0]
- Code : src/assets/cuisine/tasse/ (argile, cinema, encre, facettes, papier, peinture)

## effet

### vapeur : Vapeur

Volutes de vapeur qui montent d’une boisson ou d’un plat chaud. Origine à la surface du liquide.

- Mots-clés : vapeur, volute, fumée, chaud, fumant, café, thé, soupe, tasse, marmite, effet
- Keywords: steam, vapor, smoke, hot, coffee, tea, soup, cup, effect
- Taille : 0.1 × 0.25 × 0.1 m (largeur, hauteur, profondeur)
- Paramètre `hauteur` (0.22) : Hauteur atteinte par les volutes
- Paramètre `couleur` ('#c9d3d3') : Couleur des volutes
- Code : src/assets/effet/vapeur/ (peinture)

## embarcation

### canoe : Canoë

Canoë en bois à coque rouge, bancs et membrures apparents, long de 4 m. La proue pointe vers +Z.

- Mots-clés : canoë, canoe, canot, barque, bateau, embarcation, pirogue, kayak, fleuve, rivière, lac, eau, pagayer, naviguer, voyage, traversée, extérieur, coque, proue
- Keywords: canoe, boat, rowboat, kayak, river, lake, water, paddle, travel, journey, crossing, outdoor, hull
- Taille : 0.9 × 0.55 × 4 m (largeur, hauteur, profondeur)
- Ancres : banc [0, 0.3, -0.75] ; bancAvant [0, 0.3, 0.95] ; proue [0, 0.5, 1.95] ; flottaison [0, 0.12, 0]
- Paramètre `pagaie` (true) : Pose une pagaie en travers de la coque
- Code : src/assets/embarcation/canoe/ (argile, cinema, encre, facettes, papier, peinture)

### pagaie : Pagaie

Pagaie simple en bois, pale vers le bas, olive en haut du manche. Longueur 1,5 m.

- Mots-clés : pagaie, rame, aviron, pagayer, ramer, canoë, barque, bateau, manche, pale, bois, accessoire, tenir, main
- Keywords: paddle, oar, row, canoe, boat, blade, shaft, wood, prop, handheld
- Taille : 0.2 × 1.5 × 0.05 m (largeur, hauteur, profondeur)
- Ancres : olive [0, 1.48, 0] ; mainBasse [0, 0.72, 0] ; pale [0, 0.25, 0]
- Code : src/assets/embarcation/pagaie/ (argile, cinema, encre, facettes, papier, peinture)

## meteo

### pluie : Pluie

Rideau de pluie continu, dense ou léger, incliné par le vent. À poser au-dessus d’un décor extérieur ou derrière une fenêtre.

- Mots-clés : pluie, averse, pleuvoir, orage, tempête, goutte, gouttes, mouillé, temps, météo, automne, bruine, effet
- Keywords: rain, shower, raining, storm, drops, wet, weather, drizzle, effect
- Taille : 6 × 4 × 6 m (largeur, hauteur, profondeur)
- Paramètre `zone` ([6,6]) : Largeur et profondeur couvertes, en mètres
- Paramètre `hauteur` (4) : Hauteur de chute
- Paramètre `densite` (1) : 0.4 = bruine, 1 = pluie, 2 = averse
- Paramètre `vent` (0.12) : Inclinaison vers +X : mètres de côté par mètre de chute
- Paramètre `couleur` ('#dfe9f0') : Couleur des traits
- Code : src/assets/meteo/pluie/ (peinture)

## mobilier

### chaise : Chaise de cuisine

Chaise en bois à dossier ajouré, avec un coussin rouge noué. Assise à 45 cm.

- Mots-clés : chaise, siège, assise, dossier, bois, coussin, cuisine, salle à manger, s’asseoir, meuble, mobilier, intérieur, maison, taverne, café
- Keywords: chair, seat, wooden chair, kitchen chair, cushion, sit, furniture, dining, indoor
- Taille : 0.5 × 0.96 × 0.52 m (largeur, hauteur, profondeur)
- Ancres : assise [0, 0.53, 0] ; dossier [0, 0.8, -0.2]
- Code : src/assets/mobilier/chaise/ (argile, cinema, encre, facettes, papier, peinture)

### lit : Lit double

Lit en bois à tête haute, matelas, deux oreillers et couverture bleue rabattue sur le drap.

- Mots-clés : lit, couchette, chambre, dormir, sommeil, nuit, oreiller, couverture, drap, couette, matelas, réveil, repos, meuble, mobilier, intérieur, maison, hôtel
- Keywords: bed, double bed, bedroom, sleep, night, pillow, blanket, duvet, mattress, wake up, furniture, indoor, hotel
- Taille : 1.5 × 1.05 × 2.1 m (largeur, hauteur, profondeur)
- Ancres : couchage [0, 0.56, 0.1] ; oreiller [0.33, 0.62, -0.7] ; bord [0.75, 0.52, 0.2]
- Code : src/assets/mobilier/lit/ (argile, cinema, encre, facettes, papier, peinture)

### table : Table en bois

Table rectangulaire à tiroir, plateau en planches, avec une tasse posée dessus.

- Mots-clés : table, plateau, tiroir, bois, cuisine, salle à manger, repas, manger, bureau, écrire, meuble, mobilier, intérieur, maison, taverne, auberge
- Keywords: table, desk, wooden table, drawer, dining, kitchen, meal, furniture, indoor, tavern
- Taille : 1.2 × 0.76 × 0.72 m (largeur, hauteur, profondeur)
- Ancres : plateau [0, 0.76, 0]
- Paramètre `tasse` (true) : Pose une tasse sur le plateau
- Code : src/assets/mobilier/table/ (argile, cinema, encre, facettes, papier, peinture)

## nature

### lointain : Lointain

Toile de fond : ciel, collines, ligne d’arbres et rive au loin. À placer derrière une fenêtre ou au bout d’un paysage.

- Mots-clés : lointain, paysage, horizon, ciel, nuage, nuages, colline, collines, montagne, forêt, arrière-plan, fond, toile de fond, fleuve, rive, extérieur, nature
- Keywords: background, landscape, horizon, sky, cloud, clouds, hills, mountain, forest, backdrop, river, far shore, outdoor, nature
- Taille : 6 × 3 × 0.1 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (6) : Largeur de la toile, en mètres
- Paramètre `hauteur` (3) : Hauteur de la toile
- Paramètre `horizon` (0.36) : Hauteur de l’horizon, de 0 à 1
- Paramètre `temps` ('pluie') : Palette : pluie, jour, soir ou nuit
- Paramètre `eau` (true) : Un fleuve au pied des collines
- Paramètre `courbure` (0) : Angle total de la toile en radians : 0 = plate, 3 = elle entoure la scène
- Code : src/assets/nature/lointain/ (peinture)
