"""Textures du paquet « corps » : peaux 2K, tissus et cheveux en niveaux de gris recolorables, reliefs, yeux."""
import glob
import json
import os
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import pieces as garde_robe
from sources import lire_obj

LUM = np.array([0.2126, 0.7152, 0.0722], "f4")


def lin(c):
    c = np.asarray(c, "f4")
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def srgb(c):
    c = np.clip(c, 0, None)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def enregistrer(im, chemin, qualite=84, **plus):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    im.save(chemin, "WEBP", quality=qualite, method=6, **plus)


# ---------------------------------------------------------------- peaux

PEAUX = {
    f"{age}-{teinte}-{genre}": f"{a}_{t}skinned_{g}_diffuse"
    for age, a in (("jeune", "young"), ("mur", "middleage"), ("age", "old"))
    for teinte, t in (("clair", "light"), ("fonce", "dark"))
    for genre, g in (("h", "male"), ("f", "female"))
}


def carte_positions(mh, taille):
    """Pour chaque pixel de la texture : la position 3D du point de peau (NaN hors des îlots)."""
    P, UV, F, G = lire_obj(f"{mh}/3dobjs/base.obj")
    carte = np.full((taille, taille, 3), np.nan, "f4")
    for (a, b), g in zip(F, G):
        if g != "body":
            continue
        for k in range(1, len(a) - 1):
            p = P[[a[0], a[k], a[k + 1]]]
            q = UV[[b[0], b[k], b[k + 1]]] * [taille, -taille] + [0, taille]
            x0, y0 = np.floor(q.min(0)).astype(int) - 1
            x1, y1 = np.ceil(q.max(0)).astype(int) + 1
            x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, taille), min(y1, taille)
            X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5)
            d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
            if abs(d) < 1e-9:
                continue
            u = ((q[1, 1] - q[2, 1]) * (X - q[2, 0]) + (q[2, 0] - q[1, 0]) * (Y - q[2, 1])) / d
            v = ((q[2, 1] - q[0, 1]) * (X - q[2, 0]) + (q[0, 0] - q[2, 0]) * (Y - q[2, 1])) / d
            w = 1 - u - v
            m = (u > -0.35) & (v > -0.35) & (w > -0.35)
            m &= (np.minimum(np.minimum(u, v), w) > -0.02) | np.isnan(carte[y0:y1, x0:x1, 0])
            carte[y0:y1, x0:x1][m] = (u[..., None] * p[0] + v[..., None] * p[1] + w[..., None] * p[2])[m]
    return carte


