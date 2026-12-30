# Jeu des acteurs

Fichier écrit par `npm run catalogue`, à ne pas modifier à la main. Tout se demande par son identifiant.

## Gestes animés

`p.acteur('<id>', { geste: 'marche' })` ou `a.jouer('marche')`.

- Au repos : `attente` Attente ; `discussion` Discuter debout ; `attenteTorche` Tenir une torche ; `accroupi` Accroupi ; `assis` Assis ; `assisDiscussion` Discuter assis
- Se déplacer : `marche` Marcher ; `marcheDigne` Marche solennelle ; `footing` Trottiner ; `sprint` Courir ; `marcheAccroupie` Avancer accroupi ; `nage` Nager ; `surPlace` Surnager
- Agir : `interagir` Actionner ; `ramasserTable` Ramasser ; `reparerAGenoux` Réparer à genoux ; `pousser` Pousser ; `conduite` Conduire ; `danse` Danser ; `sAsseoir` S’asseoir ; `seLever` Se lever
- Bondir : `saut` Sauter ; `enLAir` En l’air ; `atterrissage` Atterrir ; `roulade` Roulade
- Affronter : `directGauche` Direct gauche ; `directDroit` Direct droit ; `coupTorse` Touché au torse ; `coupTete` Touché à la tête ; `gardeEpee` Garde à l’épée ; `coupEpee` Coup d’épée ; `chuteFinale` S’effondrer

## Poses

Tenues sans bouger, à part la respiration ; elles se demandent comme les gestes. Passer de l’une à l’autre se fait en fondu : `a.jouer(id, { fondu: 0.6 })`. En ajouter une : `src/personnages/poses.js`.

- Au sol ou sur un siège : `debout` Debout, détendu ; `mainsHanches` Mains sur les hanches ; `brasCroises` Bras croisés ; `mainsDos` Mains dans le dos ; `pensif` Pensif, main au menton ; `telephone` Au téléphone ; `boire` Boire une gorgée ; `pointer` Montrer du doigt ; `lire` Lire, debout ; `porter` Porter une charge ; `assisChaise` Assis, mains sur les cuisses ; `attable` Attablé, mains arrondies ; `accoude` Attablé, penché en avant, à s’accouder ; `assisSol` Assis par terre, en tailleur ; `genouxContreSoi` Assis, genoux contre soi ; `aGenoux` À genoux ; `surSesTalons` À genoux, assis sur les talons ; `pencheSurSesTalons` Assis sur les talons, le buste penché en avant ; `allonge` Allongé sur le dos ; `surUnCoude` Couché sur le dos, dressé sur les coudes ; `viser` À genoux, la main droite fermée sur un petit objet ; `defier` Campé debout, le poing droit fermé, à lever ; `plainte` À genoux, tête et épaules rejetées en arrière ; `implorer` À genoux, les bras levés au ciel ; `platVentre` À plat ventre, le visage dans l’herbe ; `dormirCote` Endormi sur le côté ; `alite` Alité, le buste soutenu ; `bercer` Assise dans un lit, quelqu’un dans les bras ; `glisser` Dressé, un sabre levé dans la main droite ; `reclamer` Penché, la main gauche tendue vers quelqu’un ; `penche` Debout, penché en avant au-dessus d’une table ; `assisCanoe` Pagayer
- Sans appui, le bassin à l’origine : `dormeur` En suspens, endormi ; `porte` Porté dans des bras, étendu sur le dos ; `suspendu` En suspens, éveillé ; `seRedresser` En suspens, essayant de se redresser ; `tendreLaMain` En suspens, la main droite tendue au-dessus de la tête ; `tendreLaMainGauche` En suspens, la main gauche tendue au-dessus de la tête ; `battreDesBras` En suspens, bras affolés, premier temps ; `battreDesBras2` En suspens, bras affolés, second temps ; `pencherLaTete` En suspens, la tête penchée vers son propre corps ; `regarderSesMains` En suspens, les deux mains levées devant les yeux ; `ramasse` En suspens, jambes ramassées ; `detente` En suspens, jambes détendues d’un coup ; `crawl1` Crawl, bras gauche en avant ; `crawl2` Crawl, le bras gauche tire ; `crawl3` Crawl, bras droit en avant ; `crawl4` Crawl, le bras droit tire ; `chute` En chute, membres écartés ; `chuteUneMain` En chute, retenu par la main gauche ; `accroche` Agrippé à une tige, les deux mains au-dessus de la tête

## Expressions

`p.acteur('<id>', { expression: 'peur' })` ou `a.exprimer('peur', 0.7)`, la force allant de 0 à 1.

- `neutre`, `sourire`, `sourireDents`, `rire`, `fouRire`, `tristesse`, `colere`, `determination`, `peur`, `cri`, `surprise`, `degout`, `mefiance`, `effort`, `douleur`, `fatigue`, `concentration`, `reverie`, `sommeil`

## Tenir, toucher, s’appuyer

Skill `tenir-et-toucher`. `npm run geste -- <mots>` rend le code d’un de ces gestes, réglé et prêt à recopier.

