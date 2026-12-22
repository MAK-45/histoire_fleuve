/**
 * Une passe de subdivision de Loop : arrondit la silhouette anguleuse des pièces peu détaillées (chevelures).
 * Le plan de subdivision ne dépend que de la pièce : il est calculé une fois, puis appliqué à chaque personnage.
 */

/** @returns {{ piece: object, appliquer: (q: Float32Array) => Float32Array }} */
export function lisser(piece) {
  if (piece.lissee) return piece.lissee;
  const n = piece.ref.length / 3;
  const m = piece.sommet.length;
  const tri = piece.panneaux.flatMap((p) => [...p.index]);
  // Arêtes entre sommets uniques, avec les sommets opposés de chaque triangle voisin.
  const aretes = new Map();
  const cle = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a);
  for (let i = 0; i < tri.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const a = piece.sommet[tri[i + k]];
      const b = piece.sommet[tri[i + ((k + 1) % 3)]];
      const c = piece.sommet[tri[i + ((k + 2) % 3)]];
      const e = cle(a, b);
      if (!aretes.has(e)) aretes.set(e, { a, b, id: n + aretes.size, vis: [] });
      aretes.get(e).vis.push(c);
    }
  const voisins = Array.from({ length: n }, () => []);
  const bords = Array.from({ length: n }, () => []);
  for (const { a, b, vis } of aretes.values()) {
    voisins[a].push(b);
    voisins[b].push(a);
    if (vis.length !== 2) {
      bords[a].push(b);
      bords[b].push(a);
    }
  }
  // Combinaisons linéaires des anciens sommets.
  const debut = [0];
  const de = [];
  const poids = [];
  const ligne = (l) => {
    for (const [i, w] of l) {
      de.push(i);
      poids.push(w);
    }
    debut.push(de.length);
  };
  for (let v = 0; v < n; v++) {
    const [b, t] = [bords[v], voisins[v]];
    if (b.length === 2)
      ligne([
        [v, 0.75],
        [b[0], 0.125],
        [b[1], 0.125],
      ]);
    else if (b.length || t.length < 3) ligne([[v, 1]]);
    else {
      const w = t.length === 3 ? 3 / 16 : 3 / (8 * t.length);
      ligne([[v, 1 - w * t.length], ...t.map((x) => [x, w])]);
    }
  }
  for (const { a, b, vis } of aretes.values())
    ligne(
      vis.length === 2
        ? [
            [a, 0.375],
            [b, 0.375],
            [vis[0], 0.125],
            [vis[1], 0.125],
          ]
        : [
            [a, 0.5],
            [b, 0.5],
          ],
    );

  // Sommets affichés : un milieu par arête affichée, pour respecter les coutures de la texture.
  const sommet = [...piece.sommet];
  const uv = [...piece.uv];
  const milieux = new Map();
  const milieu = (i, j) => {
    const c = cle(i, j);
    if (!milieux.has(c)) {
      milieux.set(c, sommet.length);
      sommet.push(aretes.get(cle(piece.sommet[i], piece.sommet[j])).id);
      uv.push((piece.uv[i * 2] + piece.uv[j * 2]) / 2, (piece.uv[i * 2 + 1] + piece.uv[j * 2 + 1]) / 2);
    }
    return milieux.get(c);
  };
  const panneaux = piece.panneaux.map((p) => {
    const l = [];
    for (let i = 0; i < p.index.length; i += 3) {
      const [a, b, c] = [p.index[i], p.index[i + 1], p.index[i + 2]];
      const [d, e, f] = [milieu(a, b), milieu(b, c), milieu(c, a)];
      l.push(a, d, f, d, b, e, f, e, c, d, e, f);
    }
    return { ...p, index: l };
  });
  const total = sommet.length;
  const Index = total > 65535 ? Uint32Array : Uint16Array;
  for (const p of panneaux) p.index = Index.from(p.index);
  const appliquer = (q) => {
    const r = new Float32Array((debut.length - 1) * 3);
    for (let v = 0; v < debut.length - 1; v++)
      for (let k = debut[v]; k < debut[v + 1]; k++) {
        const s = de[k] * 3;
        r[v * 3] += q[s] * poids[k];
        r[v * 3 + 1] += q[s + 1] * poids[k];
        r[v * 3 + 2] += q[s + 2] * poids[k];
      }
    return r;
  };
  // Un nouveau sommet suit les mêmes os que l'arête dont il est le milieu.
  const origine = new Uint32Array(n + aretes.size);
  for (let i = 0; i < n; i++) origine[i] = i;
  for (const { a, id } of aretes.values()) origine[id] = a;
  const ref = new Uint16Array(origine.length * 3);
  const pds = new Float32Array(origine.length * 3);
  origine.forEach((o, i) => {
    ref.set(piece.ref.subarray(o * 3, o * 3 + 3), i * 3);
    pds.set(piece.poids.subarray(o * 3, o * 3 + 3), i * 3);
  });
  piece.lissee = {
    piece: {
      ...piece,
      ref,
      poids: pds,
      sommet: Uint32Array.from(sommet),
      uv: Float32Array.from(uv),
      panneaux,
      peau: null,
      indexUnique: null,
      lissee: null,
      triangles: tri.length / 3,
      anciens: m,
    },
    appliquer,
  };
  return piece.lissee;
}
