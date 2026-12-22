"""Lecture des sources MakeHuman (maillage de base, morphologies, pièces) — voir docs/credits.md.

Tout est en mètres à la sortie, regard vers +Z, Y vers le haut, comme le reste du projet.
"""
import os
import re

import numpy as np

UNITE = 0.1  # MakeHuman travaille en décimètres


def lire_obj(fichier):
    sommets, uvs, faces, groupes, groupe = [], [], [], [], ""
    with open(fichier) as f:
        for ligne in f:
            m = ligne.split()
            if not m:
                continue
            if m[0] == "v":
                sommets.append([float(x) for x in m[1:4]])
            elif m[0] == "vt":
                uvs.append([float(x) for x in m[1:3]])
            elif m[0] == "g":
                groupe = m[1]
            elif m[0] == "f":
                coins = [x.split("/") for x in m[1:]]
                faces.append(([int(c[0]) - 1 for c in coins], [int(c[1]) - 1 for c in coins]))
                groupes.append(groupe)
    return np.array(sommets) * UNITE, np.array(uvs), faces, np.array(groupes)


def lire_cible(fichier):
    """Une morphologie : indices des sommets touchés et leur déplacement."""
    indices, deltas = [], []
    with open(fichier) as f:
        for ligne in f:
            m = ligne.split()
            if len(m) == 4 and m[0] != "#":
                indices.append(int(m[0]))
                deltas.append([float(x) for x in m[1:]])
    return np.array(indices, int), np.array(deltas).reshape(-1, 3) * UNITE


def lire_attaches(fichier):
    """Fichier .mhclo : chaque sommet de la pièce suit trois sommets du corps."""
    ref, poids, ecart, echelles, caches, mode = [], [], [], {}, set(), None
    with open(fichier) as f:
        for ligne in f:
            m = ligne.split()
            if not m or m[0] == "#":
                continue
            if m[0] in ("x_scale", "y_scale", "z_scale"):
                echelles["xyz".index(m[0][0])] = (int(m[1]), int(m[2]), float(m[3]) * UNITE)
            elif m[0] == "verts":
                mode = "v"
            elif m[0] == "delete_verts":
                mode = "d"
            elif mode == "v" and re.match(r"^\d+$", m[0]):
                if len(m) >= 9:
                    ref.append([int(x) for x in m[:3]])
                    poids.append([float(x) for x in m[3:6]])
                    ecart.append([float(x) for x in m[6:9]])
                else:
                    ref.append([int(m[0])] * 3)
                    poids.append([1, 0, 0])
                    ecart.append([0, 0, 0])
            elif mode == "d":
                k = 0
                while k < len(m):
                    if k + 2 < len(m) and m[k + 1] == "-":
                        caches.update(range(int(m[k]), int(m[k + 2]) + 1))
                        k += 3
                    else:
                        caches.add(int(m[k]))
                        k += 1
    return {
        "ref": np.array(ref),
        "poids": np.array(poids),
        "ecart": np.array(ecart) * UNITE,
        "echelles": echelles,
        "caches": caches,
    }


def ajuster(attaches, corps):
    """Position des sommets d'une pièce sur un corps donné."""
    s = np.ones(3)
    for k, (a, b, d) in attaches["echelles"].items():
        s[k] = abs(corps[a][k] - corps[b][k]) / d
    base = (corps[attaches["ref"]] * attaches["poids"][:, :, None]).sum(1)
    return base + attaches["ecart"] * s


def lire_npz(fichier):
    z = np.load(fichier)
    faces = []
    for a, b in zip(z["fvert"].tolist(), z["fuvs"].tolist()):
        faces.append((a[:3], b[:3]) if a[3] == a[0] else (a, b))
    return z["coord"] * UNITE, z["texco"], faces


def composantes(n, faces):
    """Morceaux d'un seul tenant, du plus grand au plus petit."""
    p = list(range(n))

    def racine(x):
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x

    for a, _ in faces:
        for k in a[1:]:
            p[racine(k)] = racine(a[0])
    groupes = {}
    for i in range(n):
        groupes.setdefault(racine(i), []).append(i)
    return sorted(groupes.values(), key=len, reverse=True)


def facteurs(genre=1.0, age=0.5, muscle=0.5, poids=0.5, taille=0.5, proportions=0.5, origines=(1, 0, 0), buste=0.5):
    """Coefficients de mélange des morphologies globales (mêmes règles que MakeHuman)."""
    f = {"male": genre, "female": 1 - genre}
    if age < 0.5:
        f["old"] = 0
        f["baby"] = max(0, 1 - age * 5.333)
        f["young"] = max(0, (age - 0.1875) * 3.2)
        f["child"] = max(0, min(1, 5.333 * age) - f["young"])
    else:
        f["baby"] = f["child"] = 0
        f["old"] = max(0, age * 2 - 1)
        f["young"] = 1 - f["old"]

    def trois(x, bas, moyen, haut):
        f[haut] = max(0, x * 2 - 1)
        f[bas] = max(0, 1 - x * 2)
        f[moyen] = 1 - f[haut] - f[bas]

    trois(poids, "minweight", "averageweight", "maxweight")
    trois(muscle, "minmuscle", "averagemuscle", "maxmuscle")
    trois(taille, "minheight", "averageheight", "maxheight")
    trois(proportions, "uncommonproportions", "regularproportions", "idealproportions")
    trois(buste, "mincup", "averagecup", "maxcup")
    f["averagefirmness"] = 1
    s = sum(origines)
    f["caucasian"], f["asian"], f["african"] = [x / s for x in origines]
    return f


def jetons(chemin):
    nom = os.path.basename(chemin)[: -len(".target")]
    return [m for m in nom.split("-") if m != "universal"]