def doux(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def une_peau(args):
    nom, source, paquet, sortie, carte_npy, genre = args
    im = Image.open(f"{paquet}/skins/textures/{source}.png").convert("RGB")
    a = np.asarray(im, "f4") / 255
    n = a.shape[0]
    # Marque sombre laissée par l'atelier d'origine au sommet de l'épaule : on la recouvre par ses voisins.
    x0, y0, x1, y1 = int(0.538 * n), int(0.03 * n), int(0.56 * n), int(0.046 * n)
    zone = a[y0:y1, x0:x1]
    zone[:] = np.median(a[y0:y1, x0 - 60 : x0 - 20].reshape(-1, 3), 0)
    carte = np.load(carte_npy)
    x, y, z = np.abs(carte[..., 0]), carte[..., 1], carte[..., 2]
    e = 0.0012
    # Sous-vêtements peints dans la peau : un personnage mal habillé reste toujours présentable.
    short = doux(-0.125 - e, -0.125 + e, y) * doux(0.097 + e, 0.097 - e, y) * (x < 0.3)
    tissu = short
    if genre == "f":
        bande = doux(0.285 - e, 0.285 + e, y) * doux(0.455 + e, 0.455 - e, y - 0.03 * doux(0.05, 0.12, x)) * (x < 0.172)
        bretelle = (np.abs(x - 0.085) < 0.012) * (y >= 0.44) * (y < 0.575)
        tissu = np.maximum(short, np.maximum(bande, bretelle))
    tissu = np.nan_to_num(tissu)[..., None]
    trame = 0.045 + 0.008 * np.sin(np.arange(n) * 2.1)[None, :, None] + 0.004 * np.random.default_rng(1).standard_normal((n, n, 1))
    fibre = srgb(np.clip(trame * np.array([1.0, 1.02, 1.12]), 0, 1))
    b = a * (1 - tissu) + fibre * tissu
    # Teinte moyenne (linéaire) : la page la remplace par le teint choisi.
    torse = (y > 0.1) & (y < 0.28) & (x < 0.14) & (z > 0.03)
    visage = (y > 0.69) & (y < 0.72) & (x > 0.02) & (x < 0.055) & (z > 0.1)
    moyenne = np.median(lin(a[np.nan_to_num(visage) > 0]), 0) * 0.6 + np.median(lin(a[np.nan_to_num(torse) > 0]), 0) * 0.4
    enregistrer(Image.fromarray((np.clip(b, 0, 1) * 255 + 0.5).astype("u1")), f"{sortie}/peaux/{nom}.webp", 86)
    return nom, [round(float(v), 4) for v in moyenne]


# ---------------------------------------------------------------- tissus


def dilater(m, r):
    return np.asarray(Image.fromarray((m * 255).astype("u1")).filter(ImageFilter.MaxFilter(2 * r + 1)), "f4") / 255 > 0.5


def masque_uv(uv, faces, n):
    im = Image.new("L", (n, n))
    d = ImageDraw.Draw(im)
    for _, b in faces:
        d.polygon([(uv[k][0] * n, (1 - uv[k][1]) * n) for k in b], fill=255, outline=255)
    return np.asarray(im) > 0


def effacer_motif(a, zone, sain):
    """Retire un logo imprimé : teinte prolongée depuis le bord, grain du tissu copié d'un endroit sain."""
    n = a.shape[0]
    poids = (sain & ~zone).astype("f4")
    fond, reste = a.copy(), zone.copy()
    for r in (6, 14, 32, 70):
        den = flou(poids, r)
        ok = reste & (den > 0.05)
        for c in range(3):
            fond[..., c][ok] = (flou(a[..., c] * poids, r) / (den + 1e-6))[ok]
        reste &= ~ok
    # Grain : premier décalage qui tombe entièrement dans du tissu sans motif.
    ys, xs = np.where(zone)
    bon = sain & ~dilater(zone, 6)
    grain = np.zeros_like(a)
    for dx in np.concatenate([np.arange(0, n // 2, 40), -np.arange(40, n // 2, 40)]):
        for dy in np.concatenate([np.arange(0, n // 3, 40), -np.arange(40, n // 3, 40)]):
            y, x = ys + dy, xs + dx
            if y.min() < 0 or x.min() < 0 or y.max() >= n or x.max() >= n or not bon[y, x].all():
                continue
            lisse_ = np.stack([flou(a[..., c], 6) for c in range(3)], 2)
            grain[ys, xs] = (a - lisse_)[y, x]
            break
        else:
            continue
        break
    bord = np.clip(flou(zone.astype("f4"), 3) * 1.6, 0, 1)[..., None]
    return a * (1 - bord) + (fond + grain) * bord


LOGOS = {
    # texture : liste de cadres (x0, y0, x1, y1) en fraction de l'image, où chercher un motif d'une autre couleur
    "tshirt": [(0.48, 0.08, 0.62, 0.24)],
    "tshirtLong": [(0.48, 0.08, 0.64, 0.25)],
    "tshirtAjuste": [(0.69, 0.13, 0.875, 0.32)],
    "tshirtAmple": [(0.17, 0.08, 0.32, 0.18), (0.43, 0.1, 0.64, 0.22), (0.7, 0.13, 0.78, 0.2)],
}


def un_tissu(args):
    nom, source, relief, paquet, sortie, panneaux = args
    dossier = f"{paquet}/{source}"
    a = np.asarray(Image.open(glob.glob(f"{dossier}/*diffuse*.png")[0]).convert("RGB"), "f4") / 255
    n = a.shape[0]
    for x0, y0, x1, y1 in LOGOS.get(nom, []):
        cadre = np.zeros((n, n), bool)
        cadre[int(y0 * n) : int(y1 * n), int(x0 * n) : int(x1 * n)] = True
        fond = np.median(a[cadre], 0)
        ecart = np.abs(a - fond).max(2) > (0.09 if nom == "tshirtAmple" else 0.13)
        zone = dilater(ecart & cadre, 7) & cadre
        if zone.any():
            tissu = np.abs(a - fond).max(2) < 0.13
            a = effacer_motif(a, zone, ~dilater(~tissu, 2))
    gris = (a * LUM).sum(2)
    sortie_gris = np.full((n, n), 0.5, "f4")
    for masque, contraste in panneaux:
        m = masque_uv(*masque, n)
        v = gris[m]
        bas, med, haut = np.percentile(v, [1.5, 50, 98.5])
        if contraste < 0.25:  # rayures : les deux couleurs occupent toute l'échelle
            t = (gris - bas) / (haut - bas) * 0.94 + 0.03
        else:  # uni : la couleur dominante tombe au milieu
            t = np.where(gris < med, 0.5 - (med - gris) / max(2 * (med - bas), contraste), 0.5 + (gris - med) / max(2 * (haut - med), contraste))
        large = dilater(m, 7)
        sortie_gris[large] = np.clip(t, 0, 1)[large]
    enregistrer(Image.fromarray((sortie_gris * 255 + 0.5).astype("u1")), f"{sortie}/tissus/{nom}.webp", 82)
    ao = glob.glob(f"{dossier}/*_ao.png")
    if ao:
        enregistrer(Image.open(ao[0]).convert("L").resize((512, 512), Image.LANCZOS), f"{sortie}/tissus/{nom}-ombre.webp", 82)
    nor = glob.glob(f"{dossier}/*_normal.png")
    if nor and relief:
        enregistrer(Image.open(nor[0]).convert("RGB").resize((1024, 1024), Image.LANCZOS), f"{sortie}/tissus/{nom}-relief.webp", 88)
    return nom, bool(nor and relief), bool(ao)


# ---------------------------------------------------------------- cheveux, poils, yeux


def etaler(gris, alpha):
    """Prolonge la couleur sous les pixels transparents, pour éviter les liserés sombres."""
    num, den = gris * alpha, alpha.copy()
    res = gris.copy()
    fait = alpha > 0.5
    for r in (2, 6, 18, 60):
        a = flou(num, r)
        b = flou(den, r)
        ok = (~fait) & (b > 0.004)
        res[ok] = (a / (b + 1e-6))[ok]
        fait |= ok
    res[~fait] = np.median(gris[alpha > 0.5])
    return res


def flou(x, r):
    # Pillow ne floute pas les images à virgule : on passe par une réduction puis un agrandissement.
    n = max(8, x.shape[0] // max(2, r))
    return np.asarray(Image.fromarray(np.asarray(x, "f4")).resize((n, n), Image.BOX).resize(x.shape[::-1], Image.BICUBIC), "f4")


def une_coiffure(args):
    nom, source, paquet, sortie = args
    f = [x for x in glob.glob(f"{paquet}/hair/{source}/*diffuse*.png")][0]
    a = np.asarray(Image.open(f).convert("RGBA"), "f4") / 255
    gris, alpha = (a[..., :3] * LUM).sum(2), a[..., 3]
    bas, med, haut = np.percentile(gris[alpha > 0.6], [2, 50, 98])
    t = np.clip(0.5 + (gris - med) / max(haut - bas, 0.16) * 0.8, 0, 1)
    t = etaler(t, (alpha > 0.35).astype("f4") * alpha)
    im = Image.merge("LA", [Image.fromarray((t * 255).astype("u1")), Image.fromarray((alpha * 255).astype("u1"))])
    if nom == "afro":  # boucles très fines : la moitié de la définition suffit
        im = im.resize((1024, 1024), Image.LANCZOS)
    enregistrer(im.convert("RGBA"), f"{sortie}/cheveux/{nom}.webp", 72, alpha_quality=80, exact=True)
    return nom


def divers(paquet, sortie):
    for k in range(1, 13):
        a = Image.open(f"{paquet}/eyebrows/eyebrow{k:03d}/eyebrow{k:03d}.png").convert("RGBA").getchannel("A")
        enregistrer(a.resize((512, 512), Image.LANCZOS), f"{sortie}/poils/sourcils{k}.webp", 86)
    for k in range(1, 5):
        f = glob.glob(f"{paquet}/eyelashes/eyelashes0{k}/*.png")[0]
        enregistrer(Image.open(f).convert("RGBA").getchannel("A").resize((512, 512), Image.LANCZOS), f"{sortie}/poils/cils{k}.webp", 86)
    for nom, f in {"dents": "teeth/materials/teeth.png", "langue": "tongue/tongue01/tongue01_diffuse.png"}.items():
        enregistrer(Image.open(f"{paquet}/{f}").convert("RGB").resize((512, 512), Image.LANCZOS), f"{sortie}/visage/{nom}.webp", 84)
    # Un seul œil, gris : la couleur de l'iris est appliquée au rendu.
    im = Image.open(f"{paquet}/eyes/materials/grey_eye.png").convert("RGBA")
    fond = Image.new("RGBA", im.size, (214, 208, 202, 255))
    fond.alpha_composite(im)
    enregistrer(fond.convert("RGB").resize((1024, 1024), Image.LANCZOS), f"{sortie}/yeux/oeil.webp", 88)


def images(mh, paquet, sortie, seulement=None):
    from preparer import decouper

    P, _, _, _ = lire_obj(f"{mh}/3dobjs/base.obj")
    carte_npy = os.path.join(os.environ.get("TMPDIR", "/tmp"), "corps-carte.npy")
    faire_peaux = seulement in (None, "peaux")
    if faire_peaux:
        np.save(carte_npy, carte_positions(mh, 2048))
    taches = []
    with ProcessPoolExecutor(4) as ex:
        peaux = ex.map(une_peau, [(n, s, paquet, sortie, carte_npy, n[-1]) for n, s in PEAUX.items() if faire_peaux])
        contraste = {"coton": 0.42, "rayures": 0.2, "denim": 0.3, "toile": 0.34, "laine": 0.3, "jersey": 0.4, "cuir": 0.4}
        for nom, (source, relief) in garde_robe.TISSUS.items():
            zones = []
            for table in (garde_robe.HAUTS, garde_robe.BAS):
                for piece, (src, panneaux) in table.items():
                    if garde_robe.TEXTURE_DE.get(piece, piece) != nom:
                        continue
                    _, uv, groupes, _ = decouper(paquet, src, panneaux, P)
                    zones += [((uv, g), contraste[m]) for g, (_, m, _) in zip(groupes, panneaux) if g]
            taches.append((nom, source, relief, paquet, sortie, zones))
        for nom, (source, panneaux) in garde_robe.CHAUSSURES.items():
            _, uv, groupes, _ = decouper(paquet, source, panneaux, P)
            taches.append((nom, source, True, paquet, sortie, [((uv, g), contraste[m]) for g, (_, m, _) in zip(groupes, panneaux) if g]))
        tissus = list(ex.map(un_tissu, taches if seulement in (None, "tissus") else []))
        list(ex.map(une_coiffure, [(n, s, paquet, sortie) for n, s in garde_robe.CHEVEUX.items() if seulement in (None, "cheveux")]))
        if seulement in (None, "divers"):
            divers(paquet, sortie)
        ancien = json.load(open(f"{sortie}/images.json")) if os.path.exists(f"{sortie}/images.json") else {}
        index = {"peaux": dict(peaux) or ancien.get("peaux"), "tissus": {n: {"relief": r, "ombre": o} for n, r, o in tissus} or ancien.get("tissus")}
    if faire_peaux:
        os.remove(carte_npy)
    with open(f"{sortie}/images.json", "w") as f:
        json.dump(index, f, indent=1, ensure_ascii=False)
    print(json.dumps(index, ensure_ascii=False)[:1500])
