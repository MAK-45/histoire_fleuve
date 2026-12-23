/**
 * L'atelier : monte les plans d'une scène sans navigateur et sans rien peindre. Les corps y sont habillés, à leur taille, et bougent
 * comme dans la page ; seules manquent leurs mailles. De quoi mesurer les bras et les mains de tout le livre en quelques secondes.
 *
 *   const A = await atelier();
 *   const scene = await A.lireScene('ch03-s10');
 *   const p = await A.monter('ch03-s10', scene.plans[0]);
 *   A.avancer(p, 0, 2.9);          // joue le plan de 0 à 2,9 s
 *   A.controler(p);                // voir src/personnages/controle.js
 *   await A.fermer();
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { RACINE } from './fiches.js';

/** Les morphologies de public/corps/, lues sur le disque : la page, elle, les demande au serveur. */
export function servirCorps() {
  globalThis.fetch = async (url) => {
    const nom = String(url).split('corps/').pop().split('?')[0];
    const octets = await readFile(join(RACINE, 'public/corps', nom));
    return new Response(octets, { headers: { 'content-length': String(octets.length) } });
  };
}

/** La foule se peint sur des mailles : ici, une foule vide. Personne n'y tient rien. */
const sansFoule = {
  name: 'sans-foule',
  enforce: 'pre',
  transform(code, id) {
    if (!id.split('?')[0].endsWith('/personnages/foule.js')) return null;
    return `import * as THREE from 'three';
      const vide = () => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
        g.setIndex([0, 0, 0]);
        g.userData.partage = true;
        return g;
      };
      export const modelerFoule = async (gens) => gens.map(() => ({ niveaux: [vide(), vide(), vide(), vide()], taille: 1.7 }));
      export class Foule { constructor() { this.objet = new THREE.Group(); } maj() {} liberer() {} }`;
  },
};

const VISAGE = { exprimer() {}, maj() {} };

/** Habille un corps sans le peindre : son volume, l'épaisseur des étoffes, et de quoi le poser au sol. */
function sansPeinture(Personnage, lireTronc) {
  Object.assign(Personnage.prototype, {
    async construire(tenue = this.adn.tenue) {
      const { corps } = this.paquet;
      const portees = this.ajusterTenue(tenue);
      const caches = new Set();
      for (const { piece, cache } of portees) for (const v of piece.caches) if (!cache || cache(corps.sommets, v)) caches.add(v);
      this.tronc = lireTronc(this, portees);
      this.habits = { portees, caches };
      this.lieux = null;
      this.etats = new WeakMap();
      this.visage = VISAGE;
      this.tenue = tenue;
      return this;
    },
    doubler() {
      const d = new Personnage(this.paquet, this.adn, { style: this.style, neutre: this.neutre });
      for (const k of ['tronc', 'habits', 'tenue', 'visage', 'contacts']) d[k] = this[k];
      return d;
    },
    // La peau d'un pied nu tient lieu de semelle : un centimètre d'écart au sol.
    temoins() {
      if (this.points) return this.points;
      const { corps } = this.paquet;
      const p = this.neutre;
      const assis = new Set(['pelvis', 'thigh_l', 'thigh_r'].map((n) => corps.os.findIndex((o) => o.nom === n)));
      const vus = [...new Set(corps.affichage.de)].filter((_, k) => k % 3 === 0);
      this.points = vus.map((i) => {
        const o = [0, 1, 2, 3].map((k) => corps.peau.os[i * 4 + k]);
        const w = [0, 1, 2, 3].map((k) => corps.peau.poids[i * 4 + k] / 255);
        return { x: p[i * 3], y: p[i * 3 + 1], z: p[i * 3 + 2], o, w, assise: assis.has(o[w.indexOf(Math.max(...w))]) };
      });
      return this.points;
    },
  });
}

export async function atelier() {
  const { createServer } = await import('vite');
  const vite = await createServer({
    configFile: false,
    root: RACINE,
    plugins: [sansFoule],
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  servirCorps();
  const charger = (f) => vite.ssrLoadModule(f);
  const [{ Plateau }, { Personnage }, { STYLES }, { chargerPaquet }, { lireTronc }, controle] = await Promise.all(
    ['histoire/plateau', 'personnages/personnage', 'styles/index', 'personnages/paquet', 'personnages/volumes', 'personnages/controle'].map((f) => charger(`/src/${f}.js`)),
  );
  await chargerPaquet();
  sansPeinture(Personnage, lireTronc);
  return {
    charger,
    ...controle,
    /** Toutes les scènes du dossier, planches d'essai comprises, dans l'ordre. */
    scenes: (await readdir(join(RACINE, 'src/histoire/scenes')))
      .filter((f) => f.endsWith('.js'))
      .map((f) => f.slice(0, -3))
      .sort(),
    lireScene: async (id) => (await charger(`/src/histoire/scenes/${id}.js`)).default,
    /** Le plateau d'un plan, les corps en place, tel qu'on le voit au premier instant. */
    async monter(id, plan) {
      const p = new Plateau(STYLES.peinture, { format: plan.format, scene: id });
      await plan.tourner(p);
      p.camera.aspect = plan.format;
      for (let i = 0; i < 4; i++) p.maj(0, 0.3);
      p.scene.updateMatrixWorld();
      return p;
    },
    /** Joue le plan d'un instant à l'autre, par petits pas (en secondes). */
    avancer(p, de, a, pas = 0.1) {
      for (let x = de + pas; x < a - 1e-6; x += pas) p.maj(x, pas);
      p.maj(a, 0.05);
      p.scene.updateMatrixWorld();
    },
    fermer: () => vite.close(),
  };
}
