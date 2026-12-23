# Bibliothèque d’assets

Fichier écrit par `npm run catalogue`, à ne pas modifier à la main. Recherche : `npm run asset -- <mots>`.

Dans une scène : `p.poser('<id>', { pos: [x, y, z], rot, ech, ...paramètres })`. Mètres, Y vers le haut, avant de l’objet vers +Z, origine au sol.

## animal

### dromadaire : Dromadaire

Dromadaire noir harnaché : tapis de selle rouge à franges, collier de grelots dorés que le vent agite. Il regarde vers +Z.

- Mots-clés : dromadaire, chameau, monture, bosse, caravane, désert, harnais, grelots, clochettes, selle, orient, animal, bête, méhari, noir
- Keywords: dromedary, camel, mount, hump, caravan, desert, harness, bells, jingle, saddle, animal, black camel
- Taille : 1.05 × 2.35 × 3.7 m (largeur, hauteur, profondeur)
- Ancres : tete [0, 2.2, 2.05] ; bosse [0, 2.2, -0.25] ; grelots [0, 1, 1.3]
- Paramètre `robe` ('#2b2531') : Couleur du pelage
- Paramètre `tapis` ('#a3242c') : Couleur du tapis et des sangles
- Paramètre `vent` (1) : Force du vent sur les grelots et les pompons, 0 pour les arrêter
- Code : src/assets/animal/dromadaire/ (peinture)

## architecture

### eglise : Église à coupole

Église néoclassique : perron, six colonnes, fronton plat orné de statues, grande coupole à lanternon. La façade regarde vers +Z, origine au pied du perron.

- Mots-clés : église, coupole, dôme, colonnes, temple, basilique, monument, ville, place, trieste, italie, néoclassique, religion, palais, extérieur
- Keywords: church, dome, columns, temple, basilica, monument, city, square, trieste, italy, neoclassical, religion, exterior
- Taille : 21 × 27 × 26 m (largeur, hauteur, profondeur)
- Paramètre `pierre` ('#e2d3b4') : Couleur de la pierre
- Paramètre `dome` ('#8fa39b') : Couleur de la coupole
- Code : src/assets/architecture/eglise/ (peinture)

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

### immeuble : Immeuble ancien

Façade de ville du dix-neuvième siècle : rangées de fenêtres à volets, corniches, portes en arc au rez-de-chaussée, toit de tuiles. La façade regarde vers +Z, origine au pied de son milieu.

- Mots-clés : immeuble, façade, maison, ville, rue, quai, port, fenêtres, volets, balcon, bâtiment, palais, méditerranée, dix-neuvième, europe, extérieur
- Keywords: building, facade, house, city, street, quay, harbour, windows, shutters, balcony, palazzo, mediterranean, nineteenth century, europe, exterior
- Taille : 9.6 × 14.2 × 7.6 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (9) : Largeur de la façade, en mètres
- Paramètre `etages` (4) : Nombre de niveaux, rez-de-chaussée compris
- Paramètre `profondeur` (7) : Profondeur du bâtiment
- Paramètre `mur` ('#d8b27c') : Couleur de l’enduit
- Paramètre `volets` ('#4f6f5e') : Couleur des volets
- Paramètre `toit` ('#a9583b') : Couleur des tuiles
- Code : src/assets/architecture/immeuble/ (peinture)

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
- Paramètre `nuances` ('franches') : franches : pour des murs clairs ; douces : pour des couleurs sombres, qui sinon tourneraient au noir
- Paramètre `ouverture` (aucun) : Trou pour une fenêtre ou une porte : { mur, a, y, l, h } ; a = position du centre le long du mur, y = hauteur du bas
- Code : src/assets/architecture/piece/ (peinture)

### porte : Porte

Porte ancienne à quatre panneaux dans son chambranle, qui s’entrouvre vers l’intérieur (+Z). Origine au sol, au milieu de l’ouverture.

- Mots-clés : porte, entrée, seuil, battant, chambranle, encadrement, poignée, ouvrir, fermer, entrouverte, chambre, maison, intérieur, passage, sortie
- Keywords: door, doorway, threshold, door frame, open, ajar, handle, knob, entrance, bedroom, house, indoor
- Taille : 1.18 × 2.24 × 0.2 m (largeur, hauteur, profondeur)
- Ancres : poignee [0.38, 1.02, 0.06] ; centre [0, 1.05, 0]
- Se tient par (skill `tenir-et-toucher`) : `bouton`, de l’intérieur ; il suit le battant ; `boutonDehors`, de l’autre côté de la porte
- Paramètre `l` (0.94) : Largeur de l’ouverture
- Paramètre `h` (2.1) : Hauteur de l’ouverture
- Paramètre `angle` (0) : Ouverture du battant en radians ; la scène peut aussi tourner l’objet nommé « battant »
- Paramètre `gonds` ('gauche') : Côté des charnières, vu de l’intérieur : gauche ou droite
- Paramètre `couleur` ('#7a5236') : Couleur du bois du battant
- Paramètre `cadre` ('#5f3f2c') : Couleur du chambranle
- Code : src/assets/architecture/porte/ (peinture)

### quai : Quai de pierre

Bord de canal ou de port : grandes dalles claires, bordure de pierre de taille, mur qui descend dans l’eau et bittes d’amarrage en fonte. L’eau est du côté +Z ; origine sur le bord, à la hauteur des dalles.

- Mots-clés : quai, port, canal, dalles, pavé, berge, bord, digue, embarcadère, jetée, bitte, amarrage, pierre, sol, rue, ville, promenade, marcher
- Keywords: quay, wharf, dock, pier, harbour, harbor, canal, embankment, paving, flagstones, bollard, mooring, stone, waterfront, street
- Taille : 12 × 1.6 × 5 m (largeur, hauteur, profondeur)
- Ancres : bord [0, 0, -0.35]
- Paramètre `largeur` (12) : Longueur du quai, le long de x, en mètres
- Paramètre `profondeur` (5) : Largeur des dalles, du bord vers la ville
- Paramètre `hauteur` (1.2) : Hauteur du mur au-dessous des dalles
- Paramètre `bittes` (3) : Nombre de bittes d’amarrage
- Paramètre `pierre` ('#cbbd9f') : Couleur des dalles
- Paramètre `brosse` (1) : Taille des touches : 1 de près, 2 ou plus pour un quai lointain
- Code : src/assets/architecture/quai/ (peinture)

