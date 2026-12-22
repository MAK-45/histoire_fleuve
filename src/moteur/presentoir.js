import * as THREE from 'three';
import { borne } from './geo.js';

/**
 * Présentoir : une petite scène de studio pour montrer un objet seul dans un style.
 * Sert au comparateur de styles, à la bibliothèque et aux captures de contrôle.
 * legende : part de l'image, en bas, laissée libre pour un titre posé par-dessus.
 */
export function creerPresentoir(style, objet, { focale = 26, socle = true, marge = 1.12, legende = 0, fond = null, studio: st } = {}) {
  const scene = new THREE.Scene();
  if (fond) scene.userData.fond = fond;
  scene.add(objet);
  objet.updateWorldMatrix(true, true);
  const boite = new THREE.Box3().setFromObject(objet);
  const centre = boite.getCenter(new THREE.Vector3());
  const taille = boite.getSize(new THREE.Vector3());
  const empreinte = Math.hypot(taille.x, taille.z) / 2;
  const rayon = Math.hypot(empreinte, taille.y / 2);
  let base = null;
  if (socle) {
    base = style.socle(Math.max(empreinte * 1.22, taille.y * 0.36), { x: taille.x, z: taille.z });
    scene.add(base);
  }
  const lumieres = style.eclairer(scene, { rayon: rayon * 1.25, vers: [0, taille.y * 0.45, 0], studio: st });
  const camera = new THREE.PerspectiveCamera(focale, 1, 0.02, 60);
  const vue = { az: 0.6, el: 0.32, zoom: 1 };
  const entier = { centre, large: empreinte, haut: taille.y };
  let zone = entier;

  /** Place la caméra en orbite ; l'objet reste entier quel que soit le format de la case. */
  function cadrer(az = vue.az, el = vue.el, zoom = vue.zoom, aspect = camera.aspect) {
    vue.az = az;
    vue.el = borne(el, -0.05, 1.45);
    vue.zoom = zoom;
    camera.aspect = aspect;
    // L'image glisse vers le haut d'une demi-légende : le sujet reste centré dans la partie libre.
    if (legende) camera.setViewOffset(1000 * aspect, 1000, 0, 500 * legende, 1000 * aspect, 1000);
    const demiV = Math.atan(Math.tan((focale * Math.PI) / 360) * (1 - legende));
    const demiH = Math.atan(Math.tan((focale * Math.PI) / 360) * aspect);
    const hauteur = (zone.haut / 2) * Math.cos(vue.el) + zone.large * Math.sin(Math.abs(vue.el));
    const d = Math.max(zone.large / Math.tan(demiH), hauteur / Math.tan(demiV)) * marge + Math.min(zone.large, 0.8) * 0.4;
    camera.position
      .set(Math.sin(vue.az) * Math.cos(vue.el), Math.sin(vue.el), Math.cos(vue.az) * Math.cos(vue.el))
      .multiplyScalar(d / zoom)
      .add(zone.centre);
    camera.lookAt(zone.centre);
    camera.near = Math.max(0.02, (d / zoom) * 0.1);
    camera.far = Math.max(60, (d / zoom) * 3);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  /** Resserre le cadre sur une partie de l'objet : viser({ centre, large, haut }), ou viser() pour tout montrer. */
  function viser(z = null) {
    zone = z ? { ...z, centre: z.centre.clone() } : entier;
    cadrer();
  }
  cadrer();
  return { scene, camera, cadrer, viser, vue, objet, base, lumieres, centre, taille, rayon };
}
