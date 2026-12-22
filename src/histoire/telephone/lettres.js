/**
 * Des mots peints dans le décor : sur un mur, dans le ciel, au plafond. Ils appartiennent au plateau : la caméra
 * tourne autour d'eux, un personnage peut passer devant. Le même texte reste lisible à côté, pour les lecteurs d'écran.
 */
import * as THREE from 'three';
import { creerAlea } from '../../moteur/alea.js';

const POLICE = '"Young Serif", Georgia, serif';
/** Définition de la texture, en pixels, pour la largeur du bloc. */
const LARGE = 1500;

/** Coupe un texte en aussi peu de lignes que possible, puis en fait des lignes de longueurs voisines : jamais un mot seul à la fin. */
export function equilibrer(mesurer, mots, largeur) {
  const n = mots.length;
  const long = (i, j) => mesurer(mots.slice(i, j).join(' '));
  let lignes = 1;
  for (let i = 0, j = 1; j <= n; j++)
    if (j - i > 1 && long(i, j) > largeur) {
      lignes++;
      i = j - 1;
    }
  // cout[k][j] : le meilleur découpage des j premiers mots en k lignes. Une ligne deux fois plus longue coûte quatre fois plus.
  const cout = Array.from({ length: lignes + 1 }, () => Array(n + 1).fill(Infinity));
  const coupe = Array.from({ length: lignes + 1 }, () => Array(n + 1).fill(0));
  cout[0][0] = 0;
  for (let k = 1; k <= lignes; k++)
    for (let j = 1; j <= n; j++)
      for (let i = 0; i < j; i++) {
        const l = long(i, j);
        if (cout[k - 1][i] === Infinity || (l > largeur && j - i > 1)) continue;
        const c = cout[k - 1][i] + l * l;
        if (c < cout[k][j]) [cout[k][j], coupe[k][j]] = [c, i];
      }
  const sortie = [];
  for (let k = lignes, j = n; k > 0; k--) {
    sortie.unshift(mots.slice(coupe[k][j], j).join(' '));
    j = coupe[k][j];
  }
  return sortie;
}

