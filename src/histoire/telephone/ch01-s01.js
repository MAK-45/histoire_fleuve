/**
 * Chapitre 1, p. 7, au format téléphone. Les plans, les décors et les acteurs sont ceux de la planche ;
 * seule la caméra change, et parfois la place d'une chose dans le cadre (ajuster).
 *
 * cadre : cadrage debout. Puis, par proposition, ce qui lui est propre :
 * - ecran : place du texte, en % de l'image ;
 * - manhwa : taille et découpe de la case, couleur des gouttières, places des textes depuis le haut de la case, en % de la largeur ;
 * - rouleau : place du texte (haut ou bas, en % de la largeur) ; la peinture s'arrête autour de lui ; parole : ce qui est dit se détache ;
 * - decor : où les mots sont peints dans la scène, en mètres.
 */
const SEUIL = -2.8;
const PORTE = 1.35;
const MUR = -2.7;
const NUIT = '#1c1826';
const BRAISE = '#e08a3f';
const NOIR = '#08070a';
const CLAIR = ['#f6ecd8', '#fbf4e4', '#ecdfc6', '#fff9ec'];
const SOMBRE = ['#241a2e', '#2f2239', '#1c1426', '#3a2a40'];
const VIF = ['#ffb27a', '#ffc592', '#ff9d62', '#ffd2a6'];