## cuisine

### tasse : Tasse

Tasse à anse en céramique, remplie d’une boisson sombre.

- Mots-clés : tasse, mug, café, thé, chocolat chaud, boisson, boire, céramique, vaisselle, cuisine, petit déjeuner, anse, accessoire
- Keywords: cup, mug, coffee, tea, hot chocolate, drink, ceramic, tableware, kitchen, breakfast, prop
- Taille : 0.13 × 0.1 × 0.1 m (largeur, hauteur, profondeur)
- Ancres : surface [0, 0.085, 0] ; anse [0.06, 0.05, 0]
- Se tient par (skill `tenir-et-toucher`) : `main`, une main autour ; `deuxMains`, les deux paumes autour
- Code : src/assets/cuisine/tasse/ (argile, cinema, encre, facettes, papier, peinture)

## dormeurs

### oreille : Oreille aux étranges circonvolutions

Oreille d’un être qui n’est pas humain : le pavillon s’enroule en deux spirales de chair, comme une coquille ou un labyrinthe. Le creux regarde vers +Z, l’arrière de la tête est du côté +X ; origine au point d’attache.

- Mots-clés : oreille, circonvolution, spirale, pavillon, extraterrestre, non humain, créature, étrange, coquille, labyrinthe, chair, tête, espèce
- Keywords: ear, convolutions, spiral, alien, non-human, creature, strange, shell, labyrinth, flesh, head
- Taille : 0.05 × 0.085 × 0.02 m (largeur, hauteur, profondeur)
- Paramètre `chair` ('#cb9679') : Couleur de la peau
- Paramètre `cote` ('gauche') : gauche ou droite : le sens de l’enroulement
- Code : src/assets/dormeurs/oreille/ (peinture)

### squelette : Squelette aux organes

Corps inachevé, couché dans l’air le long de x, tête vers +x, face vers le haut : un squelette entier avec poumons, cœur, foie et boyaux à l’intérieur. Origine au milieu du corps.

- Mots-clés : squelette, os, ossements, crâne, côtes, organes, cœur, poumons, boyaux, entrailles, anatomie, corps incomplet, inachevé, mort, dormeur
- Keywords: skeleton, bones, skull, ribs, organs, heart, lungs, guts, entrails, anatomy, incomplete body, unfinished, death
- Taille : 1.8 × 0.34 × 0.56 m (largeur, hauteur, profondeur)
- Ancres : crane [0.8, 0, 0] ; thorax [0.38, 0.02, 0]
- Paramètre `os` ('#e6d9b8') : Couleur des os
- Paramètre `organes` (true) : Organes visibles entre les côtes et le bassin
- Code : src/assets/dormeurs/squelette/ (peinture)

### tige : Tige rouge

Tronçon de tige de métal rouge vif, lisse et droite. Bout à bout, les tronçons font une tige sans fin.

- Mots-clés : tige, barre, barreau, poteau, tube, métal, rouge, verticale, pilier, colonne, perche, infini, dormeurs, chambre
- Keywords: rod, red rod, bar, pole, metal, tube, pillar, vertical, endless, sleepers, chamber
- Taille : 0.04 × 2.1 × 0.04 m (largeur, hauteur, profondeur)
- Se tient par (skill `tenir-et-toucher`) : `tige`, changer p pour la hauteur de la main
- Paramètre `longueur` (2.1) : Longueur du tronçon, en mètres ; origine en bas
- Paramètre `rayon` (0.017) : Rayon, en mètres
- Paramètre `couleur` ('#d21f22') : Couleur du métal
- Paramètre `fine` (false) : Touches serrées, pour un gros plan sur une main qui la tient
- Code : src/assets/dormeurs/tige/ (peinture)

## effet

### apparition : Apparition

Haute silhouette de lumière en longue robe, sans visage, qui avance bras ouverts : dieu, ange, fantôme, vision. Peinte de face, vers +Z, origine entre les pieds ; à agrandir avec « ech ».

- Mots-clés : apparition, dieu, divin, ange, fantôme, esprit, vision, lumière, silhouette, géant, robe, sacré, miracle, jugement, rêve, effet
- Keywords: apparition, god, divine, angel, ghost, spirit, vision, light being, giant, robe, sacred, judgment, dream, effect
- Taille : 1.35 × 2 × 0.1 m (largeur, hauteur, profondeur)
- Paramètre `couleurs` (['#fffdf2','#fff6d8','#ffeebb','#fbe3a0']) : Tons de la lumière, du plus vif au plus doré
- Paramètre `ombre` ('#d9a552') : Ton des plis et du contour
- Code : src/assets/effet/apparition/ (peinture)

### champ : Champ de force

Lignes de force pâles : autour d’une tige verticale, des arcs qui s’en écartent ; en cocon, une coque de filets d’air autour d’un corps couché le long de x, qui peut éclater.

- Mots-clés : champ, force, lignes de force, cocon, bulle, air, invisible, aimant, magnétisme, répulsion, énergie, protection, aura, effet
- Keywords: force field, field lines, cocoon, bubble, air, invisible, magnet, magnetism, repulsion, energy, shield, aura, effect
- Taille : 0.9 × 1.2 × 0.9 m (largeur, hauteur, profondeur)
- Paramètre `forme` ('tige') : tige : arcs autour d’un axe vertical ; cocon : coque allongée le long de x
- Paramètre `rayon` (0.45) : Distance où la force s’éteint, en mètres
- Paramètre `longueur` (1.2) : Hauteur du champ, ou longueur du cocon
- Paramètre `nombre` (14) : Nombre de lignes par coque ; il y a quatre coques autour d’une tige
- Paramètre `trait` (0.008) : Épaisseur des lignes
- Paramètre `couleurs` (['#f6fafa','#e3edf1','#d3e2ea']) : Couleurs des lignes
- Paramètre `vitesse` (0.28) : Ondes par seconde qui partent de la tige
- Paramètre `rupture` (0) : Cocon : secondes avant qu’il éclate ; 0 : il reste entier
- Paramètre `periode` (7) : Cocon : durée au bout de laquelle il se reforme
- Code : src/assets/effet/champ/ (peinture)

