#!/usr/bin/env python3
"""Fabrique le paquet « corps » de la page (public/corps/) à partir des données libres de MakeHuman.

    python3 -I scripts/corps/preparer.py --makehuman <dépôt cloné> --paquet <dossier data du paquet> [--quoi tout]

Étapes : `geometrie` (corps, morphologies, squelette, poids), `pieces` (vêtements, cheveux, yeux…),
`images` (peaux, tissus, cheveux en WebP). Demande numpy, pillow, trimesh et embreex.
Les fichiers produits sont versionnés : inutile de relancer ce script pour travailler sur le livre.
"""
import argparse
import base64
import glob
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pieces as garde_robe  # noqa: E402
from masques import masques  # noqa: E402
from sources import ajuster, composantes, facteurs, jetons, lire_attaches, lire_cible, lire_npz, lire_obj  # noqa: E402
from traits import EXPRESSIONS, TRAITS  # noqa: E402

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.normpath(os.path.join(ICI, "../../public/corps"))
PAS = 2e-5  # finesse des déplacements : 0,02 mm


def bloc(a, sorte="i16", pas=None, delta=False):
    """Tableau compact : quantifié, différencié le long des sommets, octets séparés (le réseau compresse mieux)."""
    a = np.asarray(a)
    forme = list(a.shape)
    if pas:
        a = np.rint(a / pas)
    a = a.astype({"i16": np.int32, "u16": np.int64, "u8": np.int32, "i8": np.int32, "f32": np.float32}[sorte])
    if delta:
        a = np.concatenate([a[:1], np.diff(a, axis=0)])
    if sorte in ("i16", "u16"):
        q = (a & 0xFFFF).astype("<u2").ravel()
        octets = np.concatenate([(q & 255).astype("u1"), (q >> 8).astype("u1")]).tobytes()
    else:
        octets = a.astype({"u8": "u1", "i8": "i1", "f32": "<f4"}[sorte]).tobytes()
    d = {"t": sorte, "n": forme, "b": base64.b64encode(octets).decode()}
    if pas:
        d["pas"] = pas
    if delta:
        d["delta"] = 1
    return d


