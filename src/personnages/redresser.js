/**
 * La base de gestes vient d'un héros de jeu d'action : même au repos, il a les jambes écartées, les genoux pliés et le
 * buste en avant. Ici, les gestes des gens ordinaires se redressent : le dos et la nuque se relèvent, les pieds se
 * rapprochent, le bassin monte et les jambes se tendent d'autant. Les bras et le visage gardent leur direction, et un
 * pied posé reste où il est.
 */
import * as THREE from 'three';

const DEBOUT = { penche: 1, large: 0.6, long: 0.25 };
/**
 * Gestes redressés. penche : ce qui reste d'inclinaison vers l'avant, en degrés ; large, long : part gardée de l'écart
 * entre les pieds, de côté et d'avant en arrière ; recul : mètres dont le bassin recule ; comme : geste dont la posture
 * debout sert de mesure, quand celui-ci passe par la position assise.
 */
export const DROITS = {
  attente: DEBOUT,
  attenteTorche: DEBOUT,
  discussion: DEBOUT,
  interagir: { ...DEBOUT, penche: 3 },
  ramasserTable: { ...DEBOUT, comme: 'attente' },
  sAsseoir: { ...DEBOUT, comme: 'attente' },
  seLever: { ...DEBOUT, comme: 'attente' },
  marche: { penche: 3, large: 0.65, long: 1, recul: 0.045 },
  marcheDigne: { penche: 0, large: 0.65, long: 1, recul: 0.045 },
  footing: { penche: 8, large: 0.7, long: 1 },
  sprint: { penche: 16, large: 0.7, long: 1 },
};

/** Part de l'inclinaison du buste que garde chaque os, et ce qu'il a en propre : la nuque avance toujours un peu. */
const DOS = { pelvis: [0.6, 0], spine_01: [0.9, 0], spine_02: [1, 0], spine_03: [1, 0], neck_01: [1, 5] };
/** Jambe tendue au plus, en part de sa longueur : le genou reste souple. */
const TENDUE = 0.996;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const X = V(1, 0, 0);

/** Moyenne glissante du minimum : une courbe douce qui ne dépasse jamais la première. boucle : la fin rejoint le début. */
function adoucir(l, r, boucle) {
  const n = l.length;
  // La dernière image d'une boucle répète la première.
  const en = (k) => (boucle ? (k + n - 1) % (n - 1) : Math.min(n - 1, Math.max(0, k)));
  const autour = Array.from({ length: 2 * r + 1 }, (_, i) => i - r);
  const bas = l.map((_, k) => Math.min(...autour.map((d) => l[en(k + d)])));
  return l.map((_, k) => autour.reduce((s, d) => s + bas[en(k + d)], 0) / autour.length);
}

/** Place de chaque os par rapport à son parent, au repos. */
const attaches = (base) => new Map([...base].map(([n, o]) => [n, o.parent ? o.p.clone().sub(base.get(o.parent).p).applyQuaternion(base.get(o.parent).q.clone().invert()) : V()]));

/** Place et orientation de chaque os, image par image. */
const deployer = (base, liens, images) =>
  images.map(({ quats, racine, bassin }) => {
    const m = new Map();
    for (const [n, o] of base) {
      const parent = m.get(o.parent);
      const place = n === 'pelvis' ? bassin : liens.get(n);
      m.set(n, parent ? { q: parent.q.clone().multiply(quats.get(n)), p: place.clone().applyQuaternion(parent.q).add(parent.p) } : { q: quats.get(n).clone(), p: racine.clone() });
    }
    return m;
  });

/** De 0, assis ou à terre, à 1, debout. */
const partDebout = (m) => THREE.MathUtils.smoothstep(m.get('pelvis').p.y - m.get('root').p.y, 0.58, 0.82);

/** Angle dont chaque os du dos se relève. */
function mesurer(base, mondes, penche) {
  const parts = mondes.map(partDebout);
  const total = parts.reduce((a, b) => a + b, 0) || 1;
  return Object.entries(DOS).map(([n, [part, propre]]) => {
    const inverse = base.get(n).q.clone().invert();
    const angle = mondes.reduce((s, m, k) => {
      const haut = V(0, 1, 0).applyQuaternion(m.get(n).q.clone().multiply(inverse));
      return s + parts[k] * Math.atan2(haut.z, haut.y);
    }, 0);
    return [n, angle / total - THREE.MathUtils.degToRad(penche * part + propre)];
  });
}