### eclat : Éclat

Couronne de traits qui jaillissent d’un centre : battement de cœur, choc, douleur, bruit, révélation. Face à +Z, origine au centre.

- Mots-clés : éclat, choc, impact, battement, cœur, pulsation, rayons, traits, rayonnement, douleur, cri, bruit, onde, explosion, effet, bande dessinée
- Keywords: burst, impact, heartbeat, pulse, rays, radiating lines, shock, pain, shout, sound, wave, explosion, comic effect
- Taille : 2 × 2 × 0.1 m (largeur, hauteur, profondeur)
- Paramètre `interieur` (0.4) : Rayon laissé vide au centre, en mètres
- Paramètre `exterieur` (1) : Rayon où les traits s’arrêtent
- Paramètre `nombre` (60) : Nombre de traits
- Paramètre `largeur` (0.03) : Épaisseur des traits
- Paramètre `couleurs` (['#f8ecd0','#f0c9a4','#fff7e4']) : Couleurs des traits
- Paramètre `rythme` (72) : Battements par minute ; 0 pour ne pas bouger
- Code : src/assets/effet/eclat/ (peinture)

### feu : Feu de bois

Feu vif sur des bûches croisées, avec braises et langues de flamme qui dansent. Origine au sol, au centre du foyer.

- Mots-clés : feu, flammes, flamme, bûches, braises, foyer, campement, bivouac, cheminée, cuisson, chaleur, brûler, incendie, âtre, effet
- Keywords: fire, flames, flame, campfire, logs, embers, hearth, camp, fireplace, cooking, heat, burn, effect
- Taille : 0.75 × 0.6 × 0.6 m (largeur, hauteur, profondeur)
- Ancres : braises [0, 0.08, 0]
- Paramètre `largeur` (0.6) : Largeur du foyer, en mètres
- Paramètre `hauteur` (0.55) : Hauteur des plus grandes flammes
- Paramètre `buches` (true) : Bûches et braises sous les flammes
- Paramètre `flammes` (13) : Nombre de langues de feu
- Code : src/assets/effet/feu/ (peinture)

### lueur : Lueur au sol

Nappe de lumière étirée sur un plancher : le jour ou un feu qui passe par une porte entrouverte ou une fenêtre. Origine au seuil, elle file vers +Z en s’évasant.

- Mots-clés : lueur, lumière, rai, rayon, lame de lumière, porte entrouverte, fenêtre, soleil, reflet, sol, plancher, chaleur, aube, éclairage, effet
- Keywords: light, glow, light shaft, sunbeam, ray, light on floor, open door, window, sun, dawn, heat, effect
- Taille : 1.2 × 0.03 × 3 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (0.5) : Largeur au seuil, en mètres
- Paramètre `evasement` (1.1) : Largeur à l’autre bout
- Paramètre `longueur` (3) : Portée de la lumière
- Paramètre `couleurs` (['#ffd98c','#ffc163','#ffe7ae','#f7a94c']) : Tons, du plus vif au plus éteint
- Paramètre `densite` (1) : Serrage des touches : au-dessous de 1, le sol transparaît
- Code : src/assets/effet/lueur/ (peinture)

### nuee : Nuée

Nuage bas qui roule au ras du sol, sur lequel on semble glisser. Origine au sol, au centre.

- Mots-clés : nuée, nuage, brume, brouillard, fumée, volutes, apparition, fantôme, glisser, surnaturel, rêve, vapeur au sol, effet
- Keywords: cloud, mist, fog, smoke, swirl, apparition, ghost, glide, supernatural, dream, ground fog, effect
- Taille : 1.8 × 0.4 × 1.4 m (largeur, hauteur, profondeur)
- Paramètre `rayon` (0.8) : Étendue du nuage, en mètres
- Paramètre `hauteur` (0.28) : Épaisseur du nuage
- Paramètre `couleurs` (['#d9cdd2','#c2b3c4','#eee4df','#a99bb5']) : Tons du nuage
- Paramètre `densite` (1) : Nombre de volutes
- Code : src/assets/effet/nuee/ (peinture)

### sillage : Sillage épais

Traînées de matière épaisse enroulées autour d’un corps qui tourne ou qui avance avec peine : mélasse, sirop, boue, eau lourde. Enroulées autour de l’axe x, origine au centre.

- Mots-clés : sillage, mélasse, sirop, épais, visqueux, traînée, tourbillon, liquide, bain, remous, lent, tourner, nager, effort
- Keywords: wake, molasses, syrup, thick, viscous, trail, swirl, liquid, slow, spin, swim, drag
- Taille : 1.9 × 1.2 × 1.2 m (largeur, hauteur, profondeur)
- Paramètre `rayon` (0.55) : Distance des traînées à l’axe, en mètres
- Paramètre `longueur` (1.8) : Étendue le long de l’axe
- Paramètre `nombre` (26) : Nombre de traînées
- Paramètre `trait` (0.035) : Largeur moyenne d’une traînée
- Paramètre `tour` (1.6) : Longueur d’une traînée, en radians autour de l’axe
- Paramètre `couleurs` (['#e0a552','#c8842f','#f0c987','#b06f28']) : Tons de la matière, du plus présent au plus rare
- Code : src/assets/effet/sillage/ (peinture)

### vapeur : Vapeur

Volutes de vapeur qui montent d’une boisson ou d’un plat chaud. Origine à la surface du liquide.

