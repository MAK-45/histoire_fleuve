"""Garde-robe : quelles pièces extraire des tenues MakeHuman et comment les découper en panneaux.

Un panneau = une matière et une palette. `choix` sélectionne les faces par composante (c), par UV (u, v)
ou par clarté de la texture (l), pour séparer par exemple la chemise du veston.
"""

HAUTS = {
    "tshirt": ("clothes/male_casualsuit04", [("tissu", "coton", lambda f: f.c == 1)]),
    "tshirtAmple": ("clothes/male_casualsuit06", [("tissu", "coton", lambda f: f.c == 0)]),
    "tshirtAjuste": ("clothes/female_casualsuit01", [("tissu", "coton", lambda f: f.c == 0)]),
    "tshirtLong": ("clothes/male_casualsuit02", [("tissu", "coton", lambda f: f.c == 0)]),
    "chemise": ("clothes/male_casualsuit01", [("tissu", "coton", lambda f: not 0.365 < f.u < 0.71)]),
    "chemiseRayee": ("clothes/male_casualsuit03", [("tissu", "rayures", lambda f: f.c == 0)]),
    "chemisier": ("clothes/female_elegantsuit01", [("tissu", "rayures", lambda f: f.c == 0)]),
    "veste": (
        "clothes/male_casualsuit05",
        # Les revers partagent la composante de la chemise : on les reconnaît à leur place dans la texture.
        [("tissu", "toile", lambda f: f.c == 0 or (f.c in (2, 3) and f.v > 0.72 and (0.3 < f.u < 0.41 or 0.7 < f.u < 0.8))), ("chemise", "rayures", lambda f: f.c in (2, 3))],
    ),
    "costume": (
        "clothes/male_elegantsuit01",
        [("tissu", "laine", lambda f: f.c == 0 and f.l < 0.2), ("chemise", "coton", lambda f: f.c == 0 and f.l >= 0.2)],
    ),
    "salopette": (
        "clothes/male_worksuit01",
        [("tissu", "denim", lambda f: f.c != 1), ("tshirt", "coton", lambda f: f.c == 1)],
    ),
}

BAS = {
    "jean": ("clothes/male_casualsuit04", [("tissu", "denim", lambda f: f.c == 0)]),
    "jeanUse": ("clothes/male_casualsuit01", [("tissu", "denim", lambda f: 0.365 < f.u < 0.71)]),
    "jeanAjuste": ("clothes/female_casualsuit01", [("tissu", "denim", lambda f: f.c == 1)]),
    "pantalon": ("clothes/male_elegantsuit01", [("tissu", "laine", lambda f: f.c == 1)]),
    "legging": ("clothes/female_sportsuit01", [("tissu", "jersey", lambda f: f.c == 1)]),
    "jupe": ("clothes/female_elegantsuit01", [("tissu", "toile", lambda f: f.c == 1)]),
}

CHAUSSURES = {
    "derbies": ("clothes/shoes01", [("cuir", "cuir", lambda f: f.c < 2), ("chaussette", "coton", lambda f: f.c >= 2)]),
    "mocassins": ("clothes/shoes04", [("cuir", "cuir", lambda f: f.c < 2), ("chaussette", "coton", lambda f: f.c >= 2)]),
    "bottines": (
        "clothes/shoes03",
        [("cuir", "cuir", lambda f: f.c not in (2, 3)), ("chaussette", "coton", lambda f: f.c in (2, 3))],
    ),
    "baskets": ("clothes/shoes05", [("cuir", "toile", lambda f: f.c < 2), ("chaussette", "coton", lambda f: f.c >= 2)]),
    "tennis": ("clothes/shoes06", [("cuir", "toile", lambda f: f.c < 2), ("chaussette", "coton", lambda f: f.c >= 2)]),
    "montagne": ("clothes/shoes02", [("cuir", "toile", lambda f: f.c < 2), ("chaussette", "coton", lambda f: f.c >= 2)]),
}

COUVRE_CHEFS = {
    "fedora": ("clothes/fedora01#fedora", [("feutre", "feutre", lambda f: True)]),
    "fedoraIncline": ("clothes/fedora01#fedora_cocked", [("feutre", "feutre", lambda f: True)]),
}

CHEVEUX = {
    "courtNet": "short01",
    "courtMeche": "short02",
    "meche": "short03",
    "plaque": "short04",
    "afro": "afro01",
    "carreAsymetrique": "bob01",
    "carre": "bob02",
    "tresse": "braid01",
    "long": "long01",
    "queueDeCheval": "ponytail01",
}

# Texture (diffuse) et relief propres à chaque pièce : nom du fichier publié → source.
TISSUS = {
    "tshirt": ("clothes/male_casualsuit04", True),
    "tshirtAmple": ("clothes/male_casualsuit06", True),
    "tshirtAjuste": ("clothes/female_casualsuit01", True),
    "tshirtLong": ("clothes/male_casualsuit02", True),
    "chemise": ("clothes/male_casualsuit01", True),
    "chemiseRayee": ("clothes/male_casualsuit03", True),
    "chemisier": ("clothes/female_elegantsuit01", True),
    "veste": ("clothes/male_casualsuit05", True),
    "costume": ("clothes/male_elegantsuit01", False),
    "salopette": ("clothes/male_worksuit01", True),
    "legging": ("clothes/female_sportsuit01", True),
}
# Les pièces du bas partagent la texture de la tenue dont elles viennent.
TEXTURE_DE = {"jean": "tshirt", "jeanUse": "chemise", "jeanAjuste": "tshirtAjuste", "pantalon": "costume", "jupe": "chemisier"}