- Une personne et une chose : `boire` Porter un verre à ses lèvres ; `prendre` Prendre une chose, puis la lâcher ; `verser` Verser à boire ; `fumer` Une cigarette entre les doigts ; `telephoner` Un appareil contre l’oreille ; `ecrire` Écrire à une table ; `lire` Un livre ouvert dans les deux mains ; `porte` La main sur un bouton de porte ; `ouvrir` Ouvrir une porte ; `caisse` Porter une caisse à deux mains ; `bol` Un bol entre les paumes ; `valise` Une valise au bout du bras ; `canne` S’appuyer sur une canne ; `baton` Un long bâton planté ; `epee` Brandir une lame ; `sabrer` Une lame qui suit un geste filmé ; `pagaie` Pagayer, une main en haut, une main en bas ; `corde` Tirer sur une corde ; `trancher` Couper du pain ; `service` Porter un verre sur la paume ; `lancer` Une pierre prête à partir ; `echelle` Grimper à une échelle ; `rampe` Les deux mains sur une rampe ; `muret` Une main sur un rebord ; `mur` Une main à plat contre un mur ; `frapper` Frapper à une porte ; `ramasser` Prendre une chose posée au sol ; `braquer` Pointer un petit objet ; `arc` Bander un arc
- Sur soi, sur un meuble, à deux : `visage` Le visage dans les mains ; `oreilles` Se boucher les oreilles ; `coeur` La main sur le cœur ; `sueur` S’essuyer le front ; `nuque` La main derrière la nuque ; `stupeur` La main devant la bouche ; `silence` Un doigt sur les lèvres ; `tete` Se prendre la tête ; `croises` Les bras croisés ; `dos` Les mains dans le dos ; `hanches` Les poings sur les hanches ; `menton` La main au menton ; `poignet` Se frotter le poignet ; `prier` Les mains jointes ; `applaudir` Applaudir ; `montrer` Montrer au loin ; `saluer` Faire signe de la main ; `accoude` Accoudé, la joue dans la main ; `dossier` La main sur le dossier d’une chaise ; `poigneeDeMain` Une poignée de main ; `mainDansLaMain` Main dans la main ; `enfant` Tenir un enfant par la main ; `etreinte` Une étreinte ; `consoler` Une main sur l’épaule ; `joue` Une caresse sur la joue ; `entrainer` Tirer quelqu’un par le poignet ; `relever` Aider quelqu’un à se relever ; `frapperQuelquun` Un coup de poing ; `donner` Remettre un objet ; `sonBras` S’accrocher au bras de quelqu’un ; `porterQuelquun` Porter quelqu’un dans ses bras ; `soutenir` Soutenir un blessé ; `guider` Une main dans le dos ; `berger` S’appuyer des deux mains

## Repères du corps

`positionRepere(a, 'sternum')`, de `src/personnages/contacts.js`, donne ce point dans la pose du moment. Un nom qui finit par G existe aussi avec D.

- `menton`, `bouche`, `nez`, `front`, `crane`, `gorge`, `nuque`, `sternum`, `ventre`, `dos`, `reins`, `joueG`, `tempeG`, `oreilleG`, `couG`, `gorgeG`, `epauleG`, `omoplateG`, `cotesG`, `poitrineG`, `brasG`, `coudeG`, `avantBrasG`, `poignetG`, `mainG`, `flancG`, `hancheG`, `cuisseG`, `genouG`, `tibiaG`, `molletG`, `chevilleG`, `piedG`

## Vêtements, coiffures, barbes

Une tenue : `{ haut: { piece, couleur }, bas, chaussures, couvreChef }`. Une pièce à plusieurs étoffes prend `teintes: { tissu: { couleur }, … }`.

- haut : `tshirt` T-shirt ; `tshirtAmple` T-shirt ample, homme ; `tshirtAjuste` T-shirt ajusté, femme ; `tshirtLong` Manches longues ; `chemise` Chemise rentrée, homme ; `chemiseRayee` Chemise rayée, homme ; `chemisier` Chemisier rayé, femme ; `veste` Veste de toile, femme (tissu, chemise) ; `costume` Costume cravate, homme (tissu, chemise) ; `salopette` Salopette de travail, homme, d’une pièce (tissu, tshirt) ; `corsage` Corsage à col montant, femme ; `chemiseNuit` Chemise de nuit, d’une pièce ; `tunique` Linge : fourreau, femme, d’une pièce
- bas : `jean` Jean droit ; `jeanUse` Jean usé ; `jeanAjuste` Jean ajusté, femme ; `pantalon` Pantalon droit ; `legging` Collant de sport, femme ; `jupe` Jupe, femme ; `jupeLongue` Jupe longue, femme ; `calecon` Linge : caleçon, homme
- chaussures : `baskets` Baskets ; `tennis` Tennis ; `derbies` Derbies ; `mocassins` Mocassins ; `bottines` Bottines, femme ; `montagne` Chaussures de marche (cuir, chaussette)
- couvreChef : `fedora` Chapeau ; `fedoraIncline` Chapeau incliné
- cheveux.coupe : `courtNet` Court net ; `courtMeche` Court, frange balayée ; `plaque` Plaqué en arrière ; `meche` Mèche sur le côté ; `rase` Ras ; `chauve` Chauve ; `afro` Afro ; `carre` Carré ; `carreAsymetrique` Carré plongeant ; `tresse` Tresse ; `queueDeCheval` Queue de cheval ; `long` Longs lisses
- barbe.modele : `aucune` Rasé de près ; `troisJours` Barbe de trois jours ; `courte` Courte ; `moyenne` Fournie ; `longue` Longue ; `moustache` Moustache ; `bouc` Bouc