- Mots-clés : vapeur, volute, fumée, chaud, fumant, café, thé, soupe, tasse, marmite, effet
- Keywords: steam, vapor, smoke, hot, coffee, tea, soup, cup, effect
- Taille : 0.1 × 0.25 × 0.1 m (largeur, hauteur, profondeur)
- Paramètre `hauteur` (0.22) : Hauteur atteinte par les volutes
- Paramètre `couleur` ('#c9d3d3') : Couleur des volutes
- Code : src/assets/effet/vapeur/ (peinture)

### vitesse : Traits de vitesse

Longs traits verticaux qui défilent autour de quelqu’un qui tombe ou s’élève. Ils laissent un puits libre au centre. Origine au milieu.

- Mots-clés : vitesse, chute, tomber, traits, filets, air, vent, vertige, défilement, plongeon, ascension, mouvement, effet, bande dessinée
- Keywords: speed lines, motion lines, falling, fall, air, wind, vertigo, dive, rise, movement, comic effect
- Taille : 4 × 4 × 4 m (largeur, hauteur, profondeur)
- Paramètre `rayon` (2) : Rayon du cylindre de traits, en mètres
- Paramètre `vide` (0.5) : Rayon laissé libre au centre
- Paramètre `hauteur` (4) : Hauteur du cylindre
- Paramètre `nombre` (90) : Nombre de traits
- Paramètre `vitesse` (6) : Mètres par seconde vers le haut ; négatif vers le bas
- Paramètre `trait` (0.012) : Épaisseur des traits
- Paramètre `couleurs` (['#f3f6f5','#dfe7ea','#8f9db4']) : Couleurs des traits
- Code : src/assets/effet/vitesse/ (peinture)

### vitre : Vitre voilée

Épaisse vitre dépolie, brossée de touches pâles qui laissent deviner ce qu’il y a derrière. Elle peut se fendre, puis partir en éclats. Face à +Z, origine au centre.

- Mots-clés : vitre, verre, fenêtre, voile, dépoli, givre, glace, fêlure, fissure, craquement, éclats, briser, brisé, transparent, buée, effet
- Keywords: glass, pane, window, frosted, veil, ice, crack, shatter, shards, broken glass, translucent, fogged, effect
- Taille : 1.6 × 1 × 0.1 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (1.6) : Largeur, en mètres
- Paramètre `hauteur` (1) : Hauteur
- Paramètre `eclats` (34) : Nombre de morceaux
- Paramètre `voile` (0.8) : Part de la vitre couverte de peinture, de 0 à 1
- Paramètre `couleurs` (['#dfe6e6','#cfd8db','#eef1ec','#c2ced4']) : Tons du voile
- Paramètre `centre` ([0.1,0.05]) : Point d’où partent les fentes : [x, y]
- Paramètre `fendue` (0) : Étendue des fentes quand la vitre ne bouge pas, de 0 à 1
- Paramètre `rupture` (0) : Secondes avant qu’elle vole en éclats ; 0 : elle ne bouge pas
- Paramètre `periode` (9) : Durée au bout de laquelle elle se reforme
- Code : src/assets/effet/vitre/ (peinture)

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
- Se tient par (skill `tenir-et-toucher`) : `olive`, la main du haut, par-dessus ; `manche`, la main du bas
- Code : src/assets/embarcation/pagaie/ (argile, cinema, encre, facettes, papier, peinture)

### pirogue : Pirogue aérienne

Vaisseau étroit en forme de pirogue, d’une matière lisse vert vif, sans moteur ni support visible. Une spirale blanche, sur la proue, éclate vers la droite. La proue pointe vers +Z.

- Mots-clés : pirogue, vaisseau, aérienne, voler, volant, engin, spirale, vert, embarcation, flotter, véhicule, soucoupe
- Keywords: airship, flying canoe, pirogue, vessel, hover, spiral, green, craft, vehicle, spaceship
- Taille : 1 × 0.62 × 4.5 m (largeur, hauteur, profondeur)
- Ancres : avant [0, 0.2, 0.55] ; arriere [0, 0.2, -0.65] ; spirale [0.16, 0.4, 1.76]
- Code : src/assets/embarcation/pirogue/ (peinture)

### voilier : Voilier à deux mâts

Bateau de commerce côtier en bois : coque sombre à lisse claire, deux mâts gréés, voiles serrées sur leurs vergues ou hissées. Proue vers +Z, flottaison à la hauteur de l’origine.

- Mots-clés : voilier, bateau, navire, goélette, trabac, mâts, voiles, port, quai, mer, marine, commerce, gréement, amarré, embarcation
- Keywords: sailing ship, boat, ship, schooner, trabaccolo, masts, sails, harbour, quay, sea, merchant, rigging, moored, vessel
- Taille : 3.4 × 10.6 × 14 m (largeur, hauteur, profondeur)
- Ancres : pont [0, 1.1, 0] ; barre [0, 1.4, -4.6]
- Paramètre `coque` ('#33404a') : Couleur de la coque
- Paramètre `lisse` ('#d9c28a') : Couleur du bandeau
- Paramètre `voile` ('#d8b98c') : Couleur de la toile
- Paramètre `voiles` ('serrees') : serrees : roulées sur les vergues ; hautes : gonflées
- Paramètre `roulis` (1) : Balancement sur l’eau, 0 pour l’arrêter
- Code : src/assets/embarcation/voilier/ (peinture)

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

### sable : Vent de sable

Vent chargé de sable qui file vers +X : traînées fines, voiles bas et grains. À poser dans un désert ou devant une porte qui donne dessus.

- Mots-clés : sable, vent, simoun, sirocco, tempête de sable, poussière, désert, chaleur, souffle, bourrasque, rafale, météo, effet
- Keywords: sand, wind, sandstorm, dust, desert, heat, gust, blowing sand, weather, effect
- Taille : 6 × 2.4 × 3 m (largeur, hauteur, profondeur)
- Paramètre `zone` ([6,3]) : Longueur et profondeur couvertes, en mètres
- Paramètre `hauteur` (2.4) : Hauteur du souffle
- Paramètre `densite` (1) : 0.5 = brise, 1 = vent, 2 = tempête
- Paramètre `vitesse` (2.2) : Mètres par seconde
- Paramètre `couleur` ('#f6cf8f') : Couleur du sable en l’air
- Code : src/assets/meteo/sable/ (peinture)