/**
 * Redresse un geste, sur place.
 * base : squelette au repos (tableBase) ; images : par image, les rotations locales de chaque os (quats), la place de la
 * racine et celle du bassin dans les axes de la racine ; modele : images du geste cité par `comme`.
 */
export function redresser(base, images, { penche, large, long, recul = 0 }, { boucle = false, modele = null } = {}) {
  const liens = attaches(base);
  const mondes = deployer(base, liens, images);
  const relever = mesurer(base, modele ? deployer(base, liens, modele) : mondes, penche);
  const jambes = ['l', 'r'].map((c) => {
    const [cuisse, mollet, pied] = [`thigh_${c}`, `calf_${c}`, `foot_${c}`];
    return { cuisse, mollet, pied, l1: liens.get(mollet).length(), l2: liens.get(pied).length() };
  });
  // Les deux pieds se rapprochent de leur milieu, le même pour tout le geste : un pied posé ne glisse pas.
  const milieu = mondes.reduce((s, m) => s + jambes.reduce((z, { pied }) => z + m.get(pied).p.z - m.get('root').p.z, 0) / 2, 0) / mondes.length;
  const pas = mondes.map((m) => {
    const r = m.get('root').p;
    const rapprocher = ({ x, y, z }) => V(r.x + (x - r.x) * large, y, r.z + milieu + (z - r.z - milieu) * long);
    return jambes.map(({ pied }) => rapprocher(m.get(pied).p));
  });
  const parts = mondes.map(partDebout);
  const neufs = mondes.map(
    (m, k) =>
      new Map(
        relever.map(([n, a]) => [
          n,
          Q()
            .setFromAxisAngle(X, -a * parts[k])
            .multiply(m.get(n).q),
        ]),
      ),
  );
  const hanche = (k, cuisse) =>
    liens
      .get(cuisse)
      .clone()
      .applyQuaternion(neufs[k].get('pelvis'))
      .add(mondes[k].get('pelvis').p)
      .add({ x: 0, y: 0, z: -recul * parts[k] });
  // De combien le bassin peut monter avant que l'une des jambes ne soit tendue.
  const permis = mondes.map((_, k) =>
    Math.min(
      ...jambes.map(({ cuisse, l1, l2 }, c) => {
        const d = pas[k][c].clone().sub(hanche(k, cuisse));
        return Math.sqrt(Math.max(0, ((l1 + l2) * TENDUE) ** 2 - d.x ** 2 - d.z ** 2)) + d.y;
      }),
    ),
  );
  const monte = adoucir(permis, 3, boucle).map((h, k) => h * parts[k]);

  images.forEach(({ quats, bassin }, k) => {
    const m = mondes[k];
    const neuf = neufs[k];
    jambes.forEach(({ cuisse, mollet, pied, l1, l2 }, c) => {
      const [A, B, C] = [cuisse, mollet, pied].map((n) => m.get(n).p);
      const a = hanche(k, cuisse).add({ x: 0, y: monte[k], z: 0 });
      const but = pas[k][c];
      const dir = but.clone().sub(a);
      const d = Math.min(dir.length(), (l1 + l2) * 0.9995);
      dir.normalize();
      // Le genou plie du même côté qu'avant.
      const pole = B.clone().sub(A);
      pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
      const b = a
        .clone()
        .addScaledVector(dir, l1 * cos)
        .addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - cos * cos)));
      const tourner = (n, avant, apres) => neuf.set(n, Q().setFromUnitVectors(avant.normalize(), apres.normalize()).multiply(m.get(n).q));
      tourner(cuisse, B.clone().sub(A), b.clone().sub(a));
      tourner(mollet, C.clone().sub(B), but.clone().sub(b));
      neuf.set(pied, m.get(pied).q);
    });
    for (const n of ['Head', 'upperarm_l', 'upperarm_r']) neuf.set(n, m.get(n).q);
    for (const c of ['l', 'r'])
      neuf.set(
        `clavicle_${c}`,
        neuf
          .get('spine_03')
          .clone()
          .multiply(quats.get(`clavicle_${c}`)),
      );
    // Chaque os corrigé se redit dans les axes de son parent, corrigé lui aussi.
    const monde = (n) => neuf.get(n) ?? m.get(n).q;
    for (const n of neuf.keys()) quats.set(n, monde(base.get(n).parent).clone().invert().multiply(monde(n)));
    bassin.add(V(0, monte[k], -recul * parts[k]).applyQuaternion(m.get('root').q.clone().invert()));
  });
}