function materiau(texture) {
  return new THREE.ShaderMaterial({
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uMots: { value: texture }, uEcrit: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aRang; // rang du mot, plus la fraction du mot déjà parcourue
      varying vec2 vUv;
      varying float vRang;
      void main() {
        vUv = uv;
        vRang = aRang;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMots;
      uniform float uEcrit;
      varying vec2 vUv;
      varying float vRang;
      void main() {
        // Le front du pinceau est frangé : chaque poil avance un peu plus ou un peu moins.
        float poil = fract(sin(floor(vUv.y * 260.0) * 12.9898) * 43758.5453);
        float peint = smoothstep(0.0, 0.12, uEcrit - vRang - 0.35 * poil);
        gl_FragColor = texture2D(uMots, vUv) * peint;
      }`,
  });
}

/**
 * Peint un texte dans le décor d'un plateau.
 * pos : milieu du bloc ; rot : angle autour de la verticale (0 : il regarde vers +Z), ou [bascule, angle, roulis] ; largeur : celle du bloc, en mètres ;
 * taille : hauteur des lettres (corps), en mètres ; tons : couleurs des poils ; etire : allonge les lettres, pour un sol vu de biais.
 * paroles : ce qui est entre guillemets est peint plus grand (facteur) et dans ses propres tons.
 * Renvoie { ecrire(part) } : la part du texte déjà peinte, de 0 à 1.
 */
export async function peindreMots(
  p,
  texte,
  { pos, rot = 0, largeur, taille, interligne = 1.24, aligne = 'left', tons = ['#f4ead6'], etire = 1, graine = texte.length, paroles = null },
) {
  await Promise.race([document.fonts?.load(`40px ${POLICE}`, 'Aé'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  const toile = document.createElement('canvas');
  const g = toile.getContext('2d');
  const px = LARGE / largeur;
  // Blocs successifs : le récit, puis les paroles s'il y en a.
  const blocs = (paroles ? texte.split(/(«[^»]*»)/) : [texte])
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const parle = !!paroles && t.startsWith('«');
      const corps = taille * px * (parle ? paroles.facteur : 1);
      g.font = `${corps}px ${POLICE}`;
      return { corps, tons: parle ? paroles.tons : tons, lignes: equilibrer((s) => g.measureText(s).width, t.split(' '), LARGE * 0.97) };
    });
  const haut = blocs.reduce((s, b) => s + b.lignes.length * b.corps * interligne, 0);
  toile.width = LARGE;
  toile.height = Math.ceil(haut + 0.2 * taille * px);
  const r = creerAlea(`lettres/${graine}`);
  const [pos3, uv, rang, index] = [[], [], [], []];
  let mots = 0;
  let y = 0;
  g.textBaseline = 'alphabetic';
  for (const b of blocs) {
    const debut = y;
    g.font = `${b.corps}px ${POLICE}`;
    g.fillStyle = b.tons[0];
    for (const ligne of b.lignes) {
      const large = g.measureText(ligne).width;
      let x = aligne === 'center' ? (LARGE - large) / 2 : aligne === 'right' ? LARGE - large - 0.015 * LARGE : 0.015 * LARGE;
      const base = y + b.corps * (interligne * 0.5 + 0.34);
      g.fillText(ligne, x, base);
      // Un rectangle par mot : ils paraissent l'un après l'autre.
      for (const mot of ligne.split(' ')) {
        const l = g.measureText(mot).width;
        const [x0, x1] = [x - b.corps * 0.08, x + l + b.corps * 0.08];
        const [y0, y1] = [base - b.corps * 0.95, base + b.corps * 0.36];
        const n = pos3.length / 3;
        for (const [a, c, f] of [
          [x0, y1, 0],
          [x1, y1, 1],
          [x1, y0, 1],
          [x0, y0, 0],
        ]) {
          pos3.push((a - LARGE / 2) / px, ((toile.height / 2 - c) / px) * etire, 0);
          uv.push(a / LARGE, 1 - c / toile.height);
          rang.push(mots + f);
        }
        index.push(n, n + 1, n + 2, n, n + 2, n + 3);
        mots++;
        x += l + g.measureText(' ').width;
      }
      y += b.corps * interligne;
    }
    // La brosse laisse ses poils dans la couleur, sans jamais entamer la lettre.
    g.globalCompositeOperation = 'source-atop';
    for (let q = debut; q < y + b.corps * 0.2; q += b.corps * 0.055) {
      g.fillStyle = r.choix(b.tons);
      g.fillRect(0, q, LARGE, b.corps * r.entre(0.02, 0.05));
    }
    g.globalCompositeOperation = 'source-over';
  }
  const texture = new THREE.CanvasTexture(toile);
  texture.premultiplyAlpha = true;
  texture.anisotropy = 8;
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.Float32BufferAttribute(pos3, 3));
  geometrie.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometrie.setAttribute('aRang', new THREE.Float32BufferAttribute(rang, 1));
  geometrie.setIndex(index);
  const mat = materiau(texture);
  const objet = new THREE.Mesh(geometrie, mat);
  objet.name = 'mots';
  objet.renderOrder = 2;
  objet.position.set(...pos);
  // On tourne d'abord le bloc vers la caméra, puis on le couche : au sol (-), au plafond (+).
  if (Array.isArray(rot)) objet.rotation.set(...rot, 'YXZ');
  else objet.rotation.y = rot;
  p.scene.add(objet);
  p.surLiberer(() => {
    texture.dispose();
    mat.dispose();
  });
  return {
    objet,
    ecrire: (part) => (mat.uniforms.uEcrit.value = part >= 1 ? mots + 2 : part * (mots + 0.5)),
  };
}