## mobilier

### chaise : Chaise de cuisine

Chaise en bois à dossier ajouré, avec un coussin rouge noué. Assise à 45 cm.

- Mots-clés : chaise, siège, assise, dossier, bois, coussin, cuisine, salle à manger, s’asseoir, meuble, mobilier, intérieur, maison, taverne, café
- Keywords: chair, seat, wooden chair, kitchen chair, cushion, sit, furniture, dining, indoor
- Taille : 0.5 × 0.96 × 0.52 m (largeur, hauteur, profondeur)
- Ancres : assise [0, 0.53, 0] ; dossier [0, 0.8, -0.2]
- Se tient par (skill `tenir-et-toucher`) : `dossier`, de derrière, une main sur le haut du dossier
- Code : src/assets/mobilier/chaise/ (argile, cinema, encre, facettes, papier, peinture)

### chevet : Table de chevet

Petite table de nuit en bois sombre à dessus de marbre, un tiroir et une porte ; avec ou sans flacons de remèdes.

- Mots-clés : chevet, table de nuit, table de chevet, meuble, chambre, marbre, tiroir, flacon, remède, médicament, fiole, malade, mobilier, ancien
- Keywords: nightstand, bedside table, night table, bedroom, marble, drawer, medicine, bottle, vial, sick, furniture, antique
- Taille : 0.46 × 0.74 × 0.4 m (largeur, hauteur, profondeur)
- Ancres : dessus [0, 0.74, 0]
- Paramètre `bois` ('#6b4430') : Couleur du bois
- Paramètre `fioles` (false) : Pose trois flacons de remèdes et un verre sur le marbre
- Code : src/assets/mobilier/chevet/ (peinture)

### lampe : Lampe à pétrole

Lampe à pétrole en laiton, cheminée de verre et flamme allumée. Origine sous le pied.

- Mots-clés : lampe, pétrole, lampe à pétrole, lampe à huile, lumière, flamme, éclairage, soir, nuit, chambre, laiton, ancien, veilleuse, allumée
- Keywords: oil lamp, kerosene lamp, lamp, light, flame, evening, night, bedroom, brass, antique, lit
- Taille : 0.16 × 0.44 × 0.16 m (largeur, hauteur, profondeur)
- Ancres : flamme [0, 0.27, 0]
- Se tient par (skill `tenir-et-toucher`) : `corps`, une main autour du réservoir ; `dessous`, le pied sur la paume
- Paramètre `laiton` ('#c8913b') : Couleur du métal
- Paramètre `allumee` (true) : Flamme et halo présents
- Code : src/assets/mobilier/lampe/ (peinture)

### lit : Lit double

Lit en bois à tête haute, matelas, deux oreillers et couverture bleue rabattue sur le drap.

- Mots-clés : lit, couchette, chambre, dormir, sommeil, nuit, oreiller, couverture, drap, couette, matelas, réveil, repos, meuble, mobilier, intérieur, maison, hôtel
- Keywords: bed, double bed, bedroom, sleep, night, pillow, blanket, duvet, mattress, wake up, furniture, indoor, hotel
- Taille : 1.5 × 1.05 × 2.1 m (largeur, hauteur, profondeur)
- Ancres : couchage [0, 0.56, 0.1] ; oreiller [0.33, 0.62, -0.7] ; bord [0.75, 0.52, 0.2]
- Paramètre `bois` ('#a8633a') : Couleur des montants
- Paramètre `clair` ('#cf8f4c') : Couleur des panneaux
- Paramètre `couverture` (['#2f6f9c','#3a80ab','#27608c','#4a92b6','#2a5b93']) : Tons de la couverture, du principal aux voisins
- Paramètre `etoiles` (true) : Semis d’étoiles jaunes sur la couverture
- Paramètre `corps` (aucun) : Relief d’une personne couchée : { x, large, haut, fin } ; fin = position des pieds le long du lit
- Code : src/assets/mobilier/lit/ (argile, cinema, encre, facettes, papier, peinture)

### table : Table en bois

Table rectangulaire à tiroir, plateau en planches, avec une tasse posée dessus.

- Mots-clés : table, plateau, tiroir, bois, cuisine, salle à manger, repas, manger, bureau, écrire, meuble, mobilier, intérieur, maison, taverne, auberge
- Keywords: table, desk, wooden table, drawer, dining, kitchen, meal, furniture, indoor, tavern
- Taille : 1.2 × 0.76 × 0.72 m (largeur, hauteur, profondeur)
- Ancres : plateau [0, 0.76, 0]
- Se tient par (skill `tenir-et-toucher`) : `dessus`, une main à plat ; changer p pour l’endroit
- Paramètre `tasse` (true) : Pose une tasse sur le plateau
- Code : src/assets/mobilier/table/ (argile, cinema, encre, facettes, papier, peinture)

## nature

### arbre : Grand arbre

Un arbre de la forêt, au choix : pin au tronc roux et nu jusqu’à mi-hauteur, géant inconnu à l’écorce noire et aux longues feuilles pendantes en triangle, chêne, sapin, araucaria. Le pied est peint finement, la cime à grands coups.

- Mots-clés : arbre, pin, forêt, tronc, écorce, chêne, sapin, araucaria, feuille, branche, géant, bois, nature
- Keywords: tree, pine, forest, trunk, bark, oak, fir, leaf, branch, giant, wood
- Taille : 21 × 63 × 21 m (largeur, hauteur, profondeur)
- Paramètre `espece` ('pin') : pin (62 m), inconnu (100 m), chene (24 m), sapin (38 m) ou araucaria (34 m)
- Paramètre `finesse` (1) : Largeur des touches : 1 vu de près, 2 ou 3 au fond d’une forêt
- Code : src/assets/nature/arbre/ (peinture)

