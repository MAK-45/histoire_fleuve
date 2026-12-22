"""Zones du corps repérées sur le maillage de base (en mètres) : lèvres, barbe, cuir chevelu, rougeurs."""
import numpy as np

from sources import lire_cible


def lisse(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def boule(p, centre, rayon):
    q = p.copy()
    q[:, 0] = np.abs(q[:, 0])
    return np.clip(1 - np.linalg.norm(q - np.array(centre), axis=1) / rayon, 0, 1)


def masques(p, cibles):
    """p : sommets du maillage de base. Renvoie un tableau [n, 4] de 0 à 1."""
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    levres = np.zeros(len(p))
    for nom in ("mouth/mouth-upperlip-volume-incr", "mouth/mouth-lowerlip-volume-incr"):
        i, d = lire_cible(f"{cibles}/{nom}.target")
        m = np.linalg.norm(d, axis=1)
        levres[i] = np.maximum(levres[i], np.clip(m / m.max() * 1.7, 0, 1))
    levres *= (y > 0.6455) & (y < 0.6755) & (x < 0.0245) & (z > 0.12)

    tete = (y > 0.55) & (y < 0.9) & (x < 0.11)
    # Limite haute de la barbe le long de la joue, de la patte (près de l'oreille) à la bouche.
    haut = np.interp(z, [0.058, 0.066, 0.075, 0.088, 0.105, 0.125, 0.15], [0.75, 0.742, 0.708, 0.685, 0.676, 0.672, 0.671])
    barbe = lisse(0.007, -0.007, y - haut) * lisse(0.594, 0.612, y) * lisse(0.05, 0.066, z)
    # Sous la mâchoire, la barbe descend un peu sur le cou.
    moustache = lisse(0.0305, 0.024, x) * lisse(0.6875, 0.682, y) * (y > 0.655) * (z > 0.13)
    barbe = np.maximum(barbe, moustache) * (1 - levres) * tete
    # L'intérieur de la bouche n'en porte pas.
    barbe *= ~((np.abs(y - 0.661) < 0.012) & (z < 0.128) & (x < 0.026))
    oreille = (x > 0.0735) & (z > 0.03) & (z < 0.0655) & (y > 0.68) & (y < 0.737)
    barbe *= ~oreille

    ligne = np.interp(
        z,
        [-0.05, -0.02, 0.0, 0.022, 0.034, 0.05, 0.062, 0.074, 0.084, 0.1, 0.12, 0.137, 0.15],
        [0.652, 0.655, 0.665, 0.692, 0.728, 0.742, 0.742, 0.735, 0.758, 0.772, 0.79, 0.8, 0.803],
    )
    crane = lisse(-0.006, 0.012, y - ligne) * tete * ~oreille

    rouge = np.zeros(len(p))
    for centre, rayon, force in (
        ((0.046, 0.695, 0.122), 0.036, 1.0),
        ((0.0, 0.692, 0.166), 0.022, 1.0),
        ((0.083, 0.712, 0.045), 0.036, 0.9),
        ((0.0, 0.632, 0.15), 0.02, 0.4),
        ((0.032, 0.738, 0.145), 0.018, 0.35),
        ((0.313, 0.349, -0.02), 0.05, 0.5),
        ((0.158, -0.369, 0.075), 0.06, 0.5),
    ):
        rouge = np.maximum(rouge, lisse(0, 1, boule(p, centre, rayon)) * force)
    doigts = lisse(0.44, 0.47, x) * (y < 0.26) * (y > 0.1)
    rouge = np.maximum(rouge, doigts * 0.35)
    return np.stack([levres, barbe, crane, rouge], 1)