def ecrire(nom, d):
    os.makedirs(SORTIE, exist_ok=True)
    chemin = os.path.join(SORTIE, nom)
    with open(chemin, "w") as f:
        json.dump(d, f, separators=(",", ":"), ensure_ascii=False)
    print(nom, os.path.getsize(chemin) // 1024, "Ko")


# ---------------------------------------------------------------- géométrie


def tirer_corps(alea, mots, n):
    """Des personnages plausibles : c'est pour eux que la compression doit être fidèle."""
    w = np.zeros((n, len(mots)), "f4")
    for k in range(n):
        genre = alea.choice([0, 1, alea.uniform(0, 1)], p=[0.45, 0.45, 0.1])
        age = alea.choice([alea.uniform(0.04, 0.19), alea.uniform(0.19, 0.4), alea.uniform(0.4, 0.7), alea.uniform(0.6, 1)], p=[0.12, 0.23, 0.35, 0.3])
        f = facteurs(genre, age, alea.beta(2.2, 2.2), alea.beta(2, 2.4), alea.uniform(0.05, 0.95), alea.uniform(0.2, 1), alea.dirichlet([0.5, 0.5, 0.5]), alea.uniform(0.1, 0.8))
        w[k] = [np.prod([f[m] for m in q]) for q in mots]
    return w


def geometrie(mh, paquet):
    cibles = f"{mh}/targets"
    P, UV, F, G = lire_obj(f"{mh}/3dobjs/base.obj")
    alea = np.random.default_rng(5)

    # Morphologies globales, compressées en composantes principales pondérées par l'usage réel.
    fichiers = sorted(glob.glob(f"{cibles}/macrodetails/**/*.target", recursive=True))
    fichiers += [f for f in sorted(glob.glob(f"{cibles}/breast/*cup*.target")) if "averagefirmness" in f]
    M = np.zeros((len(fichiers), P.size), "f4")
    for k, f in enumerate(fichiers):
        i, d = lire_cible(f)
        M[k].reshape(-1, 3)[i] = d
    genital = sorted({v for (a, _), g in zip(F, G) if g == "helper-genital" for v in a})
    M.reshape(len(M), -1, 3)[:, genital] = 0
    mots = [jetons(f) for f in fichiers]
    W = tirer_corps(alea, mots, 3000)
    S = (W.T @ W) / len(W) + 1e-7 * np.eye(len(W[0]))
    u, s, _ = np.linalg.svd(S)
    X = ((u * np.sqrt(s)) @ u.T) @ M
    va, ve = np.linalg.eigh((X @ X.T).astype("f8"))
    ordre = np.argsort(-va)[:60]
    va, ve = va[ordre], ve[:, ordre]
    base = (ve.T @ X) / np.sqrt(va[:, None])  # composantes orthonormées
    coef = M @ base.T
    # Mise à l'échelle : un coefficient typique vaut 1, la composante porte l'amplitude en mètres.
    echelle = (W @ coef).std(0) + 1e-9
    comp = (base * echelle[:, None]).reshape(len(base), -1, 3)
    coef = coef / echelle
    V = tirer_corps(alea, mots, 200)
    vrai, approche = V @ M, (V @ coef) @ (np.rint(comp / PAS) * PAS).reshape(len(comp), -1)
    corps = sorted({v for (a, _), g in zip(F, G) if g == "body" for v in a})
    e = np.linalg.norm((vrai - approche).reshape(len(V), -1, 3), axis=2)[:, corps] * 1000
    print(f"morphologies : {len(fichiers)} cibles → {len(comp)} composantes, écart moyen {e.mean():.3f} mm, 99,9 % sous {np.percentile(e, 99.9):.2f} mm")

    def creux(noms):
        d = {}
        for nom in noms:
            for c in ("l", "r") if "{c}" in nom else ("",):
                i, v = lire_cible(f"{cibles}/{nom.replace('{c}', c)}.target")
                for a, b in zip(i.tolist(), v):
                    d[a] = d.get(a, 0) + b
        i = np.array(sorted(d), int)
        v = np.array([d[a] for a in i]) if len(i) else np.zeros((0, 3))
        garde = np.abs(v).max(1) > 1e-5 if len(i) else np.zeros(0, bool)
        return i[garde], v[garde]

    def pack_creux(liste):
        idx, val, table, n = [], [], {}, 0
        for nom, moins, plus in liste:
            bornes = []
            for cible in (moins, plus):
                i, v = creux([cible]) if cible else (np.zeros(0, int), np.zeros((0, 3)))
                bornes.append([n, len(i)])
                idx.append(i)
                val.append(v)
                n += len(i)
            table[nom] = bornes
        return {"table": table, "indices": bloc(np.concatenate(idx), "u16"), "deltas": bloc(np.concatenate(val), "i16", PAS)}

    traits = pack_creux(TRAITS)
    expr = pack_creux([(n, None, f"expression/units/caucasian/{f}") for n, f in EXPRESSIONS.items()])

    # Squelette : positions données par les repères du maillage, poids regroupés sur les os « UE ».
    rig = json.load(open(f"{paquet}/rigs/game_engine.mhskel"))
    poids = json.load(open(f"{paquet}/rigs/default_weights.mhw"))["weights"]
    vers = {}
    for os_ue, b in rig["bones"].items():
        for r in b.get("reference") or []:
            vers[r] = {"head": "Head"}.get(os_ue, os_ue)
    for cote in "LR":
        c = cote.lower()
        vers[f"pelvis.{cote}"] = "pelvis"
        vers[f"breast.{cote}"] = "spine_03"
        for k in (1, 2, 3, 4):
            vers[f"metacarpal{k}.{cote}"] = f"hand_{c}"
        for k in range(1, 6):
            for j in range(1, 4):
                vers[f"toe{k}-{j}.{cote}"] = f"ball_{c}"
    base_os = json.load(open(os.path.join(ICI, "squelette-base.json")))
    noms = [o["nom"] for o in base_os]
    plein = np.zeros((len(P), len(noms)), "f4")
    inconnus = set()
    for b, l in poids.items():
        cible = vers.get(b)
        if cible is None:
            cible = "Head"
            inconnus.add(b)
        for i, w in l:
            plein[int(i), noms.index(cible)] += w
    print("os rattachés à la tête :", len(inconnus), sorted(inconnus)[:6], "…")
    ordre4 = np.argsort(-plein, 1)[:, :4]
    p4 = np.take_along_axis(plein, ordre4, 1)
    p4 /= p4.sum(1, keepdims=True) + 1e-9
    q4 = np.rint(p4 * 255).astype(int)
    q4[:, 0] += 255 - q4.sum(1)

    def repere(nom):
        return sorted(int(v) for v in rig["joints"][nom])

    def groupe(nom):
        return sorted({v for (a, _), g in zip(F, G) if g == nom for v in a})

    joints = {}
    for b in rig["bones"]:
        joints[{"head": "Head"}.get(b, b)] = repere(f"{b}____head")
    for c in "lr":
        joints[f"eye_{c}"] = groupe(f"joint-{c}-eye")
        joints[f"ball_leaf_{c}"] = groupe(f"joint-{c}-foot-2")
        for k, d in enumerate(("thumb", "index", "middle", "ring", "pinky"), 1):
            joints[f"{d}_04_leaf_{c}"] = groupe(f"joint-{c}-finger-{k}-4")
    joints["menton"] = groupe("joint-jaw")
    joints["sommet"] = groupe("joint-head-2")

    ecrire(
        "corps.json",
        {
            "licence": "Données MakeHuman (CC0) — voir docs/credits.md",
            "sommets": bloc(P, "i16", PAS * 5, True),
            "uv": bloc(UV, "u16", 1 / 65535),
            "faces": bloc([a + a[:1] if len(a) == 3 else a for (a, _), g in zip(F, G) if g == "body"], "u16"),
            "facesUv": bloc([b + b[:1] if len(b) == 3 else b for (_, b), g in zip(F, G) if g == "body"], "u16"),
            "collant": bloc([a for (a, _), g in zip(F, G) if g == "helper-tights"], "u16"),
            "jupe": bloc([a for (a, _), g in zip(F, G) if g == "helper-skirt"], "u16"),
            "globales": {"mots": ["-".join(m) for m in mots], "coef": bloc(coef, "f32"), "composantes": [bloc(c, "i16", PAS, True) for c in comp]},
            "traits": traits,
            "expressions": expr,
            "masques": bloc(masques(P, cibles) * 255, "u8"),
            "occlusion": bloc(occlusion(P, F, G, M, mots) * 255, "u8"),
            "os": base_os,
            "joints": joints,
            "peau": {"os": bloc(ordre4, "u8"), "poids": bloc(q4, "u8")},
        },
    )


def occlusion(P, F, G, M, mots):
    """Lumière ambiante cachée dans les creux (orbites, narines, oreilles, aisselles), moyenne homme / femme."""
    import trimesh

    tri, yeux = [], []
    for (a, _), g in zip(F, G):
        if g == "body" or g in ("helper-l-eye", "helper-r-eye"):
            for k in range(1, len(a) - 1):
                (tri if g == "body" else yeux).append([a[0], a[k], a[k + 1]])
    alea = np.random.default_rng(3)
    n = 160
    u, v = alea.random(n), alea.random(n)
    r, t = np.sqrt(u), 2 * np.pi * v
    local = np.stack([r * np.cos(t), r * np.sin(t), np.sqrt(1 - u)], 1)
    total = np.zeros(len(P))
    for genre in (0, 1):
        f = facteurs(genre, 0.5, 0.5, 0.5, 0.5, 0.6)
        w = np.array([np.prod([f[m] for m in q]) for q in mots], "f4")
        p = P + (w @ M).reshape(-1, 3)
        m = trimesh.Trimesh(p, np.array(tri + yeux), process=False)
        N = np.zeros_like(p)
        t3 = np.array(tri)
        fn = np.cross(p[t3[:, 1]] - p[t3[:, 0]], p[t3[:, 2]] - p[t3[:, 0]])
        for k in range(3):
            np.add.at(N, t3[:, k], fn)
        utiles = np.unique(t3)
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
        a = np.where(np.abs(N[:, 1:2]) < 0.9, [[0, 1, 0]], [[1, 0, 0]])
        T = np.cross(a, N)
        T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
        B = np.cross(N, T)
        libre = np.zeros(len(p))
        plans = m.face_normals
        for d in local:
            dirs = T[utiles] * d[0] + B[utiles] * d[1] + N[utiles] * d[2]
            orig = p[utiles] + N[utiles] * 6e-4
            touche = m.ray.intersects_first(orig, dirs)
            dist = np.full(len(utiles), 1.0)
            ok = touche >= 0
            q = m.vertices[m.faces[touche[ok], 0]]
            nn = plans[touche[ok]]
            dist[ok] = ((q - orig[ok]) * nn).sum(1) / ((dirs[ok] * nn).sum(1) + 1e-12)
            libre[utiles] += np.clip(np.abs(dist) / 0.12, 0, 1)
        total += libre / n
    return np.clip(total / 2, 0, 1)


# ---------------------------------------------------------------- pièces


class Face:
    __slots__ = ("c", "u", "v", "l", "p")


def decouper(paquet, source, panneaux, corps):
    """Découpe une tenue MakeHuman en panneaux et renvoie ses attaches."""
    from PIL import Image

    dossier, _, nom = source.partition("#")
    nom = nom or os.path.basename(dossier)
    att = lire_attaches(f"{paquet}/{dossier}/{nom}.mhclo")
    npz = f"{paquet}/{dossier}/{nom}.npz"
    c, uv, faces = lire_npz(npz)
    numero = np.zeros(len(c), int)
    for k, g in enumerate(composantes(len(c), faces)):
        numero[g] = k
    images = glob.glob(f"{paquet}/{dossier}/*diffuse*.png")
    clarte = np.asarray(Image.open(images[0]).convert("L").resize((512, 512)), "f4") / 255 if images else None
    pos = ajuster(att, corps)
    groupes = [[] for _ in panneaux]
    for a, b in faces:
        f = Face()
        f.c = numero[a[0]]
        f.u, f.v = uv[b].mean(0)
        f.p = pos[a].mean(0)
        f.l = float(clarte[min(511, max(0, int((1 - f.v) * 512))), min(511, max(0, int(f.u * 512)))]) if clarte is not None else 0
        for k, (_, _, choix) in enumerate(panneaux):
            if choix(f):
                groupes[k].append((a, b))
                break
    return att, uv, groupes, pos


def emballer(att, uv, groupes, panneaux, caches=None, **plus):
    """Ne garde que les sommets utiles, un sommet par couple (position, uv)."""
    paires, vi, ui, sortie = {}, [], [], []
    for (nom, matiere, _), faces in zip(panneaux, groupes):
        idx = []
        for a, b in faces:
            q = []
            for x, y in zip(a, b):
                if (x, y) not in paires:
                    paires[(x, y)] = len(vi)
                    vi.append(x)
                    ui.append(y)
                q.append(paires[(x, y)])
            for k in range(1, len(q) - 1):
                idx += [q[0], q[k], q[k + 1]]
        sortie.append({"nom": nom, "matiere": matiere, "index": bloc(idx, "u16")})
    uniques, inverse = np.unique(vi, return_inverse=True)
    d = {
        "ref": bloc(att["ref"][uniques], "u16"),
        "poids": bloc(att["poids"][uniques], "f32") if np.abs(att["poids"]).max() > 1.6 else bloc(att["poids"][uniques], "i16", 1 / 20000),
        "ecart": bloc(att["ecart"][uniques], "i16", 1e-5),
        "echelles": [[*att["echelles"][k]] if k in att["echelles"] else None for k in range(3)],
        "sommet": bloc(inverse, "u16"),
        "uv": bloc(uv[ui], "i16", 1 / 16000),
        "panneaux": sortie,
        **plus,
    }
    if caches is not None:
        d["caches"] = bloc(sorted(caches), "u16")
    return d


def pieces(mh, paquet):
    P, _, F, G = lire_obj(f"{mh}/3dobjs/base.obj")
    corps_v = {v for (a, _), g in zip(F, G) if g == "body" for v in a}
    sortie = {"hauts": {}, "bas": {}, "chaussures": {}, "couvreChefs": {}, "cheveux": {}, "visage": {}}
    # Chaque sommet de peau caché par une tenue complète revient au panneau le plus proche (haut ou bas).
    tenues = {}
    for sorte, table in (("hauts", garde_robe.HAUTS), ("bas", garde_robe.BAS)):
        for nom, (source, panneaux) in table.items():
            att, uv, groupes, pos = decouper(paquet, source, panneaux, P)
            tenues[(sorte, nom)] = (source, att, uv, groupes, panneaux, pos)
    for (sorte, nom), (source, att, uv, groupes, panneaux, pos) in tenues.items():
        siens = np.unique([v for g in groupes for a, _ in g for v in a])
        autres = np.setdiff1d(np.unique([v for t in tenues.values() if t[0] == source for g in t[3] for a, _ in g for v in a]), siens)
        if source == "clothes/female_casualsuit02":
            autres = np.zeros(0, int)
        caches = sorted(v for v in att["caches"] if v in corps_v)
        if len(autres) and nom != "salopette":
            q = P[caches]
            d1 = np.sqrt(((q[:, None] - pos[siens][None]) ** 2).sum(2)).min(1)
            d2 = np.sqrt(((q[:, None] - pos[autres][None]) ** 2).sum(2)).min(1)
            caches = [v for v, a, b in zip(caches, d1, d2) if a <= b]
        sortie[sorte][nom] = emballer(att, uv, groupes, panneaux, caches, tissu=garde_robe.TEXTURE_DE.get(nom, nom))
        print(sorte, nom, [len(g) for g in groupes], "peau cachée", len(caches), "y", pos[siens][:, 1].min().round(2), pos[siens][:, 1].max().round(2))
    for sorte, table in (("chaussures", garde_robe.CHAUSSURES), ("couvreChefs", garde_robe.COUVRE_CHEFS)):
        for nom, (source, panneaux) in table.items():
            att, uv, groupes, _ = decouper(paquet, source, panneaux, P)
            caches = [v for v in att["caches"] if v in corps_v]
            sortie[sorte][nom] = emballer(att, uv, groupes, panneaux, caches, tissu=nom if sorte == "chaussures" else "feutre")
    tout = [("tout", "cheveux", lambda f: True)]
    for nom, source in garde_robe.CHEVEUX.items():
        att, uv, groupes, _ = decouper(paquet, f"hair/{source}", tout, P)
        sortie["cheveux"][nom] = emballer(att, uv, groupes, tout, tissu=nom)
    for nom, source in {"yeux": "eyes/high-poly", "dents": "teeth/teeth_base", "langue": "tongue/tongue01"}.items():
        att, uv, groupes, _ = decouper(paquet, source, tout, P)
        sortie["visage"][nom] = emballer(att, uv, groupes, tout)
    for k in range(1, 5):
        att, uv, groupes, _ = decouper(paquet, f"eyelashes/eyelashes0{k}", tout, P)
        sortie["visage"][f"cils{k}"] = emballer(att, uv, groupes, tout)
    for k in range(1, 13):
        att, uv, groupes, _ = decouper(paquet, f"eyebrows/eyebrow{k:03d}", tout, P)
        sortie["visage"][f"sourcils{k}"] = emballer(att, uv, groupes, tout)
    ecrire("garde-robe.json", {"licence": "Pièces MakeHuman (CC0) — voir docs/credits.md", **sortie})


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--makehuman", required=True, help="dépôt makehumancommunity/makehuman cloné")
    a.add_argument("--paquet", required=True, help="dossier usr/share/makehuman/data du paquet makehuman-data")
    a.add_argument("--quoi", default="tout", choices=["tout", "geometrie", "pieces", "images", "peaux", "tissus", "cheveux", "divers"])
    o = a.parse_args()
    mh = os.path.join(o.makehuman, "makehuman/data")
    if o.quoi in ("tout", "geometrie"):
        geometrie(mh, o.paquet)
    if o.quoi in ("tout", "pieces"):
        pieces(mh, o.paquet)
    if o.quoi in ("tout", "images", "peaux", "tissus", "cheveux", "divers"):
        import images

        images.images(mh, o.paquet, SORTIE, None if o.quoi in ("tout", "images") else o.quoi)