### bambou : Bouquet de hautes tiges

Une touffe de longues tiges vertes et jaunes, à nœuds, qui se penchent vers le dehors ; de fines feuilles en haut. Rappelle le bambou.

- Mots-clés : bambou, tige, touffe, bouquet, roseau, canne, plante, forêt, haut, nature
- Keywords: bamboo, cane, reed, stem, clump, plant, forest, tall
- Taille : 4.6 × 8.4 × 4.6 m (largeur, hauteur, profondeur)
- Paramètre `nombre` (20) : Nombre de tiges
- Code : src/assets/nature/bambou/ (peinture)

### champignon : Rocher-champignon

Gros rocher gris tacheté de rouge, en forme de champignon : un pied cylindrique épais et bas, un chapeau de quinze mètres de large.

- Mots-clés : champignon, rocher, pierre, granit, roche, structure, monument, chapeau, berge, gris, rouge, nature
- Keywords: mushroom, rock, stone, granite, boulder, structure, monument, cap, riverbank, landmark
- Taille : 15 × 4.5 × 15 m (largeur, hauteur, profondeur)
- Paramètre `finesse` (1) : Taille des touches : 1 de près, 2 ou 3 pour un rocher au loin
- Code : src/assets/nature/champignon/ (peinture)

### dune : Dune

Sol de désert : sable en vagues douces, crêtes éclairées et rides laissées par le vent. À poser sous un personnage, un animal ou une caravane.

- Mots-clés : dune, dunes, désert, sable, sahara, sol, terrain, plage, orient, chaleur, caravane, aride, extérieur, nature
- Keywords: dune, dunes, desert, sand, sahara, ground, terrain, beach, heat, caravan, arid, outdoor, nature
- Taille : 12 × 1.4 × 10 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (12) : Largeur du terrain, en mètres
- Paramètre `profondeur` (10) : Profondeur du terrain
- Paramètre `relief` (1.1) : Hauteur des dunes du fond ; le centre reste presque plat
- Paramètre `couleurs` (['#e2ab5e','#d99a4d','#ecbd74','#cf8c45','#e6b267']) : Tons du sable
- Code : src/assets/nature/dune/ (peinture)

### eau : Eau

Nappe d’eau peinte : fleuve, canal, port ou mer calme. Les touches se balancent ou descendent le courant. Surface à la hauteur de l’origine.

- Mots-clés : eau, fleuve, rivière, canal, mer, port, lac, courant, vagues, reflets, rive, quai, naviguer, flots, nature
- Keywords: water, river, canal, sea, harbour, lake, current, waves, reflections, shore, quay, sailing, stream, nature
- Taille : 12 × 0.1 × 10 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (12) : Largeur, le long de x, en mètres
- Paramètre `profondeur` (10) : Profondeur, le long de z
- Paramètre `couleurs` (['#3f7285','#4f8894','#335f76','#6ba0a2','#28506a']) : Tons de l’eau, du principal aux voisins
- Paramètre `reflets` (['#bfdcd2','#e9ecd6']) : Couleurs des reflets de lumière
- Paramètre `courant` (0) : Vitesse du courant vers +x, en mètres par seconde ; 0 : l’eau clapote sur place
- Paramètre `brosse` (1) : Taille des touches : 1 de près, 3 ou plus pour une grande étendue
- Code : src/assets/nature/eau/ (peinture)

### gazon : Plaine de gazon

Grande plaine ronde d’herbe très courte, très verte et très drue. Fine et piquée de brins au centre, peinte plus large au loin.

- Mots-clés : gazon, herbe, pelouse, plaine, pré, prairie, sol, terrain, champ, vert, nature, extérieur
- Keywords: grass, lawn, plain, meadow, ground, field, turf, green, nature, outdoor
- Taille : 120 × 0.1 × 120 m (largeur, hauteur, profondeur)
- Paramètre `rayon` (60) : Rayon de la plaine, en mètres
- Paramètre `brins` (0) : Rayon du tapis de brins dressés autour du centre, pour un gros plan ; 0 : aucun
- Paramètre `centre` ([0,0]) : Milieu du tapis de brins et des touches fines, [x, z]
- Paramètre `berge` (0) : Distance du centre où la plaine s’arrête du côté de -Z, au bord de l’eau ; 0 : elle ne s’arrête pas
- Code : src/assets/nature/gazon/ (peinture)

### lointain : Lointain

Toile de fond : ciel, collines, ligne d’arbres et rive au loin. À placer derrière une fenêtre ou au bout d’un paysage.

- Mots-clés : lointain, paysage, horizon, ciel, nuage, nuages, colline, collines, montagne, forêt, arrière-plan, fond, toile de fond, fleuve, rive, extérieur, nature, désert, dunes
- Keywords: background, landscape, horizon, sky, cloud, clouds, hills, mountain, forest, backdrop, river, far shore, outdoor, nature
- Taille : 6 × 3 × 0.1 m (largeur, hauteur, profondeur)
- Paramètre `largeur` (6) : Largeur de la toile, en mètres
- Paramètre `hauteur` (3) : Hauteur de la toile
- Paramètre `horizon` (0.36) : Hauteur de l’horizon, de 0 à 1
- Paramètre `temps` ('pluie') : Palette : pluie, jour, soir, nuit ou desert
- Paramètre `eau` (true) : Un fleuve au pied des collines
- Paramètre `arbres` (true) : Une ligne d’arbres sur la rive
- Paramètre `courbure` (0) : Angle total de la toile en radians : 0 = plate, 3 = elle entoure la scène
- Code : src/assets/nature/lointain/ (peinture)

### vallee : Vallée du fleuve

Toile de fond qui entoure la scène : d’un côté le fleuve, sa rive opposée et le soleil levant ; de l’autre la plaine, des collines aux arbres de toutes les couleurs ; partout, une muraille de montagnes turquoise et noir. Le fleuve est vers -Z.