export default {
  etreinte: {
    cadre: { de: [0.78, 1.52, -0.02], vers: [-2.1, 1.38, -0.42], focale: 36, derive: [-0.12, 0, -0.06] },
    ecran: { place: { haut: 9, gauche: 8, large: 82 } },
    manhwa: {
      format: 0.82,
      fond: [NUIT],
      apres: 38,
      textes: [{ x: 7, y: 113, l: 78 }],
      cadre: { de: [0.66, 1.42, 0.05], vers: [-2.1, 1.2, -0.42], focale: 36, derive: [-0.12, 0, -0.06] },
    },
    rouleau: { format: 0.6, texte: { x: 8, l: 80, haut: 13 } },
    decor: { mots: { pos: [MUR + 0.04, 2.15, -0.5], rot: Math.PI / 2, largeur: 2.05, taille: 0.162, tons: CLAIR } },
  },
  cri: {
    cadre: { de: [-0.95, 1.22, -0.35], vers: [-1.97, 1.3, -0.74], focale: 46, derive: [-0.05, 0, 0] },
    ecran: { place: { haut: 8, gauche: 8, large: 70 }, parole: { haut: 16.5, gauche: 8, large: 74, penche: -3 } },
    manhwa: {
      format: 0.84,
      large: 90,
      gauche: 10,
      fond: [NUIT],
      apres: 26,
      coupe: 'polygon(0 3.5%, 100% 0, 100% 96.5%, 0 100%)',
      textes: [
        { x: 6, y: -8, l: 60 },
        { x: 16, y: 15, l: 58, vers: [0.83, 1.62] },
      ],
    },
    rouleau: { format: 0.6, texte: { x: 8, l: 80, haut: 9, parole: true } },
    decor: { mots: { pos: [MUR + 0.04, 1.87, -1.0], rot: Math.PI / 2, largeur: 0.8, taille: 0.058, tons: CLAIR, paroles: { facteur: 1.75, tons: VIF } } },
  },
  porte: {
    cadre: { de: [-0.35, 1.45, 0.6], vers: [1.12, 1.02, SEUIL], focale: 39, derive: [0.1, 0, 0] },
    ecran: { place: { haut: 7, gauche: 8, large: 70 } },
    manhwa: {
      format: 0.8,
      fond: [NUIT, BRAISE],
      apres: 32,
      textes: [{ x: 7, y: 6, l: 66 }],
      cadre: { de: [-0.35, 1.45, 0.6], vers: [1.12, 0.92, SEUIL], focale: 40, derive: [0.1, 0, 0] },
    },
    rouleau: { format: 0.62, texte: { x: 8, l: 66, bas: 9 } },
    decor: { mots: { pos: [1.2, 2.535, SEUIL + 0.05], rot: 0, largeur: 2.1, taille: 0.148, aligne: 'center', tons: VIF } },
  },
  dromadaire: {
    ajuster(p) {
      const d = p.scene.getObjectByName('dromadaire');
      d.position.set(PORTE + 0.95, -0.05, SEUIL - 8.4);
      d.scale.setScalar(2.1);
    },
    cadre: { de: [PORTE - 0.02, 0.62, -0.75], vers: [PORTE + 0.01, 1.42, -3.6], focale: 38, derive: [0.08, 0, 0] },
    ecran: { place: { bas: 7, gauche: 13, large: 76 } },
    manhwa: { format: 0.46, fond: [BRAISE], textes: [{ x: 9, y: -14, l: 74 }] },
    rouleau: { format: 0.54, texte: { x: 24, l: 70, haut: 7 } },
    decor: { mots: { pos: [PORTE, 0.21, SEUIL - 0.64], rot: [-0.9, 0, 0], largeur: 1.16, taille: 0.086, etire: 1.3, aligne: 'center', tons: SOMBRE } },
  },
  grelots: {
    cadre: { de: [2.4, 1, 2.6], vers: [0.38, 1.3, 1.05], focale: 64, derive: [0.06, 0.02, 0] },
    ecran: { place: { bas: 6, gauche: 7, large: 84 } },
    manhwa: {
      format: 1.18,
      large: 84,
      gauche: 16,
      avant: -42,
      apres: 40,
      dessus: 2,
      fond: [BRAISE, NOIR],
      coupe: 'polygon(0 6%, 100% 0, 100% 94%, 0 100%)',
      cadre: { de: [2.4, 1, 2.6], vers: [0.38, 1.06, 1.05], focale: 74, derive: [0.06, 0.02, 0] },
      textes: [{ x: 7, y: 13, l: 82 }],
    },
    rouleau: { format: 0.6, texte: { x: 8, l: 82, bas: 8 } },
    decor: {
      cadre: { de: [2.4, 1, 2.6], vers: [0.38, 1.52, 1.05], focale: 64, derive: [0.06, 0.02, 0] },
      mots: { pos: [-2.31, 3.62, -1.22], rot: 0.916, largeur: 1.72, taille: 0.146, tons: SOMBRE },
    },
  },
  visage: {
    ajuster(p) {
      const [a] = p.acteurs;
      const g = a.objet.parent;
      a.objet.scale.setScalar(5);
      p.action((t) => g.position.set(PORTE + 0.03, -8.86, SEUIL - 1.5 + 0.08 * Math.sin(t * 0.5)));
    },
    cadre: { de: [PORTE - 0.3, 1.12, -0.55], vers: [PORTE, 1.15, SEUIL], focale: 35, derive: [0.08, 0, 0] },
    ecran: { place: { bas: 4.5, gauche: 7, large: 84 } },
    manhwa: { format: 0.6, fond: [NOIR], avant: 58, apres: 44, textes: [{ x: 9, y: 235, l: 82, nu: true }] },
    rouleau: { format: 0.54, texte: { x: 8, l: 84, haut: 8 } },
    decor: {
      cadre: { de: [PORTE - 0.3, 1.12, -0.35], vers: [PORTE, 1.5, SEUIL], focale: 33, derive: [0.08, 0, 0] },
      mots: { pos: [PORTE - 0.15, 2.66, SEUIL + 0.05], rot: 0, largeur: 1.32, taille: 0.11, tons: CLAIR },
    },
  },
  cimeterre: {
    cadre: { de: [0.05, 0.5, 0.95], vers: [1.13, 1.42, SEUIL + 0.5], focale: 29, derive: [0.12, 0, 0] },
    ecran: { place: { bas: 5, gauche: 7, large: 86 } },
    manhwa: { format: 0.55, fond: [NOIR], apres: 24, coupe: 'polygon(0 4%, 100% 0, 100% 100%, 0 97%)', textes: [{ x: 12, y: 162, l: 82 }] },
    rouleau: { format: 0.52, texte: { x: 8, l: 82, bas: 8 } },
    decor: {
      cadre: { de: [0.05, 0.5, 0.95], vers: [1.13, 1.2, SEUIL + 0.5], focale: 29, derive: [0.08, 0, 0] },
      mots: { pos: [0.62, 0.1, -0.4], rot: [-1.2, -0.32, 0], largeur: 0.89, taille: 0.058, etire: 1.3, tons: CLAIR },
    },
  },
  mort: {
    cadre: { de: [0.95, 0.95, 0.72], vers: [-0.96, 1.42, -0.85], focale: 27, derive: [0.08, 0, 0.04] },
    ecran: { place: { haut: 7, gauche: 7, large: 86 } },
    manhwa: { format: 0.78, fond: [NOIR], apres: 62, textes: [{ x: 9, y: 142, l: 82, nu: true }] },
    rouleau: { format: 0.56, texte: { x: 8, l: 84, haut: 8 } },
    decor: { mots: { pos: [-0.97, 2.95, -0.99], rot: [Math.PI / 2, 0.883, 0], largeur: 2.1, taille: 0.158, etire: 1.3, tons: SOMBRE } },
  },
};