- Mots-clés : vallée, fleuve, montagnes, montagne, collines, plaine, horizon, lointain, arbres en fleurs, lichen, muraille, rive, soleil levant, aube, panorama, nature
- Keywords: valley, river, mountains, hills, plain, horizon, backdrop, blossoming trees, lichen, cliff, sunrise, panorama, landscape
- Taille : 120.8 × 85.8 × 63.4 m (largeur, hauteur, profondeur)
- Paramètre `zenith` (false) : Prolonge le ciel très haut, pour qui lève la tête
- Paramètre `vers` (0) : Direction du milieu de la toile, en radians autour de la verticale : 0, le fleuve ; Math.PI, les collines
- Paramètre `arc` (3.2) : Angle peint, en radians ; ne peindre que ce que la caméra voit
- Paramètre `dore` (0) : De 0 à 1 : tout le paysage se fond dans une lumière d’or, comme dans une vision
- Paramètre `soleil` (true) : Le soleil vient de paraître au-dessus des montagnes, du côté du fleuve
- Code : src/assets/nature/vallee/ (peinture)

### vide : Vide lumineux

Fond sans fin : une voûte de grandes touches pâles qui entoure la caméra et reste derrière tout le reste. Ni ciel ni terre, ni horizon.

- Mots-clés : vide, néant, infini, brume, brouillard, gris, voûte, fond, arrière-plan, abîme, gouffre, ciel couvert, lumière diffuse, limbes
- Keywords: void, nothingness, infinity, fog, mist, grey, dome, backdrop, abyss, overcast sky, diffuse light, limbo
- Taille : 6 × 6 × 6 m (largeur, hauteur, profondeur)
- Paramètre `couleurs` (['#b9c1c6','#c3cace','#aeb7bd','#cdd2d3','#bcc2c2']) : Tons de la voûte ; leur moyenne sert de couleur à la brume
- Paramètre `centre` (aucun) : Ton plus clair autour d’une direction : { vers: [x, y, z], couleur, angle }
- Paramètre `rayon` (3) : Rayon de la voûte, en mètres ; elle suit la caméra
- Code : src/assets/nature/vide/ (peinture)

## objet

### bracelet : Bracelet transparent

Fin bracelet d’une matière transparente, prolongé par une bande de quinze centimètres. L’anneau entoure l’axe Z ; la bande descend vers -Y.

- Mots-clés : bracelet, poignet, transparent, bande, lien, attache, anneau, lanière, plastique, objet
- Keywords: bracelet, wristband, transparent, clear, strap, band, tether, ring, object
- Taille : 0.08 × 0.23 × 0.02 m (largeur, hauteur, profondeur)
- Ancres : bout [0, -0.187, 0]
- Paramètre `rayon` (0.037) : Rayon de l’anneau, en mètres
- Code : src/assets/objet/bracelet/ (peinture)

### broche : Broche

Tournebroche : deux fourches plantées, une tige de fer à manivelle et, enfilé dessus, un poulet ou un cochon de lait rôti qui tourne. Origine au sol, sous le milieu.

- Mots-clés : broche, tournebroche, rôti, poulet, cochon, viande, cuisson, cuisine, volaille, porcelet, festin, feu de camp, tourner, manivelle, repas
- Keywords: spit, rotisserie, roast, chicken, pig, suckling pig, meat, cooking, poultry, feast, campfire, turning, crank, meal
- Taille : 1.6 × 0.78 × 0.36 m (largeur, hauteur, profondeur)
- Ancres : viande [0, 0.62, 0]
- Paramètre `viande` ('poulet') : poulet ou cochon
- Paramètre `tour` (10) : Secondes pour un tour complet ; 0 : la broche est arrêtée
- Paramètre `longueur` (1.3) : Écart entre les deux fourches, en mètres
- Paramètre `hauteur` (0.62) : Hauteur de la tige au-dessus du sol
- Code : src/assets/objet/broche/ (peinture)

### cimeterre : Cimeterre

Gigantesque sabre à lame courbe et large, garde dorée. Origine au milieu de la poignée, lame vers +Y, tranchant vers +X.

- Mots-clés : cimeterre, sabre, épée, lame, arme, arme blanche, yatagan, courbe, acier, orient, bourreau, garde, combat, tranchant
- Keywords: scimitar, sabre, sword, blade, weapon, curved sword, steel, executioner, guard, fight, sharp
- Taille : 0.5 × 1.85 × 0.08 m (largeur, hauteur, profondeur)
- Ancres : poignee [0, 0, 0] ; pointe [0.1, 1.65, 0]
- Se tient par (skill `tenir-et-toucher`) : `poignee`, le poing, pouce vers la lame
- Paramètre `lame` ('#aebbc8') : Couleur de l’acier
- Paramètre `or` ('#d9a03a') : Couleur de la garde et du pommeau
- Code : src/assets/objet/cimeterre/ (peinture)

### crayon : Objet de métal

Petite tige de métal, grosse comme un crayon, lisse, au bout effilé. Couché le long de Z, la pointe vers +Z.

- Mots-clés : crayon, stylet, métal, arme, tube, petit, pointer, viser, stylo, objet
- Keywords: pencil, stylus, metal, weapon, rod, pen, aim, small, object
- Taille : 0.016 × 0.016 × 0.17 m (largeur, hauteur, profondeur)
- Se tient par (skill `tenir-et-toucher`) : `ecrire`, comme un crayon ; `pointer`, comme une arme ou une baguette
- Code : src/assets/objet/crayon/ (peinture)

### cylindre : Cylindre de métal

Cylindre de métal gris, creux et très léger, fermé par un couvercle ; ouvert, on y voit des anneaux. Les scènes le montrent quatre fois plus petit (TAILLE, dans plaine.js). Une boucle de métal est fixée au bord du couvercle, du côté de -X : le bracelet s’y attache.

- Mots-clés : cylindre, métal, récipient, boîte, bidon, couvercle, boucle, gris, attaché, poignet, charge, objet
- Keywords: cylinder, metal, container, canister, lid, buckle, grey, can, wrist, object
- Taille : 0.5 × 0.77 × 0.46 m (largeur, hauteur, profondeur)
- Ancres : boucle [-0.24, 0.735, 0]
- Se tient par (skill `tenir-et-toucher`) : `main`, à pleine main ; pouce: 1 pour frapper avec le fond ; `dessous`, debout sur la paume ; `deuxMains`, entre les deux paumes
- Paramètre `fin` (true) : Touches fines, pour un cylindre vu de près ; faux au milieu d’une foule
- Paramètre `ouvert` (0) : Angle du couvercle levé, en radians ; 0 : fermé
- Code : src/assets/objet/cylindre/ (peinture)

### drapeau : Drapeau

Drapeau à bandes horizontales qui flotte au bout de sa hampe. Origine au pied de la hampe, l’étoffe part vers +X.

- Mots-clés : drapeau, pavillon, bannière, étendard, hampe, mât, empire, pays, nation, port, navire, vent, flotter, ville
- Keywords: flag, banner, ensign, standard, pole, empire, country, nation, harbour, ship, wind, waving, city
- Taille : 1.6 × 2.6 × 0.2 m (largeur, hauteur, profondeur)
- Se tient par (skill `tenir-et-toucher`) : `hampe`, changer p pour la hauteur de la main
- Paramètre `bandes` (['#231f22','#e2b13c']) : Couleurs des bandes, de haut en bas
- Paramètre `largeur` (1.5) : Longueur de l’étoffe, en mètres
- Paramètre `hauteur` (1) : Hauteur de l’étoffe
- Paramètre `hampe` (2.6) : Hauteur de la hampe
- Paramètre `vent` (1) : Force du vent
- Code : src/assets/objet/drapeau/ (peinture)

### livre : Livre ouvert

Grand livre ancien ouvert à plat, relié de cuir. Chaque page porte du texte ou une enluminure : paradis, enfer. Origine sous le dos du livre, lisible depuis +Z.

- Mots-clés : livre, ouvrage, page, pages, lecture, lire, manuscrit, enluminure, miniature, paradis, enfer, religion, savoir, bibliothèque, grimoire
- Keywords: book, open book, page, reading, manuscript, illumination, miniature, paradise, heaven, hell, religion, knowledge, library, tome
- Taille : 0.58 × 0.06 × 0.38 m (largeur, hauteur, profondeur)
- Ancres : pageGauche [-0.14, 0.05, 0] ; pageDroite [0.14, 0.05, 0]
- Se tient par (skill `tenir-et-toucher`) : `bords`, à donner aux deux mains (lr), le livre tourné vers qui le lit
- Paramètre `gauche` ('paradis') : Page de gauche : texte, paradis ou enfer
- Paramètre `droite` ('enfer') : Page de droite : texte, paradis ou enfer
- Paramètre `cuir` ('#6b3326') : Couleur de la reliure
- Code : src/assets/objet/livre/ (peinture)

### pileDeLivres : Pile de livres

Quelques gros volumes reliés, empilés un peu de travers. Le premier est posé à plat sur l’origine.

- Mots-clés : livres, pile, volumes, bibliothèque, étude, bureau, savoir, lecture, érudit, reliure, ouvrages, recherche, voyage
- Keywords: books, stack, pile of books, volumes, library, study, desk, knowledge, reading, scholar, leather, research
- Taille : 0.34 × 0.24 × 0.26 m (largeur, hauteur, profondeur)
- Paramètre `nombre` (5) : Nombre de livres
- Paramètre `couleurs` (['#7a2d2a','#2f4a5e','#6b4a2a','#35523f','#54304a','#8a5a2c']) : Couleurs des reliures
- Code : src/assets/objet/pileDeLivres/ (peinture)

### recipient : Récipient de métal

Bol, assiette ou plat rectangulaire, vide, du même métal gris que le cylindre où il se range. À la même échelle que l’asset cylindre : les scènes le réduisent d’autant.

- Mots-clés : récipient, bol, assiette, plat, gamelle, métal, gris, vide, vaisselle, objet
- Keywords: container, bowl, plate, dish, tray, metal, grey, empty, tableware
- Taille : 0.36 × 0.085 × 0.36 m (largeur, hauteur, profondeur)
- Se tient par (skill `tenir-et-toucher`) : `deuxMains`, entre les deux paumes
- Paramètre `forme` ('bol') : bol, assiette, plat, ou anneau : celui qui le tient en place
- Code : src/assets/objet/recipient/ (peinture)

### tapis : Tapis volant

Tapis d’Orient rouge à bordure ocre et bleue, frangé aux deux bouts, qui ondule comme sur une houle. Long de 2,4 m le long de X.

- Mots-clés : tapis, tapis volant, orient, conte, mille et une nuits, voler, franges, laine, magie, persan, objet
- Keywords: carpet, flying carpet, rug, arabian nights, persian, magic, fringe, fly, tale
- Taille : 2.65 × 0.15 × 1.42 m (largeur, hauteur, profondeur)
- Code : src/assets/objet/tapis/ (peinture)

### turban : Turban

Haut turban d’étoffe claire enroulée autour de la tête. Origine au centre du crâne, à hauteur du front.

- Mots-clés : turban, coiffe, chapeau, couvre-chef, étoffe, enroulé, orient, sultan, eunuque, sérail, tête, costume, ottoman
- Keywords: turban, headdress, hat, headwear, cloth, wrapped, sultan, eunuch, seraglio, head, costume, ottoman
- Taille : 0.33 × 0.3 × 0.38 m (largeur, hauteur, profondeur)
- Paramètre `couleur` ('#e8dcc3') : Couleur de l’étoffe
- Paramètre `calotte` ('#8b1f30') : Couleur de la calotte qui dépasse au sommet
- Paramètre `tete` ([0.082,0.102]) : Demi-largeur et demi-profondeur du crâne, en mètres
- Code : src/assets/objet/turban/ (peinture)
