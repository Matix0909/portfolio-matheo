# -*- coding: utf-8 -*-
"""
Pong galactique en Python avec pygame.

Installation :  pip install pygame
Lancement   :  python pong.py

Menu      : flèches ou souris pour choisir, Entrée ou clic pour lancer
Modes     : Facile, Normal, Difficile, Impossible (contre l'IA) ou 2 joueurs
Contrôles : joueur gauche Z / S (ou W / S), joueur droit Flèche haut / bas
            Espace = pause (ou rejouer en fin de partie), Échap = menu / quitter
"""
import array
import json
import math
import os
import random
import sys

import pygame

# Terrain
LARGEUR, HAUTEUR = 900, 600
# Fenêtre (avec une marge autour du terrain pour les effets)
FEN_L, FEN_H = 1080, 800
FX, FY = (FEN_L - LARGEUR) // 2, 120          # position du terrain dans la fenêtre
FPS = 60
RAQ_L, RAQ_H, RAQ_V = 14, 100, 8
B = 14
ACCEL = 1.06
SCORE_GAGNANT = 11
POINTS = [1, 2, 3, 5, 0]   # points gagnés par victoire, dans l'ordre des modes
FICHIER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "classement.json")

CYAN = (63, 240, 255)
ROSE = (255, 79, 216)
OR = (255, 211, 110)
VIOLET = (140, 110, 255)
BLANC = (238, 240, 255)
GRIS = (154, 160, 200)

MODES = [
    {"nom": "FACILE",     "desc": "IA lente  ·  1 pt",     "couleur": (93, 255, 155), "ia_v": 3.8, "erreur": 65, "err_angle": 60, "err_vitesse": 25, "reaction": 26, "predit": False, "angle": 0.0,  "v_init": 5.5, "v_max": 12},
    {"nom": "NORMAL",     "desc": "Anticipe  ·  2 pts",         "couleur": CYAN,           "ia_v": 5.3, "erreur": 34, "err_angle": 66, "err_vitesse": 38, "reaction": 18, "predit": True,  "angle": 0.0,  "v_init": 6.5, "v_max": 15},
    {"nom": "DIFFICILE",  "desc": "Vise les angles  ·  3 pts", "couleur": OR,             "ia_v": 7.5, "erreur": 18, "err_angle": 48, "err_vitesse": 30, "reaction": 10, "predit": True,  "angle": 0.35,  "v_init": 7.5, "v_max": 18},
    {"nom": "IMPOSSIBLE", "desc": "Bonne chance  ·  5 pts",           "couleur": (255, 79, 110), "ia_v": 10,  "erreur": 8,  "err_angle": 32, "err_vitesse": 20, "reaction": 5, "predit": True,  "angle": 0.5, "v_init": 8.5, "v_max": 22},
    {"nom": "2 JOUEURS",  "desc": "Hors classement",        "couleur": ROSE,           "ia_v": 0,   "erreur": 0,  "err_angle": 0, "err_vitesse": 0, "reaction": 0, "predit": False, "angle": 0.0,  "v_init": 6.5, "v_max": 16, "duo": True},
]


# Personnalisation (débloquée avec les points du classement)
COULEURS = [
    {"id": "cyan", "nom": "Cyan", "c": (63, 240, 255), "seuil": 0},
    {"id": "vert", "nom": "Vert", "c": (93, 255, 155), "seuil": 0},
    {"id": "or", "nom": "Or", "c": (255, 211, 110), "seuil": 5},
    {"id": "orange", "nom": "Orange", "c": (255, 138, 61), "seuil": 10},
    {"id": "violet", "nom": "Violet", "c": (178, 140, 255), "seuil": 20},
    {"id": "blanc", "nom": "Blanc", "c": (244, 246, 255), "seuil": 40},
]
BALLES = [
    {"id": "soleil", "nom": "Soleil", "base": (255, 211, 110), "chaud": (255, 61, 30), "seuil": 0},
    {"id": "plasma", "nom": "Plasma", "base": (110, 190, 255), "chaud": (225, 245, 255), "seuil": 0},
    {"id": "toxique", "nom": "Toxique", "base": (120, 255, 110), "chaud": (235, 255, 80), "seuil": 15},
    {"id": "arcenciel", "nom": "Arc-en-ciel", "arcenciel": True, "seuil": 30},
]
# Thèmes du terrain et cadres : débloqués en montant de niveau (index dans NIVEAUX)
THEMES = [
    {"id": "espace", "nom": "Espace", "c": (138, 107, 255), "niveau": 0},
    {"id": "neon", "nom": "Néon rétro", "c": (255, 79, 216), "niveau": 1},
    {"id": "ocean", "nom": "Océan", "c": (47, 168, 255), "niveau": 2},
    {"id": "foret", "nom": "Forêt", "c": (93, 255, 155), "niveau": 3},
    {"id": "lave", "nom": "Lave", "c": (255, 106, 42), "niveau": 4},
]
CADRES = [
    {"id": "aucun", "nom": "Aucun", "c": (90, 95, 128), "niveau": 0},
    {"id": "bronze", "nom": "Bronze", "c": (205, 138, 78), "niveau": 2},
    {"id": "argent", "nom": "Argent", "c": (212, 219, 239), "niveau": 3},
    {"id": "or", "nom": "Or", "c": (255, 211, 110), "niveau": 4},
    {"id": "diamant", "nom": "Diamant", "c": (159, 243, 255), "niveau": 6},
]
# Traînées et effets de but : débloqués avec les points
TRAINEES = [
    {"id": "classique", "nom": "Classique", "c": (255, 211, 110), "seuil": 0},
    {"id": "etincelles", "nom": "Étincelles", "c": (255, 243, 160), "seuil": 8},
    {"id": "fumee", "nom": "Fumée", "c": (169, 163, 184), "seuil": 12},
    {"id": "arcenciel", "nom": "Arc-en-ciel", "arcenciel": True, "c": (255, 120, 200), "seuil": 25},
]
EFFETS_BUT = [
    {"id": "explosion", "nom": "Explosion", "c": (255, 138, 61), "seuil": 0},
    {"id": "feuartifice", "nom": "Feu d'artifice", "c": (255, 79, 216), "seuil": 10},
    {"id": "eclair", "nom": "Éclair", "c": (159, 216, 255), "seuil": 20},
    {"id": "trouver", "nom": "Trou de ver", "c": (178, 140, 255), "seuil": 35},
]

# Bonus qui apparaissent sur le terrain
BONUS = {
    "grande": {"nom": "RAQUETTE GÉANTE", "c": (93, 255, 155)},
    "mini": {"nom": "ADVERSAIRE RÉTRÉCI", "c": (255, 90, 110)},
    "lente": {"nom": "BALLE RALENTIE", "c": (111, 168, 255)},
    "bouclier": {"nom": "BOUCLIER", "c": (255, 211, 110)},
    "multi": {"nom": "MULTIBALLE", "c": (255, 157, 61)},
    "fantome": {"nom": "BALLE FANTÔME", "c": (201, 195, 255)},
    "inverse": {"nom": "COMMANDES INVERSÉES", "c": (230, 107, 255)},
    "aimant": {"nom": "AIMANT", "c": (242, 242, 90)},
    "mur": {"nom": "MUR D'ÉNERGIE", "c": (217, 160, 102)},
}
COMMANDES_DEF = {"j1haut": "z", "j1bas": "s", "j2haut": "up", "j2bas": "down"}   # noms de touches pygame
COIN, RAQ_LARGE = 70, 130    # mode 4 joueurs : blocs dans les coins, raquettes horizontales


# Types de partie
VARIANTES = [
    {"id": "classique", "nom": "CLASSIQUE", "desc": "Premier à 11 points"},
    {"id": "chrono", "nom": "CONTRE LA MONTRE", "desc": "Le plus de buts en 2 min"},
    {"id": "survie", "nom": "SURVIE", "desc": "3 vies, balle qui accélère"},
    {"id": "tournoi", "nom": "TOURNOI", "desc": "Les 4 IA d'affilée"},
    {"id": "fondante", "nom": "FONDANTE", "desc": "Ta raquette rétrécit"},
    {"id": "gravite", "nom": "GRAVITÉ", "desc": "La balle tombe"},
    {"id": "entrainement", "nom": "ENTRAÎNEMENT", "desc": "Un canon te bombarde"},
    {"id": "quatre", "nom": "4 JOUEURS", "desc": "Toi contre 3 IA"},
]
SANS_DUO = ("survie", "tournoi", "entrainement", "quatre")
AIDES = {
    "classique": "Premier à 11 points  ·  une victoire rapporte des points au classement",
    "chrono": "2 minutes : celui qui a marqué le plus de buts gagne  ·  une victoire rapporte des points",
    "survie": "Contre l'IA seulement  ·  3 vies  ·  1 point au classement toutes les 30 secondes tenues",
    "tournoi": "Facile, Normal, Difficile puis Impossible en 7 points  ·  une défaite et c'est fini  ·  +10 pts si tu gagnes tout",
    "fondante": "Premier à 11  ·  chaque frappe fait rétrécir la raquette, elle reprend sa taille après chaque but",
    "gravite": "Premier à 11  ·  la balle tombe comme un vrai objet et rebondit au sol",
    "entrainement": "Pas de score : un canon t'envoie des balles en angle, de plus en plus vite  ·  Échap pour arrêter",
    "quatre": "Une raquette sur chaque côté, 5 vies chacun  ·  le dernier en vie gagne  ·  contre 3 IA",
}
ORDRE_TOURNOI = [0, 1, 2, 3]   # index dans MODES
ONGLETS = ["general", "chrono", "survie", "tournoi"]
NOMS_ONGLETS = {"general": "GÉNÉRAL", "chrono": "CONTRE LA MONTRE", "survie": "SURVIE", "tournoi": "TOURNOI"}
DUREE_CHRONO = 120 * FPS

# Niveaux (expérience gagnée à chaque partie)
NIVEAUX = [("RECRUE", 0), ("CADET", 100), ("PILOTE", 250), ("CAPITAINE", 500),
           ("COMMANDANT", 900), ("AMIRAL", 1500), ("LÉGENDE", 2500)]


def niveau(xp):
    i = 0
    while i + 1 < len(NIVEAUX) and xp >= NIVEAUX[i + 1][1]:
        i += 1
    suivant = NIVEAUX[i + 1][1] if i + 1 < len(NIVEAUX) else None
    return {"i": i, "nom": NIVEAUX[i][0], "min": NIVEAUX[i][1], "max": suivant}


def _gagne(r):
    return r["gagne"] and r["type"] != "survie"


# Succès à débloquer
SUCCES = [
    {"id": "premiere", "nom": "Premier pas", "desc": "Jouer ta première partie", "test": lambda r, xp: True},
    {"id": "victoire", "nom": "Première victoire", "desc": "Battre l'IA pour la première fois", "test": lambda r, xp: _gagne(r)},
    {"id": "difficile", "nom": "Coriace", "desc": "Battre l'IA en Difficile", "test": lambda r, xp: _gagne(r) and r["mode"] == 2},
    {"id": "impossible", "nom": "L'impossible", "desc": "Battre l'IA en Impossible", "test": lambda r, xp: _gagne(r) and r["mode"] == 3},
    {"id": "blanchissage", "nom": "Blanchissage", "desc": "Gagner sans encaisser un seul but", "test": lambda r, xp: _gagne(r) and r["encaisses"] == 0},
    {"id": "remontada", "nom": "Remontada", "desc": "Gagner après avoir été mené de 5 buts", "test": lambda r, xp: _gagne(r) and r["pire_ecart"] >= 5},
    {"id": "serie20", "nom": "Infatigable", "desc": "Faire une série de 20 échanges", "test": lambda r, xp: r["record"] >= 20},
    {"id": "serie40", "nom": "Mur cosmique", "desc": "Faire une série de 40 échanges", "test": lambda r, xp: r["record"] >= 40},
    {"id": "collection", "nom": "Collectionneur", "desc": "Prendre les 4 bonus différents en une partie", "test": lambda r, xp: r["bonus"] >= 4},
    {"id": "sansbonus", "nom": "Pur talent", "desc": "Gagner, bonus activés, sans en prendre un seul", "test": lambda r, xp: _gagne(r) and r["opt_bonus"] and r["bonus"] == 0},
    {"id": "bouclier", "nom": "Sauvé de justesse", "desc": "Être sauvé par ton bouclier", "test": lambda r, xp: r["bouclier"]},
    {"id": "chrono", "nom": "Éclair", "desc": "Marquer 10 buts en Contre la montre", "test": lambda r, xp: r["type"] == "chrono" and r["marques"] >= 10},
    {"id": "survie60", "nom": "Survivant", "desc": "Tenir 1 minute en Survie", "test": lambda r, xp: r["type"] == "survie" and r["secs"] >= 60},
    {"id": "survie180", "nom": "Increvable", "desc": "Tenir 3 minutes en Survie", "test": lambda r, xp: r["type"] == "survie" and r["secs"] >= 180},
    {"id": "champion", "nom": "Champion", "desc": "Remporter un tournoi", "test": lambda r, xp: r["type"] == "tournoi" and r["champion"]},
    {"id": "meteore", "nom": "Billard spatial", "desc": "Marquer après un rebond sur une météorite", "test": lambda r, xp: r["but_meteore"]},
    {"id": "marathon", "nom": "Marathon", "desc": "Jouer 50 parties", "test": lambda r, xp: r.get("parties_total", 0) >= 50},
    {"id": "sansfaute", "nom": "Sans faute", "desc": "Battre l'IA Impossible 11 à 0", "test": lambda r, xp: _gagne(r) and r["type"] == "classique" and r["mode"] == 3 and r["encaisses"] == 0},
    {"id": "accro", "nom": "Accro", "desc": "Jouer 7 jours d'affilée", "test": lambda r, xp: r.get("jours_suite", 0) >= 7},
    {"id": "styles", "nom": "Collectionneur de styles", "desc": "Débloquer toutes les couleurs de raquette", "test": lambda r, xp: r.get("points_total", 0) >= 40},
    {"id": "legende", "nom": "Légende", "desc": "Atteindre le niveau Légende", "test": lambda r, xp: xp >= 2500},
]


def trouver(liste, ident):
    return next((x for x in liste if x["id"] == ident), liste[0])


def arc_en_ciel(t):
    h = (t * 4) % 360 / 60
    x = 1 - abs(h % 2 - 1)
    r, g, b = [(1, x, 0), (x, 1, 0), (0, 1, x), (0, x, 1), (x, 0, 1), (1, 0, x)][int(h) % 6]
    return (int(90 + r * 165), int(90 + g * 165), int(90 + b * 165))


# ---------------- Son (synthétisé, aucun fichier) ----------------
class Son:
    TAUX = 22050

    def __init__(self, actif):
        self.actif = actif
        self.sons = {}
        self.musique_canal = None
        self.ok = False
        try:
            pygame.mixer.init(self.TAUX, -16, 1, 512)
            self.ok = True
        except pygame.error:
            return
        t = self.TAUX
        self.sons["frappe0"] = self.onde([440], 0.09, "carre", 0.25, 1.6)
        self.sons["frappe1"] = self.onde([620], 0.09, "carre", 0.25, 1.6)
        self.sons["frappe2"] = self.onde([860], 0.09, "carre", 0.25, 1.6)
        self.sons["mur"] = self.onde([240], 0.06, "triangle", 0.3)
        self.sons["but"] = self.melange(self.bruit(0.6, 0.4), self.onde([320], 0.55, "scie", 0.18, 0.25))
        self.sons["bonus"] = self.suite([523, 659, 784, 1047], 0.12, 0.06, "triangle", 0.25)
        self.sons["bouclier"] = self.onde([880], 0.3, "sinus", 0.35, 0.5)
        self.sons["bip"] = self.onde([660], 0.1, "sinus", 0.3)
        self.sons["go"] = self.onde([1046], 0.25, "sinus", 0.3)
        self.sons["victoire"] = self.suite([523, 659, 784, 1047, 784, 1047], 0.22, 0.13, "carre", 0.16)
        self.sons["defaite"] = self.suite([392, 330, 262, 196], 0.3, 0.18, "triangle", 0.25)
        # musique d'ambiance : arpège doux sur 4 accords, jouée en boucle
        accords = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 207.7, 246.9)]
        pas = 0.19
        total = int(t * pas * 64)
        buf = [0.0] * total
        for k in range(64):
            acc = accords[(k // 16) % 4]
            i = k % 16
            self.ajouter(buf, int(k * pas * t), acc[i % 3] * (2 if i % 6 < 3 else 4), 0.35, "sinus", 0.05)
            if i % 8 == 0:
                self.ajouter(buf, int(k * pas * t), acc[0] / 2, 1.2, "triangle", 0.09)
        self.sons["musique"] = self.vers_son(buf)

    # -- fabrication des sons --
    def forme(self, nom, phase):
        if nom == "sinus":
            return math.sin(2 * math.pi * phase)
        if nom == "carre":
            return 1.0 if phase % 1 < 0.5 else -1.0
        if nom == "triangle":
            return 4 * abs(phase % 1 - 0.5) - 1
        return 2 * (phase % 1) - 1   # scie

    def ajouter(self, buf, debut, freq, duree, forme, vol, glisse=0):
        n = int(self.TAUX * duree)
        phase = 0.0
        for i in range(n):
            if debut + i >= len(buf):
                break
            f = freq * (glisse ** (i / n)) if glisse else freq
            phase += f / self.TAUX
            env = (1 - i / n) ** 2
            buf[debut + i] += self.forme(forme, phase) * vol * env

    def onde(self, freqs, duree, forme, vol, glisse=0):
        buf = [0.0] * int(self.TAUX * duree)
        for f in freqs:
            self.ajouter(buf, 0, f, duree, forme, vol, glisse)
        return self.vers_son(buf)

    def suite(self, freqs, duree, ecart, forme, vol):
        buf = [0.0] * int(self.TAUX * (ecart * len(freqs) + duree))
        for k, f in enumerate(freqs):
            self.ajouter(buf, int(k * ecart * self.TAUX), f, duree, forme, vol)
        return self.vers_son(buf)

    def bruit(self, duree, vol):
        n = int(self.TAUX * duree)
        buf, dernier = [], 0.0
        for i in range(n):
            dernier = dernier * 0.85 + random.uniform(-1, 1) * 0.15   # bruit adouci
            buf.append(dernier * vol * 3 * (1 - i / n))
        return buf

    def melange(self, a, b_son):
        b = list(array.array("h", b_son.get_raw()))
        n = max(len(a), len(b))
        return self.vers_son([(a[i] if i < len(a) else 0) + (b[i] / 32767 if i < len(b) else 0) for i in range(n)])

    def vers_son(self, buf):
        donnees = array.array("h", (int(max(-1.0, min(1.0, v)) * 32767) for v in buf))
        return pygame.mixer.Sound(buffer=donnees.tobytes())

    # -- lecture --
    def jouer(self, nom):
        if self.ok and self.actif and nom in self.sons:
            self.sons[nom].play()

    def regler_volumes(self, musique, effets):
        """musique et effets entre 0 et 100."""
        self.vol_mus = musique / 100
        if not self.ok:
            return
        for nom, son in self.sons.items():
            if nom != "musique":
                son.set_volume(effets / 100)
        if self.musique_canal:
            self.musique_canal.set_volume(self.vol_mus)

    def musique(self, on):
        if not self.ok:
            return
        if on and self.actif:
            if not (self.musique_canal and self.musique_canal.get_busy()):
                self.musique_canal = self.sons["musique"].play(loops=-1)
                if self.musique_canal:
                    self.musique_canal.set_volume(getattr(self, "vol_mus", 0.7))
        elif self.musique_canal:
            self.musique_canal.stop()
            self.musique_canal = None

    def basculer(self, en_jeu):
        self.actif = not self.actif
        if not self.actif:
            pygame.mixer.stop()
            self.musique_canal = None
        elif en_jeu:
            self.musique(True)


def mul(c, k):
    return tuple(max(0, min(255, int(v * k))) for v in c)


def lueur(rayon, couleur, intensite=1.0):
    """Halo rond (fond noir) à coller en mode additif."""
    s = pygame.Surface((rayon * 2, rayon * 2), 0, 32)
    s.fill((0, 0, 0))
    for r in range(rayon, 0, -1):
        k = min(1.0, intensite * (1 - r / rayon) ** 2)
        pygame.draw.circle(s, mul(couleur, k), (rayon, rayon), r)
    return s


# ---------------- Fond galaxie du terrain ----------------
class Galaxie:
    def __init__(self):
        self.fond = pygame.Surface((LARGEUR, HAUTEUR), 0, 32)
        self.fond.fill((5, 3, 15))
        nuages = [(180, 140, 260, (120, 40, 200)), (720, 470, 300, (255, 60, 180)),
                  (650, 120, 220, (40, 120, 255)), (250, 500, 240, (30, 200, 220)),
                  (450, 300, 380, (90, 50, 180))]
        for x, y, r, c in nuages:
            for _ in range(4):
                rr = int(r * random.uniform(0.5, 1))
                self.fond.blit(lueur(rr, c, 0.35), (x + random.randint(-60, 60) - rr, y + random.randint(-50, 50) - rr),
                               special_flags=pygame.BLEND_RGB_ADD)
        for _ in range(900):
            v = random.randint(30, 110)
            self.fond.set_at((random.randrange(LARGEUR), random.randrange(HAUTEUR)), (v, v, v + 10))

        teintes = [(255, 255, 255), (207, 227, 255), (255, 230, 199), (217, 201, 255)]
        self.etoiles = []
        for _ in range(220):
            plan = 0 if random.random() < 0.6 else (1 if random.random() < 0.7 else 2)
            self.etoiles.append({"x": random.uniform(0, LARGEUR), "y": random.uniform(0, HAUTEUR), "plan": plan,
                                 "v": (0.05, 0.12, 0.25)[plan], "r": (1, 1, 2)[plan],
                                 "phase": random.uniform(0, 6.28), "vit": random.uniform(0.01, 0.04),
                                 "c": random.choice(teintes)})
        self.gx, self.gy = 700, 150
        self.points = []
        for _ in range(1600):
            bras = random.randint(0, 1)
            t = random.random() ** 0.7
            dist = t * 150
            ang = bras * math.pi + t * 5.2 + random.uniform(-0.35, 0.35) * (1 - t * 0.5)
            if t < 0.25:
                c = (255, random.randint(200, 240), random.randint(170, 220))
            else:
                v = random.uniform(0.35, 0.8)
                c = (int(random.randint(140, 200) * v), int(random.randint(150, 200) * v), int(255 * v))
            self.points.append((dist, ang, c))
        self.coeur = lueur(55, (255, 200, 150), 0.9)
        self.filantes = []
        self.temps = 0

    def dessiner(self, s):
        self.temps += 1
        s.blit(self.fond, (0, 0))
        rot = self.temps * 0.0012
        inc, cs, sn = 0.42, math.cos(-0.4), math.sin(-0.4)
        s.blit(self.coeur, (self.gx - 55, self.gy - 55), special_flags=pygame.BLEND_RGB_ADD)
        for dist, ang, c in self.points:
            a = ang + rot * (1.6 - dist / 150)
            x, y = math.cos(a) * dist, math.sin(a) * dist
            s.fill(c, (self.gx + x * cs - y * sn, self.gy + (x * sn + y * cs) * inc, 1, 1), special_flags=pygame.BLEND_RGB_ADD)
        for e in self.etoiles:
            e["x"] -= e["v"]
            if e["x"] < -2:
                e["x"], e["y"] = LARGEUR + 2, random.uniform(0, HAUTEUR)
            k = 0.45 + 0.55 * abs(math.sin(e["phase"] + self.temps * e["vit"]))
            pygame.draw.circle(s, mul(e["c"], k), (int(e["x"]), int(e["y"])), e["r"])
            if e["plan"] == 2:
                c2 = mul(e["c"], k * 0.4)
                pygame.draw.line(s, c2, (e["x"] - 4, e["y"]), (e["x"] + 4, e["y"]))
                pygame.draw.line(s, c2, (e["x"], e["y"] - 4), (e["x"], e["y"] + 4))
        if random.random() < 0.004:
            self.filantes.append([random.uniform(100, LARGEUR), random.uniform(-20, HAUTEUR / 3),
                                  random.uniform(-9, -6), random.uniform(3, 5), 1.0])
        for f in self.filantes:
            f[0] += f[2]; f[1] += f[3]; f[4] -= 0.02
            for i in range(10):
                c = mul((255, 255, 255), max(f[4], 0) * (1 - i / 10))
                pygame.draw.line(s, c, (f[0] - f[2] * i, f[1] - f[3] * i),
                                 (f[0] - f[2] * (i + 1), f[1] - f[3] * (i + 1)), 2)
        self.filantes = [f for f in self.filantes if f[4] > 0]


# ---------------- Thèmes du terrain ----------------
class Themes:
    """Un fond fixe préparé une fois par thème, plus une petite animation."""

    def __init__(self):
        self.fonds = {}
        self.bulles = []

    def fond(self, theme):
        if theme in self.fonds:
            return self.fonds[theme]
        f = pygame.Surface((LARGEUR, HAUTEUR), 0, 32)
        def degrade(haut, bas, y0=0, y1=HAUTEUR):
            for y in range(y0, y1):
                k = (y - y0) / max(1, y1 - y0)
                pygame.draw.line(f, tuple(int(a + (b - a) * k) for a, b in zip(haut, bas)), (0, y), (LARGEUR, y))
        if theme == "neon":
            degrade((18, 0, 42), (58, 10, 74), 0, int(HAUTEUR * 0.55))
            degrade((58, 10, 74), (10, 0, 22), int(HAUTEUR * 0.55), HAUTEUR)
            cx, cy, r = LARGEUR // 2, int(HAUTEUR * 0.5), 150
            for y in range(cy - r, cy):
                k = (y - (cy - r)) / r
                demi = int(math.sqrt(max(0, r * r - (cy - y) ** 2)))
                pygame.draw.line(f, (255, int(211 - k * 132), int(110 + k * 106)), (cx - demi, y), (cx + demi, y))
            for i in range(6):
                pygame.draw.rect(f, (42, 8, 56), (cx - r, cy - 60 + i * 11, 2 * r, 3 + int(i * 0.8)))
        elif theme == "ocean":
            degrade((10, 74, 122), (2, 15, 29))
            for x in range(0, LARGEUR, 6):
                h2 = int(20 + abs(math.sin(x * 0.02)) * 30 + math.sin(x * 0.13) * 8)
                pygame.draw.rect(f, (10, 40, 30), (x, HAUTEUR - h2, 6, h2))
        elif theme == "foret":
            degrade((11, 42, 26), (3, 17, 10))
            f.blit(lueur(90, (120, 140, 115), 0.6), (int(LARGEUR * 0.78) - 90, int(HAUTEUR * 0.2) - 90), special_flags=pygame.BLEND_RGB_ADD)
            for rang, coul in ((0, (6, 25, 15)), (1, (2, 11, 6))):
                x = -20
                while x < LARGEUR + 40:
                    ht = 120 + (x * 7919) % 90 + rang * 60
                    pygame.draw.polygon(f, coul, [(x, HAUTEUR + 5), (x + 30 + rang * 10, HAUTEUR + 5 - ht), (x + 60 + rang * 20, HAUTEUR + 5)])
                    x += 38 + rang * 20
        elif theme == "lave":
            degrade((26, 5, 4), (90, 20, 5))
            alea = random.Random(7)
            for _ in range(14):
                x, y = alea.uniform(0, LARGEUR), alea.uniform(0, HAUTEUR)
                pts = [(x, y)]
                for _ in range(6):
                    x += alea.uniform(-40, 40)
                    y += alea.uniform(-30, 30)
                    pts.append((x, y))
                pygame.draw.lines(f, (120, 40, 10), False, pts, 6)
                pygame.draw.lines(f, (255, 120, 30), False, pts, 2)
        self.fonds[theme] = f
        return f

    def dessiner(self, s, theme, t):
        s.blit(self.fond(theme), (0, 0))
        if theme == "neon":
            horizon = int(HAUTEUR * 0.5)
            for i in range(-12, 13):
                pygame.draw.line(s, (200, 60, 170), (LARGEUR // 2 + i * 12, horizon), (LARGEUR // 2 + i * 120, HAUTEUR), 1)
            for i in range(10):
                k = (i + (t * 0.02) % 1) / 10
                y = int(horizon + k * k * (HAUTEUR - horizon))
                pygame.draw.line(s, mul((255, 79, 216), 0.3 + k * 0.7), (0, y), (LARGEUR, y), 1)
        elif theme == "ocean":
            rayons = pygame.Surface((LARGEUR, HAUTEUR), 0, 32)
            rayons.fill((0, 0, 0))
            for i in range(5):
                x = 120 + i * 170 + math.sin(t * 0.01 + i) * 40
                pygame.draw.polygon(rayons, (14, 26, 34), [(x, 0), (x + 50, 0), (x + 160, HAUTEUR), (x + 60, HAUTEUR)])
            s.blit(rayons, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
            if len(self.bulles) < 40 and random.random() < 0.3:
                self.bulles.append([random.uniform(0, LARGEUR), HAUTEUR + 10, random.uniform(2, 6), random.uniform(0.5, 1.4)])
            for b in self.bulles:
                b[1] -= b[3]
                b[0] += math.sin((b[1] + b[2] * 40) * 0.03) * 0.4
                pygame.draw.circle(s, (150, 190, 215), (int(b[0]), int(b[1])), int(b[2]), 1)
            self.bulles = [b for b in self.bulles if b[1] > -10]
        elif theme == "foret":
            for i in range(26):
                x = (i * 137 + math.sin(t * 0.01 + i) * 60) % LARGEUR
                y = 80 + (i * 89) % (HAUTEUR - 160) + math.cos(t * 0.013 + i * 2) * 30
                a = 0.3 + 0.7 * max(0, math.sin(t * 0.05 + i * 1.7))
                s.blit(lueur(8, mul((210, 255, 120), a), 0.8), (int(x) - 8, int(y) - 8), special_flags=pygame.BLEND_RGB_ADD)
        elif theme == "lave":
            if len(self.bulles) < 50 and random.random() < 0.5:
                self.bulles.append([random.uniform(0, LARGEUR), HAUTEUR + 5, random.uniform(1, 2.6), random.uniform(0.6, 1.8)])
            for b in self.bulles:
                b[1] -= b[3]
                b[0] += math.sin(b[1] * 0.05) * 0.5
                k = max(0, b[1] / HAUTEUR)
                pygame.draw.circle(s, mul((255, int(120 + k * 80), 40), k), (int(b[0]), int(b[1])), max(1, int(b[2])))
            self.bulles = [b for b in self.bulles if b[1] > -10]


# ---------------- Espace autour du terrain ----------------
class Espace:
    """Étoiles en vitesse lumière, étincelles et ondes qui sortent du terrain."""

    def __init__(self):
        self.warp = [[random.random(), random.random(), random.uniform(0.2, 1)] for _ in range(170)]
        self.vitesse = 0.3
        self.couleur = (255, 255, 255)
        self.debris = []
        self.ondes = []

    def jaillir(self, x, y, dir_x, dir_y, couleur, n, force=1.0):
        """x, y en coordonnées du terrain ; les étincelles partent du bord du terrain vers l'extérieur."""
        sx = FX if dir_x < 0 else FX + LARGEUR if dir_x > 0 else FX + x
        sy = FY if dir_y < 0 else FY + HAUTEUR if dir_y > 0 else FY + y
        for _ in range(n):
            v = random.uniform(3, 13) * force
            ax = dir_x or random.uniform(-0.6, 0.6)
            ay = dir_y or random.uniform(-0.9, 0.9)
            self.debris.append([sx, sy, ax * v + random.uniform(-1.5, 1.5), ay * v + random.uniform(-1.5, 1.5),
                                1.0, random.uniform(0.008, 0.02), couleur, random.uniform(1, 3.2)])
        if len(self.debris) > 900:
            del self.debris[:len(self.debris) - 900]

    def onde(self, x, y, couleur):
        self.ondes.append([FX + x, FY + y, 10, 1.0, couleur])

    def dessiner(self, s):
        cx, cy = FEN_L / 2, FEN_H / 2
        for st in self.warp:
            st[2] -= 0.0025 * self.vitesse
            if st[2] <= 0.05:
                st[0], st[1], st[2] = random.random(), random.random(), 1.0
            px = cx + (st[0] - 0.5) * FEN_L / st[2]
            py = cy + (st[1] - 0.5) * FEN_H / st[2]
            lg = 1 + self.vitesse * 5 * (1 - st[2])
            qx = cx + (px - cx) * (1 - 0.02 * lg)
            qy = cy + (py - cy) * (1 - 0.02 * lg)
            k = min(1.0, (1 - st[2]) * 1.4)
            pygame.draw.line(s, mul(self.couleur, k), (qx, qy), (px, py), max(1, int((1 - st[2]) * 2.5)))
        self.vitesse += (0.3 - self.vitesse) * 0.01

        for o in self.ondes:
            o[2] += 14; o[3] -= 0.018
            if o[3] > 0:
                pygame.draw.circle(s, mul(o[4], o[3] * 0.7), (int(o[0]), int(o[1])), int(o[2]), max(1, int(3 * o[3])))
        self.ondes = [o for o in self.ondes if o[3] > 0]

        for d in self.debris:
            d[0] += d[2]; d[1] += d[3]; d[2] *= 0.975; d[3] = d[3] * 0.975 + 0.06; d[4] -= d[5]
            if d[4] > 0:
                pygame.draw.circle(s, mul(d[6], d[4]), (int(d[0]), int(d[1])), max(1, int(d[7] * (0.4 + d[4] * 0.6))))
        self.debris = [d for d in self.debris if d[4] > 0 and d[1] < FEN_H + 20]


# ---------------- Raquette ----------------
class Raquette:
    def __init__(self, x, couleur, cote):
        self.rect = pygame.Rect(x, HAUTEUR // 2 - RAQ_H // 2, RAQ_L, RAQ_H)
        self.y = float(self.rect.y)
        self.couleur = couleur
        self.cote = cote          # -1 = gauche, 1 = droite
        self.glow = 0.0
        self.choc = 0.0
        self.fonte = 1.0
        self.h = float(RAQ_H)
        self.halo = pygame.Surface((RAQ_L + 60, RAQ_H + 60), 0, 32)
        self.halo.fill((0, 0, 0))
        for i in range(30, 0, -1):
            pygame.draw.rect(self.halo, mul(couleur, 0.55 * (1 - i / 30) ** 2),
                             (30 - i, 30 - i, RAQ_L + 2 * i, RAQ_H + 2 * i), border_radius=7 + i)

    def deplacer(self, dy):
        self.y = max(0, min(HAUTEUR - self.h, self.y + dy))
        self.rect.y = round(self.y)

    def changer_hauteur(self, cible):
        avant = self.h
        self.h += (cible - self.h) * 0.15
        self.rect.height = round(self.h)
        self.deplacer(-(self.h - avant) / 2)

    def dessiner(self, s):
        self.glow *= 0.92
        self.choc *= 0.85
        ecrase = int(self.choc * 5)
        r = self.rect.inflate(0, ecrase * 2).move(int(self.cote * self.choc * 6), 0)
        h = self.halo
        if self.glow > 0.05 or abs(self.h - RAQ_H) > 1:
            w, hh = h.get_size()
            k = 1 + self.glow * 0.5
            h = pygame.transform.smoothscale(h, (int(w * k), int((hh - RAQ_H + self.h) * k)))
        s.blit(h, h.get_rect(center=r.center), special_flags=pygame.BLEND_RGB_ADD)
        pygame.draw.rect(s, self.couleur, r, border_radius=7)
        pygame.draw.rect(s, (255, 255, 255), r.inflate(-8, -24), border_radius=3)


# ---------------- Jeu ----------------
class Jeu:
    def __init__(self):
        pygame.init()
        pygame.display.set_caption("Pong galactique")
        self.ecran = pygame.display.set_mode((FEN_L, FEN_H))
        pygame.key.stop_text_input()
        self.monde = pygame.Surface((FEN_L, FEN_H), 0, 32)
        self.toile = pygame.Surface((LARGEUR, HAUTEUR), 0, 32)
        self.horloge = pygame.time.Clock()
        self.f_titre = pygame.font.SysFont("arialblack,impact,arial", 96, bold=True)
        self.f_score = pygame.font.SysFont("arialblack,impact,arial", 56, bold=True)
        self.f_hud = pygame.font.SysFont("arialblack,impact,arial", 46, bold=True)
        self.f_chrono = pygame.font.SysFont("consolas,menlo,dejavusansmono,couriernew", 34, bold=True)
        self.f_mode = pygame.font.SysFont("arial", 22, bold=True)
        self.f_petit = pygame.font.SysFont("arial", 16)
        self.f_mini = pygame.font.SysFont("arial", 13, bold=True)
        self.galaxie = Galaxie()
        self.themes = Themes()
        self.espace = Espace()
        self.feux, self.eclairs, self.spirales = [], [], []
        self.attente_touche = None
        self.page_aide = 0
        self.halo_texte = {}
        self.cadres = {}
        self.choix = 1
        self.choix_accueil = 0
        self.vue = "accueil"
        self.saisie = ""
        self.msg = ""
        self.charger()
        self.son = Son(self.son_actif)
        self.son.regler_volumes(self.vol_musique, self.vol_effets)
        self.en_jeu = False
        self.variante_jeu = "classique"
        self.vies = 3
        self.info = self.info_vierge()
        self.tournoi_etape = 0
        self.dernier_res = None
        self.onglet = "general"
        self.asteroides, self.trou_noir = [], None
        self.prochain_ast, self.prochain_trou = 240, 900
        self.orbe = None
        self.prochain_bonus = 400
        self.lenteur = 0
        self.effets = [{"grande": 0, "mini": 0, "bouclier": False, "inverse": 0, "aimant": False, "mur": 0, "mur_y": 0} for _ in range(2)]
        self.extras, self.fantome, self.colle = [], 0, None
        self.q4 = None
        self.particules, self.anneaux, self.popups = [], [], []
        self.secousse = 0.0
        self.flash = 0.0
        self.flash_couleur = (255, 255, 255)
        self.cadre_couleur = VIOLET
        self.cadre_boost = 0.0
        self.scores = [0, 0]
        self.pas_jeu = 0
        self.echanges = 0
        self.record = 0
        self.saut = [0.0, 0.0]

    # ----- état de partie -----
    def demarrer(self, i):
        self.mode = MODES[i]
        self.choix = i
        self.cj1 = trouver(COULEURS, self.couleur)["c"]
        self.g = Raquette(34, self.cj1, -1)
        self.d = Raquette(LARGEUR - 34 - RAQ_L, ROSE, 1)
        self.scores = [0, 0]
        self.pause = False
        self.gagnant = None
        self.particules, self.anneaux, self.popups = [], [], []
        self.pas_jeu = 0
        self.record = 0
        self.cadre_couleur = VIOLET
        self.effets = [{"grande": 0, "mini": 0, "bouclier": False, "inverse": 0, "aimant": False, "mur": 0, "mur_y": 0} for _ in range(2)]
        self.extras, self.fantome, self.colle = [], 0, None
        self.orbe = None
        self.prochain_bonus = 360
        duo = self.mode.get("duo")
        self.variante_jeu = "classique" if (self.variante in SANS_DUO and duo) else self.variante
        self.vies = 3
        self.info = self.info_vierge()
        self.asteroides, self.trou_noir = [], None
        self.prochain_ast, self.prochain_trou = 240, 900
        pygame.key.stop_text_input()
        self.nouvelle_balle(random.choice((-1, 1)))
        if self.variante_jeu == "entrainement":
            self.nouvelle_balle(-1)
        if self.variante_jeu == "quatre":
            self.init_quatre()
            self.scores = [5, 3]
        self.en_jeu = True
        self.son.musique(True)

    def touche_code(self, action):
        try:
            return pygame.key.key_code(self.commandes[action])
        except (ValueError, KeyError):
            return pygame.key.key_code(COMMANDES_DEF[action])

    def appui(self, action, t):
        if t[self.touche_code(action)]:
            return True
        return action == "j1haut" and self.commandes.get("j1haut") == "z" and t[pygame.K_w]   # clavier QWERTY

    def veut_monter(self, cote, t):
        inv = self.effets[cote]["inverse"] > 0
        return self.appui(("j2" if cote else "j1") + ("bas" if inv else "haut"), t)

    def veut_descendre(self, cote, t):
        inv = self.effets[cote]["inverse"] > 0
        return self.appui(("j2" if cote else "j1") + ("haut" if inv else "bas"), t)

    @staticmethod
    def info_vierge():
        return {"bonus": set(), "bouclier": False, "pire_ecart": 0, "nouveaux": [], "niveau_sup": "", "xp": 0,
                "rebond_meteore": False, "but_meteore": False}

    def v_max_jeu(self):
        return 30 if self.variante_jeu == "survie" else self.mode["v_max"]

    def nouvelle_balle(self, direction):
        self.bx, self.by = LARGEUR / 2 - B / 2, HAUTEUR / 2 - B / 2
        self.vx = self.mode["v_init"] * direction
        self.vy = random.uniform(-4, 4)
        self.attente = 60
        self.traine = []
        self.nouvelle_erreur()
        self.reaction = 0
        self.echanges = 0
        self.lenteur = 0
        self.colle = None

    def exploser(self, x, y, couleur, n, force=1.0):
        for _ in range(n):
            a, v = random.uniform(0, 6.28), random.uniform(1, 6) * force
            self.particules.append([x, y, math.cos(a) * v, math.sin(a) * v, 1.0, 0.025, couleur, random.uniform(1.5, 3.5)])

    def chaleur(self):
        m = self.mode
        return max(0.0, min(1.0, (abs(self.vx) - m["v_init"]) / (self.v_max_jeu() - m["v_init"])))

    def couleur_balle(self, h):
        st = trouver(BALLES, self.balle)
        if st.get("arcenciel"):
            return arc_en_ciel(self.galaxie.temps)
        return tuple(int(b + (c - b) * h) for b, c in zip(st["base"], st["chaud"]))

    # ----- IA -----
    def predire_y(self, x_cible):
        if self.vx == 0:
            return HAUTEUR / 2
        t = (x_cible - self.bx) / self.vx
        if t < 0:
            return HAUTEUR / 2
        haut = HAUTEUR - B
        periode = 2 * haut
        y = (self.by + self.vy * t) % periode
        if y > haut:
            y = periode - y
        return y + B / 2

    def nouvelle_erreur(self):
        # L'IA se trompe plus quand la balle part en angle ou va vite, et met un moment à réagir.
        m = self.mode
        amplitude = m["erreur"] + m["err_angle"] * min(1, abs(self.vy) / 7.5) + m["err_vitesse"] * self.chaleur()
        self.erreur = random.uniform(-amplitude, amplitude)
        self.reaction = m["reaction"]

    def ia(self):
        m = self.mode
        if self.vx > 0 and self.reaction > 0:
            self.reaction -= 1
            return
        if self.vx > 0 and (m["predit"] or self.bx > LARGEUR * 0.45):
            predit = m["predit"] and self.variante_jeu != "gravite"
            cible = (self.predire_y(self.d.rect.x - B) if predit else self.by + B / 2) + self.erreur
            if m["angle"]:
                cible += (1 if self.by < HAUTEUR / 2 else -1) * m["angle"] * self.d.h * 0.4
        else:
            cible = HAUTEUR / 2
        if self.effets[1]["inverse"] > 0:
            cible += math.sin(self.galaxie.temps * 0.12) * 110      # l'IA est déboussolée
        ecart = cible - self.d.rect.centery
        if abs(ecart) > 4:
            self.d.deplacer(math.copysign(min(abs(ecart), m["ia_v"]), ecart))

    # ----- physique -----
    def rebond(self, raq, direction, par_ia):
        dec = ((self.by + B / 2) - raq.rect.centery) / (raq.h / 2)
        dec = max(-1, min(1, dec))
        self.vx = min(abs(self.vx) * ACCEL, self.v_max_jeu()) * direction
        self.vy = dec * 7.5
        raq.glow, raq.choc = 1.0, 1.0
        self.info["rebond_meteore"] = False
        if self.variante_jeu == "fondante":
            raq.fonte = max(0.4, raq.fonte * 0.9)
        if self.variante_jeu == "entrainement":
            if direction > 0:
                self.scores[0] += 1                       # balle renvoyée par toi
            else:
                self.vy = random.uniform(-8, 8)           # le canon renvoie dans un angle au hasard
        ix = raq.rect.right if direction > 0 else raq.rect.left
        iy = self.by + B / 2
        h = self.chaleur()
        self.son.jouer("frappe" + str(min(2, int(h * 3))))
        self.exploser(ix, iy, raq.couleur, 22)
        self.anneaux.append([ix, iy, 6, 1.0, raq.couleur, False])
        # effets hors du terrain
        self.espace.jaillir(0 if direction > 0 else LARGEUR, iy, -direction, 0, raq.couleur, 16 + int(h * 20), 0.8 + h * 0.6)
        self.espace.couleur = (170, 250, 255) if direction > 0 else (255, 180, 240)
        self.espace.vitesse = 1 + h * 4
        self.cadre_couleur = raq.couleur
        self.cadre_boost = 0.6
        self.echanges += 1
        self.record = max(self.record, self.echanges)
        if self.echanges % 5 == 0:
            self.popups.append([f"SÉRIE x{self.echanges}", LARGEUR / 2, 110, OR, 1.0, self.f_hud])
            self.exploser(LARGEUR / 2, 110, OR, 30, 1.3)
        if not par_ia:
            self.nouvelle_erreur()

    def marquer(self, cote, y_but=None, remise=True):
        """cote : 0 = le joueur gauche marque, 1 = le joueur droit marque ; remise=False pour une balle en plus."""
        self.scores[cote] += 1
        self.saut[cote] = 1.0
        x_but = 0 if cote == 1 else LARGEUR
        couleur = ROSE if cote == 1 else self.cj1
        self.son.jouer("but")
        by = self.by + B / 2 if y_but is None else y_but
        self.exploser(x_but, by, couleur, 70, 1.6)
        self.anneaux.append([x_but, by, 10, 1.0, couleur, True])
        self.espace.jaillir(x_but, by, -1 if cote == 1 else 1, 0, couleur, 90, 1.6)
        self.espace.jaillir(LARGEUR / 2, 0, 0, -1, couleur, 30)
        self.espace.jaillir(LARGEUR / 2, HAUTEUR, 0, 1, couleur, 30)
        self.espace.onde(x_but, by, couleur)
        self.espace.vitesse = 7
        self.popups.append(["BUT !", LARGEUR / 2, HAUTEUR / 2 - 95, couleur, 1.0, self.f_titre])
        self.secousse, self.flash, self.flash_couleur = 16, 1.0, couleur
        self.cadre_couleur, self.cadre_boost = couleur, 1.0
        if cote == 0:
            self.effet_but(x_but, by)
        if remise:
            self.nouvelle_balle(-1 if cote == 1 else 1)
            self.extras = []
            self.g.fonte = self.d.fonte = 1.0
        self.info["pire_ecart"] = max(self.info["pire_ecart"], self.scores[1] - self.scores[0])
        duo = self.mode.get("duo")
        if self.variante_jeu == "survie":
            if cote == 1:
                self.vies -= 1
                txt = f"{self.vies} VIE{'S' if self.vies > 1 else ''} RESTANTE{'S' if self.vies > 1 else ''}" if self.vies > 0 else "PLUS DE VIE !"
                self.popups.append([txt, LARGEUR / 2, HAUTEUR / 2 + 120, ROSE, 1.0, self.f_mode])
            if self.vies <= 0:
                self.gagnant = ("FIN DE LA SURVIE", OR)
        elif self.variante_jeu in ("classique", "tournoi", "fondante", "gravite"):
            but = 7 if self.variante_jeu == "tournoi" else SCORE_GAGNANT
            if self.scores[0] >= but:
                self.gagnant = ("JOUEUR 1 GAGNE" if duo else "TU AS GAGNÉ !", self.cj1)
            elif self.scores[1] >= but:
                self.gagnant = ("JOUEUR 2 GAGNE" if duo else "L'IA GAGNE", ROSE)
            if self.gagnant and self.variante_jeu == "tournoi":
                if self.scores[0] >= but:
                    self.gagnant = ("CHAMPION DU TOURNOI !", OR) if self.tournoi_etape == 3 else ("MANCHE GAGNÉE !", self.cj1)
                else:
                    self.gagnant = ("TOURNOI TERMINÉ", ROSE)
        if cote == 0 and self.info["rebond_meteore"]:
            self.info["but_meteore"] = True
        if self.gagnant:
            self.fin_partie()

    def tournoi_continue(self):
        return self.variante_jeu == "tournoi" and self.dernier_res and self.dernier_res["gagne"] and self.tournoi_etape < 3

    def relancer(self):
        if self.tournoi_continue():
            self.tournoi_etape += 1
            self.demarrer(ORDRE_TOURNOI[self.tournoi_etape])
        elif self.variante_jeu == "tournoi":
            self.tournoi_etape = 0
            self.demarrer(ORDRE_TOURNOI[0])
        else:
            self.demarrer(self.choix)

    def lancer_tournoi(self):
        self.tournoi_etape = 0
        self.dernier_res = None
        self.demarrer(ORDRE_TOURNOI[0])

    def fin_chrono(self):
        duo = self.mode.get("duo")
        if self.scores[0] > self.scores[1]:
            self.gagnant = ("JOUEUR 1 GAGNE" if duo else "TU AS GAGNÉ !", self.cj1)
        elif self.scores[1] > self.scores[0]:
            self.gagnant = ("JOUEUR 2 GAGNE" if duo else "L'IA GAGNE", ROSE)
        else:
            self.gagnant = ("ÉGALITÉ", OR)
        self.fin_partie()

    def fin_partie(self):
        secs = self.pas_jeu // FPS
        survie = self.variante_jeu == "survie"
        res = {
            "type": self.variante_jeu, "mode": self.choix, "secs": secs, "record": self.record,
            "gagne": secs >= 60 if survie else (self.gagnant[0] == "TU AS GAGNÉ !" if self.variante_jeu == "quatre" else self.scores[0] > self.scores[1]),
            "egalite": self.variante_jeu not in ("survie", "quatre") and self.scores[0] == self.scores[1],
            "marques": self.scores[0], "encaisses": self.scores[1], "pire_ecart": self.info["pire_ecart"],
            "bonus": len(self.info["bonus"]), "opt_bonus": self.bonus_actifs, "bouclier": self.info["bouclier"],
            "but_meteore": self.info["but_meteore"],
            "champion": self.variante_jeu == "tournoi" and self.scores[0] > self.scores[1] and self.tournoi_etape == 3,
            "palier": (self.tournoi_etape + (1 if self.scores[0] > self.scores[1] else 0)) if self.variante_jeu == "tournoi" else 0,
        }
        self.dernier_res = res
        self.son.musique(False)
        self.son.jouer("victoire" if (res["gagne"] or res["egalite"]) else "defaite")
        self.enregistrer_resultat(res)

    # ----- météorites et trou noir -----
    def nouvel_asteroide(self):
        r = random.uniform(16, 28)
        vy = random.uniform(0.6, 1.3) * random.choice((-1, 1))
        forme = [(i / 10 * 2 * math.pi, random.uniform(0.78, 1.08)) for i in range(10)]
        crateres = [(random.uniform(0, 6.28), random.uniform(0.1, 0.5), random.uniform(0.12, 0.22)) for _ in range(3)]
        self.asteroides.append({"x": random.uniform(300, LARGEUR - 300), "y": -r - 5 if vy > 0 else HAUTEUR + r + 5, "r": r,
                                "vy": vy, "rot": random.uniform(0, 6.28), "vr": random.uniform(-0.02, 0.02),
                                "forme": forme, "crateres": crateres, "flash": 0.0})

    def maj_obstacles(self):
        for a in self.asteroides:
            a["y"] += a["vy"]
            a["rot"] += a["vr"]
            a["flash"] *= 0.9
        self.asteroides = [a for a in self.asteroides if -60 < a["y"] < HAUTEUR + 60]
        if len(self.asteroides) < 2:
            self.prochain_ast -= 1
            if self.prochain_ast <= 0:
                self.nouvel_asteroide()
                self.prochain_ast = random.randint(300, 620)
        if self.trou_noir:
            self.trou_noir["age"] += 1
            if self.trou_noir["age"] > self.trou_noir["vie"]:
                self.trou_noir = None
                self.prochain_trou = random.randint(1200, 1800)
        else:
            self.prochain_trou -= 1
            if self.prochain_trou <= 0:
                self.trou_noir = {"x": random.uniform(330, LARGEUR - 330), "y": random.uniform(150, HAUTEUR - 150), "age": 0, "vie": 540}

    def collision_asteroides(self):
        cx, cy = self.bx + B / 2, self.by + B / 2
        for a in self.asteroides:
            dx, dy = cx - a["x"], cy - a["y"]
            dist = math.hypot(dx, dy)
            if dist >= a["r"] + B / 2 or dist == 0:
                continue
            nx, ny = dx / dist, dy / dist
            dot = self.vx * nx + self.vy * ny
            if dot < 0:
                self.vx -= 2 * dot * nx
                self.vy -= 2 * dot * ny
                if abs(self.vx) < 3.5:          # la balle ne reste jamais coincée à la verticale
                    self.vx = 3.5 if self.vx >= 0 else -3.5
                self.vy = max(-12, min(12, self.vy))
                a["flash"] = 1.0
                self.info["rebond_meteore"] = True
                self.exploser(a["x"] + nx * a["r"], a["y"] + ny * a["r"], (185, 178, 201), 16)
                self.son.jouer("mur")
                self.nouvelle_erreur()          # l'IA doit recalculer
                self.reaction = 0
            self.bx = a["x"] + nx * (a["r"] + B / 2 + 0.5) - B / 2
            self.by = a["y"] + ny * (a["r"] + B / 2 + 0.5) - B / 2

    def gravite_trou_noir(self):
        t = self.trou_noir
        if not t or t["age"] < 30 or t["age"] > t["vie"] - 30:
            return
        dx, dy = t["x"] - (self.bx + B / 2), t["y"] - (self.by + B / 2)
        d2 = max(dx * dx + dy * dy, 900)
        f, d = 1800 / d2, math.sqrt(d2)
        self.vy = max(-12, min(12, self.vy + f * dy / d))
        nvx = self.vx + f * 0.3 * dx / d
        self.vx = math.copysign(max(3.5, abs(nvx)), self.vx)

    def dessiner_obstacles(self, s):
        temps = self.galaxie.temps
        t = self.trou_noir
        if t:
            k = max(0.0, min(1.0, t["age"] / 30, (t["vie"] - t["age"]) / 30))
            if k > 0.05:
                s.blit(lueur(int(110 * k), (60, 20, 90), 0.9), (t["x"] - int(110 * k), t["y"] - int(110 * k)), special_flags=pygame.BLEND_RGB_ADD)
                for i, c in enumerate(((255, 170, 80), (255, 90, 170), (170, 120, 255))):
                    rx, ry = (34 + i * 9) * k, (34 + i * 9) * k * 0.45
                    for seg in range(8):           # anneau d'accrétion qui tourne
                        a0 = seg * math.pi / 4 + temps * (0.03 + i * 0.012)
                        rect = pygame.Rect(t["x"] - rx, t["y"] - ry, 2 * rx, 2 * ry)
                        pygame.draw.arc(s, mul(c, k * (0.9 - i * 0.2)), rect, a0, a0 + 0.55, max(1, 3 - i))
                s.blit(lueur(int(30 * k) + 1, (255, 154, 80), 0.6), (t["x"] - int(30 * k) - 1, t["y"] - int(30 * k) - 1), special_flags=pygame.BLEND_RGB_ADD)
                pygame.draw.circle(s, (0, 0, 0), (int(t["x"]), int(t["y"])), int(20 * k))
        for a in self.asteroides:
            pts = []
            for ang, kk in a["forme"]:
                ang2 = ang + a["rot"]
                pts.append((a["x"] + math.cos(ang2) * a["r"] * kk, a["y"] + math.sin(ang2) * a["r"] * kk))
            base = (233, 228, 245) if a["flash"] > 0.1 else (110, 104, 128)
            pygame.draw.polygon(s, base, pts)
            ombre = [(a["x"] + (x - a["x"]) * 0.8 + a["r"] * 0.12, a["y"] + (y - a["y"]) * 0.8 + a["r"] * 0.12) for x, y in pts]
            pygame.draw.polygon(s, (52, 46, 66), ombre)
            for ang, dd, tt in a["crateres"]:
                ang2 = ang + a["rot"]
                pygame.draw.circle(s, (34, 30, 46), (int(a["x"] + math.cos(ang2) * a["r"] * dd), int(a["y"] + math.sin(ang2) * a["r"] * dd)), max(2, int(a["r"] * tt)))
            pygame.draw.polygon(s, mul((200, 190, 230), 0.5 + a["flash"] * 0.5), pts, 1)

    # ----- bonus -----
    def apparaitre_bonus(self):
        self.orbe = {"type": random.choice(list(BONUS)), "x": random.uniform(260, LARGEUR - 260),
                     "y": random.uniform(90, HAUTEUR - 90), "r": 22, "age": 0}

    def prendre_bonus(self):
        cote = 0 if self.vx > 0 else 1        # le joueur qui a frappé en dernier
        autre = 1 - cote
        o, b = self.orbe, BONUS[self.orbe["type"]]
        if o["type"] == "grande":
            self.effets[cote]["grande"] = 480
        elif o["type"] == "mini":
            self.effets[autre]["mini"] = 480
        elif o["type"] == "lente":
            self.lenteur = 360
        elif o["type"] == "bouclier":
            self.effets[cote]["bouclier"] = True
        elif o["type"] == "multi":
            v = max(self.mode["v_init"], abs(self.vx))
            for a in (-0.5, 0.5):
                self.extras.append({"x": self.bx, "y": self.by, "vx": math.copysign(v * math.cos(a), self.vx or 1),
                                    "vy": v * math.sin(a) * 1.4, "vie": 600})
        elif o["type"] == "fantome":
            self.fantome = 300
        elif o["type"] == "inverse":
            self.effets[autre]["inverse"] = 300
        elif o["type"] == "aimant":
            self.effets[cote]["aimant"] = True
        elif o["type"] == "mur":
            self.effets[cote]["mur"] = 480
            self.effets[cote]["mur_y"] = random.uniform(80, HAUTEUR - 230)
        if cote == 0:
            self.info["bonus"].add(o["type"])
        duo = self.mode.get("duo")
        pour = ("J1" if cote == 0 else "J2") if duo else ((self.pseudo or "TOI") if cote == 0 else "IA")
        self.popups.append([b["nom"], LARGEUR / 2, HAUTEUR / 2 + 120, b["c"], 1.0, self.f_mode])
        self.popups.append(["pour " + pour, LARGEUR / 2, HAUTEUR / 2 + 150, self.cj1 if cote == 0 else ROSE, 1.0, self.f_petit])
        self.exploser(o["x"], o["y"], b["c"], 40, 1.4)
        self.anneaux.append([o["x"], o["y"], o["r"], 1.0, b["c"], True])
        self.espace.jaillir(o["x"], 0, 0, -1, b["c"], 18, 0.9)
        self.espace.jaillir(o["x"], HAUTEUR, 0, 1, b["c"], 18, 0.9)
        self.son.jouer("bonus")
        self.orbe = None
        self.prochain_bonus = random.randint(420, 720)

    def aimanter(self, cote):
        if not self.effets[cote]["aimant"]:
            return False
        self.effets[cote]["aimant"] = False
        r = self.g if cote == 0 else self.d
        self.colle = {"cote": cote, "dy": max(6, min(r.h - 6, self.by + B / 2 - r.y)), "t": 45, "v": abs(self.vx)}
        self.exploser(self.bx + B / 2, self.by + B / 2, BONUS["aimant"]["c"], 14)
        self.popups.append(["AIMANT !", LARGEUR / 2, HAUTEUR / 2 + 120, BONUS["aimant"]["c"], 1.0, self.f_mode])
        return True

    def mur_rect(self, cote):
        return pygame.Rect(180 if cote == 0 else LARGEUR - 188, int(self.effets[cote]["mur_y"]), 8, 150)

    def mur_energie(self, b):
        """b : dict {'x','y','vx'} (balle en plus) ou None pour la balle principale."""
        for cote in (0, 1):
            if self.effets[cote]["mur"] <= 0:
                continue
            m = self.mur_rect(cote)
            x, y, vx = (self.bx, self.by, self.vx) if b is None else (b["x"], b["y"], b["vx"])
            if (cote == 0 and vx >= 0) or (cote == 1 and vx <= 0):
                continue
            if x < m.right and x + B > m.x and y < m.bottom and y + B > m.y:
                nx = m.right if cote == 0 else m.x - B
                if b is None:
                    self.vx, self.bx = -self.vx, nx
                    if self.vx > 0:
                        self.nouvelle_erreur()
                else:
                    b["vx"], b["x"] = -b["vx"], nx
                self.exploser(m.centerx, y + B / 2, BONUS["mur"]["c"], 12)
                self.son.jouer("mur")

    def maj_extras(self):
        for e in self.extras:
            e["vie"] -= 1
            pas = max(1, math.ceil(max(abs(e["vx"]), abs(e["vy"])) / 8))
            for _ in range(pas):
                e["x"] += e["vx"] / pas
                e["y"] += e["vy"] / pas
                if e["y"] <= 0:
                    e["y"], e["vy"] = 0, abs(e["vy"])
                if e["y"] + B >= HAUTEUR:
                    e["y"], e["vy"] = HAUTEUR - B, -abs(e["vy"])
                rb = pygame.Rect(round(e["x"]), round(e["y"]), B, B)
                for r, sens in ((self.g, 1), (self.d, -1)):
                    if ((sens > 0 and e["vx"] < 0) or (sens < 0 and e["vx"] > 0)) and rb.colliderect(r.rect):
                        dec = max(-1, min(1, ((e["y"] + B / 2) - r.rect.centery) / (r.h / 2)))
                        e["vx"] = sens * min(abs(e["vx"]) * 1.04, self.v_max_jeu())
                        e["vy"] = dec * 7.5
                        e["x"] = r.rect.right if sens > 0 else r.rect.left - B
                        r.glow = 1.0
                        self.exploser(e["x"] + B / 2, e["y"] + B / 2, BONUS["multi"]["c"], 10)
                        self.son.jouer("frappe0")
                self.mur_energie(e)
            if e["x"] + B < 0 or e["x"] > LARGEUR:
                e["vie"] = -1
                if not self.gagnant:
                    self.marquer(0 if e["x"] > LARGEUR else 1, e["y"] + B / 2, remise=False)
        self.extras = [e for e in self.extras if e["vie"] > 0]

    def bouclier_touche(self, cote):
        self.effets[cote]["bouclier"] = False
        if cote == 0:
            self.info["bouclier"] = True
        x = 4 if cote == 0 else LARGEUR - 4
        c = BONUS["bouclier"]["c"]
        self.exploser(x, self.by + B / 2, c, 40, 1.4)
        self.anneaux.append([x, self.by + B / 2, 8, 1.0, c, True])
        self.espace.jaillir(0 if cote == 0 else LARGEUR, self.by + B / 2, -1 if cote == 0 else 1, 0, c, 30, 1.2)
        self.popups.append(["BOUCLIER !", LARGEUR / 2, HAUTEUR / 2 + 120, c, 1.0, self.f_mode])
        self.son.jouer("bouclier")

    def mettre_a_jour(self):
        for p in self.particules:
            p[0] += p[2]; p[1] += p[3]; p[2] *= 0.96; p[3] *= 0.96; p[4] -= p[5]
        self.particules = [p for p in self.particules if p[4] > 0]
        for a in self.anneaux:
            a[2] += 9 if a[5] else 4
            a[3] -= 0.025 if a[5] else 0.05
        self.anneaux = [a for a in self.anneaux if a[3] > 0]
        for p in self.popups:
            p[4] -= 0.018; p[2] -= 0.4
        self.popups = [p for p in self.popups if p[4] > 0]
        self.secousse *= 0.88
        self.flash = max(0, self.flash - 0.035)
        self.cadre_boost = max(0, self.cadre_boost - 0.02)
        self.saut = [max(0, v - 0.1) for v in self.saut]
        self.maj_effets_but()
        if not self.en_jeu or self.pause or self.gagnant:
            return
        self.pas_jeu += 1
        if self.variante_jeu == "chrono" and self.pas_jeu >= DUREE_CHRONO:
            self.fin_chrono()
            return

        if self.variante_jeu == "quatre":
            self.maj_quatre()
            return
        for raq, ef in ((self.g, self.effets[0]), (self.d, self.effets[1])):
            ef["grande"] = max(0, ef["grande"] - 1)
            ef["mini"] = max(0, ef["mini"] - 1)
            ef["inverse"] = max(0, ef["inverse"] - 1)
            ef["mur"] = max(0, ef["mur"] - 1)
            raq.changer_hauteur(RAQ_H * (1.6 if ef["grande"] else 1) * (0.6 if ef["mini"] else 1) * raq.fonte)

        t = pygame.key.get_pressed()
        if self.veut_monter(0, t):
            self.g.deplacer(-RAQ_V)
        if self.veut_descendre(0, t):
            self.g.deplacer(RAQ_V)
        if self.variante_jeu == "entrainement":
            self.d.y = 0
            self.d.deplacer(self.by + B / 2 - self.d.h / 2)     # le canon suit toujours la balle
        elif self.mode.get("duo"):
            if self.veut_monter(1, t):
                self.d.deplacer(-RAQ_V)
            if self.veut_descendre(1, t):
                self.d.deplacer(RAQ_V)
        else:
            self.ia()

        if self.obstacles_actifs:
            self.maj_obstacles()
        if self.bonus_actifs:
            if self.orbe:
                self.orbe["age"] += 1
                if self.orbe["age"] > 720:
                    self.orbe = None
                    self.prochain_bonus = random.randint(300, 600)
            else:
                self.prochain_bonus -= 1
                if self.prochain_bonus <= 0:
                    self.apparaitre_bonus()

        if self.attente > 0:
            if self.attente % 20 == 0:
                self.son.jouer("bip")
            self.attente -= 1
            if self.attente == 0:
                self.son.jouer("go")
            return
        self.lenteur = max(0, self.lenteur - 1)
        self.fantome = max(0, self.fantome - 1)
        self.maj_extras()
        if self.gagnant:
            return
        if self.colle:
            # la balle reste collée à la raquette puis repart toute seule
            c = self.colle
            r = self.g if c["cote"] == 0 else self.d
            self.by = max(0, min(HAUTEUR - B, r.y + c["dy"] - B / 2))
            self.bx = r.rect.right + 1 if c["cote"] == 0 else r.rect.left - B - 1
            c["t"] -= 1
            if c["t"] <= 0:
                dec = max(-1, min(1, (c["dy"] - r.h / 2) / (r.h / 2)))
                self.vx = (1 if c["cote"] == 0 else -1) * max(self.mode["v_init"] + 1, c["v"])
                self.vy = dec * 8
                self.colle = None
                self.son.jouer("frappe1")
                if self.vx > 0:
                    self.nouvelle_erreur()
            return
        vitesse = 0.55 if self.lenteur else 1.0
        if self.variante_jeu == "survie":
            self.vx = math.copysign(min(30, abs(self.vx) * 1.0008), self.vx)
        self.gravite_trou_noir()
        if self.variante_jeu == "gravite":
            self.vy = min(14, self.vy + 0.2)          # la balle tombe

        pas = max(1, math.ceil(max(abs(self.vx), abs(self.vy)) / 8))
        for _ in range(pas):
            self.bx += self.vx * vitesse / pas
            self.by += self.vy * vitesse / pas
            if self.by <= 0:
                self.son.jouer("mur")
                self.by, self.vy = 0, abs(self.vy)
                self.exploser(self.bx + B / 2, 0, OR, 8)
                self.espace.jaillir(self.bx + B / 2, 0, 0, -1, OR, 10, 0.7)
            elif self.by + B >= HAUTEUR:
                self.son.jouer("mur")
                self.by, self.vy = HAUTEUR - B, -abs(self.vy)
                self.exploser(self.bx + B / 2, HAUTEUR, OR, 8)
                self.espace.jaillir(self.bx + B / 2, HAUTEUR, 0, 1, OR, 10, 0.7)
            balle = pygame.Rect(round(self.bx), round(self.by), B, B)
            if self.vx < 0 and balle.colliderect(self.g.rect):
                self.rebond(self.g, 1, False)
                self.bx = self.g.rect.right
                if self.aimanter(0):
                    break
            elif self.vx > 0 and balle.colliderect(self.d.rect):
                self.rebond(self.d, -1, not self.mode.get("duo"))
                self.bx = self.d.rect.left - B
                if self.aimanter(1):
                    break
            self.mur_energie(None)
            if self.vx < 0 and self.bx <= 4 and self.effets[0]["bouclier"]:
                self.bx, self.vx = 4, abs(self.vx)
                self.bouclier_touche(0)
            if self.vx > 0 and self.bx + B >= LARGEUR - 4 and self.effets[1]["bouclier"]:
                self.bx, self.vx = LARGEUR - 4 - B, -abs(self.vx)
                self.bouclier_touche(1)
            if self.orbe and math.hypot(self.bx + B / 2 - self.orbe["x"], self.by + B / 2 - self.orbe["y"]) < self.orbe["r"] + B / 2:
                self.prendre_bonus()
            if self.asteroides:
                self.collision_asteroides()
        self.traine.append((self.bx + B / 2, self.by + B / 2))
        self.traine = self.traine[-22:]
        if self.trainee == "etincelles" and random.random() < 0.7:
            self.particules.append([self.bx + B / 2, self.by + B / 2, -self.vx * 0.15 + random.uniform(-1.5, 1.5),
                                    random.uniform(-1.5, 1.5), 1.0, 0.04, random.choice(((255, 243, 160), OR, BLANC)), random.uniform(1, 2.2)])

        # flammes quand la balle va très vite
        h = self.chaleur()
        if h > 0.45 and random.random() < h:
            self.particules.append([self.bx + B / 2 + random.uniform(-3, 3), self.by + B / 2 + random.uniform(-3, 3),
                                    -self.vx * 0.08 + random.uniform(-0.6, 0.6), random.uniform(-0.8, 0.8),
                                    1.0, 0.05, self.couleur_balle(h), random.uniform(2, 4)])

        if self.variante_jeu == "entrainement":
            if self.bx + B < 0:
                self.scores[1] += 1
                self.saut[1] = 1.0
                self.son.jouer("mur")
                self.popups.append(["RATÉ", LARGEUR / 2, HAUTEUR / 2 - 60, ROSE, 1.0, self.f_score])
                self.exploser(0, self.by + B / 2, ROSE, 30)
                self.nouvelle_balle(-1)
                self.attente = 30
            return
        if self.bx + B < 0:
            self.marquer(1)
        elif self.bx > LARGEUR:
            self.marquer(0)

    # ----- mode 4 joueurs -----
    # Toi à gauche, une IA à droite, en haut et en bas. Les coins sont des blocs qui font rebondir.
    # Chaque côté a 5 vies ; un côté éliminé devient un mur. Le dernier en vie gagne.
    def init_quatre(self):
        self.q4 = {"cotes": {
            "g": {"vies": 5, "pos": HAUTEUR / 2 - RAQ_H / 2, "c": None, "err": 0, "nom": "TOI"},
            "d": {"vies": 5, "pos": HAUTEUR / 2 - RAQ_H / 2, "c": ROSE, "err": 0, "nom": "IA DROITE"},
            "h": {"vies": 5, "pos": LARGEUR / 2 - RAQ_LARGE / 2, "c": OR, "err": 0, "nom": "IA DU HAUT"},
            "b": {"vies": 5, "pos": LARGEUR / 2 - RAQ_LARGE / 2, "c": (93, 255, 155), "err": 0, "nom": "IA DU BAS"},
        }, "b": None, "att": 60}
        self.q4_service()

    def q4_service(self):
        a = math.radians(random.randrange(4) * 90 + 45 + random.uniform(-18, 18))
        v = self.mode["v_init"]
        self.q4["b"] = {"x": LARGEUR / 2 - B / 2, "y": HAUTEUR / 2 - B / 2, "vx": math.cos(a) * v, "vy": math.sin(a) * v}
        self.q4["att"] = 60
        self.traine = []
        for k in "dhb":
            self.q4["cotes"][k]["err"] = random.uniform(-self.mode["erreur"], self.mode["erreur"]) * 0.6

    def q4_vivant(self, k):
        return self.q4["cotes"][k]["vies"] > 0

    def q4_rect(self, k):
        c = self.q4["cotes"][k]
        if k == "g":
            return pygame.Rect(34, int(c["pos"]), RAQ_L, RAQ_H)
        if k == "d":
            return pygame.Rect(LARGEUR - 34 - RAQ_L, int(c["pos"]), RAQ_L, RAQ_H)
        if k == "h":
            return pygame.Rect(int(c["pos"]), 24, RAQ_LARGE, RAQ_L)
        return pygame.Rect(int(c["pos"]), HAUTEUR - 24 - RAQ_L, RAQ_LARGE, RAQ_L)

    def q4_bouge_ia(self, k):
        c, b = self.q4["cotes"][k], self.q4["b"]
        vert = k == "d"
        vient = b["vx"] > 0 if k == "d" else (b["vy"] < 0 if k == "h" else b["vy"] > 0)
        centre = (HAUTEUR - RAQ_H) / 2 if vert else (LARGEUR - RAQ_LARGE) / 2
        if vient:
            cible = (b["y"] + B / 2 - RAQ_H / 2 if vert else b["x"] + B / 2 - RAQ_LARGE / 2) + c["err"]
        else:
            cible = centre
        ecart = cible - c["pos"]
        c["pos"] += math.copysign(min(abs(ecart), self.mode["ia_v"] * 0.9), ecart)
        if vert:
            c["pos"] = max(COIN, min(HAUTEUR - COIN - RAQ_H, c["pos"]))
        else:
            c["pos"] = max(COIN, min(LARGEUR - COIN - RAQ_LARGE, c["pos"]))

    def q4_perdu(self, k):
        c = self.q4["cotes"][k]
        c["vies"] -= 1
        couleur = self.cj1 if k == "g" else c["c"]
        b = self.q4["b"]
        self.exploser(b["x"] + B / 2, b["y"] + B / 2, couleur, 60, 1.5)
        self.son.jouer("but")
        self.secousse, self.flash, self.flash_couleur = 12, 1.0, couleur
        if c["vies"] <= 0:
            txt = "TU ES ÉLIMINÉ !" if k == "g" else c["nom"] + " ÉLIMINÉE"
        else:
            txt = "TU PERDS UNE VIE" if k == "g" else c["nom"] + " PERD UNE VIE"
        self.popups.append([txt, LARGEUR / 2, HAUTEUR / 2 - 40, couleur, 1.0, self.f_mode])
        if k == "g":
            self.saut[0] = 1.0
        self.scores = [self.q4["cotes"]["g"]["vies"], sum(1 for k2 in "dhb" if self.q4_vivant(k2))]
        if self.q4["cotes"]["g"]["vies"] <= 0:
            self.gagnant = ("ÉLIMINÉ !", ROSE)
            self.fin_partie()
            return
        if self.scores[1] == 0:
            self.gagnant = ("TU AS GAGNÉ !", self.cj1)
            self.fin_partie()
            return
        self.q4_service()

    def maj_quatre(self):
        q = self.q4
        cg = q["cotes"]["g"]
        t = pygame.key.get_pressed()
        if self.veut_monter(0, t):
            cg["pos"] -= RAQ_V
        if self.veut_descendre(0, t):
            cg["pos"] += RAQ_V
        cg["pos"] = max(COIN, min(HAUTEUR - COIN - RAQ_H, cg["pos"]))
        for k in "dhb":
            if self.q4_vivant(k):
                self.q4_bouge_ia(k)
        self.scores = [cg["vies"], sum(1 for k in "dhb" if self.q4_vivant(k))]
        if q["att"] > 0:
            if q["att"] % 20 == 0:
                self.son.jouer("bip")
            q["att"] -= 1
            if q["att"] == 0:
                self.son.jouer("go")
            return
        b = q["b"]
        pas = max(1, math.ceil(max(abs(b["vx"]), abs(b["vy"])) / 6))
        for _ in range(pas):
            b["x"] += b["vx"] / pas
            b["y"] += b["vy"] / pas
            for cx, cy in ((0, 0), (LARGEUR - COIN, 0), (0, HAUTEUR - COIN), (LARGEUR - COIN, HAUTEUR - COIN)):
                if b["x"] < cx + COIN and b["x"] + B > cx and b["y"] < cy + COIN and b["y"] + B > cy:
                    px = min(b["x"] + B - cx, cx + COIN - b["x"])
                    py = min(b["y"] + B - cy, cy + COIN - b["y"])
                    if px < py:
                        b["vx"] = -b["vx"]
                        b["x"] += px if b["vx"] > 0 else -px
                    else:
                        b["vy"] = -b["vy"]
                        b["y"] += py if b["vy"] > 0 else -py
                    self.son.jouer("mur")
            for k in "gdhb":
                vers = b["vx"] < 0 if k == "g" else b["vx"] > 0 if k == "d" else b["vy"] < 0 if k == "h" else b["vy"] > 0
                if not vers:
                    continue
                if not self.q4_vivant(k):
                    if k == "g" and b["x"] <= 0:
                        b["x"], b["vx"] = 0, -b["vx"]
                    if k == "d" and b["x"] + B >= LARGEUR:
                        b["x"], b["vx"] = LARGEUR - B, -b["vx"]
                    if k == "h" and b["y"] <= 0:
                        b["y"], b["vy"] = 0, -b["vy"]
                    if k == "b" and b["y"] + B >= HAUTEUR:
                        b["y"], b["vy"] = HAUTEUR - B, -b["vy"]
                    continue
                r = self.q4_rect(k)
                if r.colliderect(pygame.Rect(round(b["x"]), round(b["y"]), B, B)):
                    v = min(math.hypot(b["vx"], b["vy"]) * 1.04, 13)
                    if k in "gd":
                        dec = max(-1, min(1, (b["y"] + B / 2 - r.centery) / (r.h / 2)))
                        sens = 1 if k == "g" else -1
                        b["vx"], b["vy"] = sens * v * math.cos(dec * 0.9), v * math.sin(dec * 0.9)
                        b["x"] = r.right if k == "g" else r.x - B
                    else:
                        dec = max(-1, min(1, (b["x"] + B / 2 - r.centerx) / (r.w / 2)))
                        sens = 1 if k == "h" else -1
                        b["vy"], b["vx"] = sens * v * math.cos(dec * 0.9), v * math.sin(dec * 0.9)
                        b["y"] = r.bottom if k == "h" else r.y - B
                    if abs(b["vx"]) < 1.5:
                        b["vx"] = math.copysign(1.5, b["vx"] or 1)
                    if abs(b["vy"]) < 1.5:
                        b["vy"] = math.copysign(1.5, b["vy"] or 1)
                    self.son.jouer("frappe1")
                    self.exploser(b["x"] + B / 2, b["y"] + B / 2, self.cj1 if k == "g" else q["cotes"][k]["c"], 14)
                    for k2 in "dhb":
                        q["cotes"][k2]["err"] = random.uniform(-self.mode["erreur"], self.mode["erreur"]) * 0.6 + random.uniform(-30, 30)
                    if k == "g":
                        self.echanges += 1
                        self.record = max(self.record, self.echanges)
            if b["x"] + B < 0:
                return self.q4_perdu("g")
            if b["x"] > LARGEUR:
                return self.q4_perdu("d")
            if b["y"] + B < 0:
                return self.q4_perdu("h")
            if b["y"] > HAUTEUR:
                return self.q4_perdu("b")
        self.traine.append((b["x"] + B / 2, b["y"] + B / 2))
        self.traine = self.traine[-18:]

    def dessiner_quatre(self, s):
        q = self.q4
        for cx, cy in ((0, 0), (LARGEUR - COIN, 0), (0, HAUTEUR - COIN), (LARGEUR - COIN, HAUTEUR - COIN)):
            pygame.draw.rect(s, (14, 10, 36), (cx, cy, COIN, COIN))
            pygame.draw.rect(s, (120, 105, 200), (cx + 1, cy + 1, COIN - 2, COIN - 2), 2)
        for k in "gdhb":
            c = q["cotes"][k]
            couleur = self.cj1 if k == "g" else c["c"]
            if not self.q4_vivant(k):
                gris = (160, 160, 190)
                if k == "g":
                    pygame.draw.line(s, gris, (3, COIN), (3, HAUTEUR - COIN), 5)
                if k == "d":
                    pygame.draw.line(s, gris, (LARGEUR - 3, COIN), (LARGEUR - 3, HAUTEUR - COIN), 5)
                if k == "h":
                    pygame.draw.line(s, gris, (COIN, 3), (LARGEUR - COIN, 3), 5)
                if k == "b":
                    pygame.draw.line(s, gris, (COIN, HAUTEUR - 3), (LARGEUR - COIN, HAUTEUR - 3), 5)
                continue
            r = self.q4_rect(k)
            s.blit(lueur(max(r.w, r.h) // 2 + 20, couleur, 0.35), (r.centerx - max(r.w, r.h) // 2 - 20, r.centery - max(r.w, r.h) // 2 - 20), special_flags=pygame.BLEND_RGB_ADD)
            pygame.draw.rect(s, couleur, r, border_radius=7)
            for i in range(c["vies"]):
                if k == "g":
                    x, y = 14, HAUTEUR / 2 - 40 + i * 20
                elif k == "d":
                    x, y = LARGEUR - 14, HAUTEUR / 2 - 40 + i * 20
                elif k == "h":
                    x, y = LARGEUR / 2 - 40 + i * 20, 10
                else:
                    x, y = LARGEUR / 2 - 40 + i * 20, HAUTEUR - 10
                pygame.draw.circle(s, couleur, (int(x), int(y)), 4)
        self.texte(s, "4 JOUEURS  ·  LE DERNIER EN VIE GAGNE", self.f_mini, GRIS, (LARGEUR // 2, HAUTEUR // 2 + 120), halo=False)
        b = q["b"]
        cb = self.couleur_balle(0)
        n = len(self.traine)
        for i, (x, y) in enumerate(self.traine):
            k = i / max(n, 1)
            pygame.draw.circle(s, mul(cb, k * 0.4), (int(x), int(y)), max(1, int(B / 2 * k)))
        cx, cy = int(b["x"] + B / 2), int(b["y"] + B / 2)
        s.blit(lueur(34, cb, 0.6), (cx - 34, cy - 34), special_flags=pygame.BLEND_RGB_ADD)
        pygame.draw.circle(s, (255, 246, 221), (cx, cy), B // 2)
        if q["att"] > 0 and not self.gagnant:
            self.texte(s, math.ceil(q["att"] / 20), self.f_score, BLANC, (LARGEUR // 2, HAUTEUR // 2))

    def dessiner_canon(self, s):
        y, x = int(self.d.y + self.d.h / 2), LARGEUR - 30
        s.blit(lueur(40, ROSE, 0.4), (x + 8 - 40, y - 40), special_flags=pygame.BLEND_RGB_ADD)
        pygame.draw.circle(s, (42, 35, 64), (x + 8, y), 22)
        pygame.draw.circle(s, ROSE, (x + 8, y), 22, 2)
        pygame.draw.rect(s, (42, 35, 64), (x - 26, y - 8, 30, 16))
        pygame.draw.rect(s, ROSE, (x - 26, y - 8, 30, 16), 2)

    # ----- dessin -----
    def texte(self, surf, txt, police, couleur, centre, halo=True, echelle=1.0, k=1.0):
        txt = str(txt)
        rendu = police.render(txt, True, mul(couleur, k))
        if echelle != 1.0:
            rendu = pygame.transform.smoothscale(rendu, (max(1, int(rendu.get_width() * echelle)), max(1, int(rendu.get_height() * echelle))))
        if halo:
            cle = (txt, police, couleur)
            if cle not in self.halo_texte:
                net = police.render(txt, True, couleur, (0, 0, 0)).convert(32)
                marge = 24
                noir = pygame.Surface((net.get_width() + 2 * marge, net.get_height() + 2 * marge), 0, 32)
                noir.fill((0, 0, 0))
                noir.blit(net, (marge, marge))
                taille = noir.get_size()
                flou = noir
                for _ in range(3):  # plusieurs passes de flou pour un halo rond et doux
                    flou = pygame.transform.smoothscale(flou, (max(1, taille[0] // 5), max(1, taille[1] // 5)))
                    flou = pygame.transform.smoothscale(flou, taille)
                flou.fill((200, 200, 200), special_flags=pygame.BLEND_RGB_MULT)
                self.halo_texte[cle] = flou
            hl = self.halo_texte[cle]
            if echelle != 1.0 or k != 1.0:
                hl = pygame.transform.smoothscale(hl, (max(1, int(hl.get_width() * echelle)), max(1, int(hl.get_height() * echelle))))
                if k != 1.0:
                    hl = hl.copy()
                    v = int(255 * k)
                    hl.fill((v, v, v), special_flags=pygame.BLEND_RGB_MULT)
            surf.blit(hl, hl.get_rect(center=centre), special_flags=pygame.BLEND_RGB_ADD)
        surf.blit(rendu, rendu.get_rect(center=centre))

    def voile(self, surf, alpha):
        v = pygame.Surface(surf.get_size(), pygame.SRCALPHA)
        v.fill((4, 3, 14, alpha))
        surf.blit(v, (0, 0))

    def cadre(self, couleur):
        """Lueur autour du terrain (mise en cache par couleur)."""
        if couleur not in self.cadres:
            m = 40
            s = pygame.Surface((LARGEUR + 2 * m, HAUTEUR + 2 * m), 0, 32)
            s.fill((0, 0, 0))
            for i in range(m, 0, -1):
                pygame.draw.rect(s, mul(couleur, 0.5 * (1 - i / m) ** 2.2), (m - i, m - i, LARGEUR + 2 * i, HAUTEUR + 2 * i),
                                 border_radius=14 + i)
            pygame.draw.rect(s, (0, 0, 0), (m, m, LARGEUR, HAUTEUR), border_radius=14)
            pygame.draw.rect(s, couleur, (m - 2, m - 2, LARGEUR + 4, HAUTEUR + 4), 2, border_radius=16)
            self.cadres[couleur] = s
        return self.cadres[couleur]

    # ----- menu : accueil, jouer, classement, profil -----
    def bouton_retour(self):
        return pygame.Rect(LARGEUR // 2 - 85, 540, 170, 42)

    def boutons_accueil(self):
        w, h, gap = 240, 120, 20
        x0 = LARGEUR / 2 - (3 * w + 2 * gap) / 2
        return [pygame.Rect(x0 + i * (w + gap), 300, w, h) for i in range(3)]

    def boutons_menu(self):
        rects = []
        w, h, gap = 190, 70, 14
        for i in range(len(MODES)):
            ligne, col = divmod(i, 3)
            n_ligne = 3 if ligne == 0 else len(MODES) - 3
            x0 = LARGEUR / 2 - (n_ligne * w + (n_ligne - 1) * gap) / 2
            rects.append(pygame.Rect(x0 + col * (w + gap), 250 + ligne * (h + gap), w, h))
        return rects

    def bouton_enregistrer(self):
        return pygame.Rect(LARGEUR // 2 + 95, 132, 190, 50)

    def boutons_variantes(self):
        w, gap = 196, 10
        x0 = LARGEUR / 2 - (4 * w + 3 * gap) / 2
        return [pygame.Rect(x0 + (i % 4) * (w + gap), 72 + (i // 4) * 58, w, 52) for i in range(len(VARIANTES))]

    def boutons_liens(self):
        return [pygame.Rect(LARGEUR // 2 - 180, 448, 170, 40), pygame.Rect(LARGEUR // 2 + 10, 448, 170, 40)]

    def bouton_perso(self):
        return pygame.Rect(LARGEUR // 2 - 310, 540, 200, 42)

    @staticmethod
    def nom_touche(nom):
        return {"up": "↑", "down": "↓", "left": "←", "right": "→", "space": "Espace"}.get(nom, nom.upper() if len(nom) == 1 else nom.capitalize())

    def lignes_style(self):
        return [("COULEUR DE TA RAQUETTE", "couleur", COULEURS), ("STYLE DE BALLE", "balle", BALLES),
                ("THÈME DU TERRAIN", "theme", THEMES), ("TRAÎNÉE DE LA BALLE", "trainee", TRAINEES),
                ("EFFET QUAND TU MARQUES", "but_fx", EFFETS_BUT), ("CADRE DE PROFIL", "cadre_profil", CADRES)]

    def pastilles_style(self, ligne, n):
        y = 92 + ligne * 74
        w = min(150, (LARGEUR - 60 - (n - 1) * 8) / n)
        x0 = LARGEUR / 2 - (n * w + (n - 1) * 8) / 2
        return [pygame.Rect(x0 + i * (w + 8), y, w, 34) for i in range(n)]

    def debloque(self, item, st):
        if "niveau" in item:
            return niveau(st["xp"])["i"] >= item["niveau"], NIVEAUX[item["niveau"]][0].capitalize()
        return st["points"] >= item["seuil"], f"{item['seuil']} pts"

    def boutons_options(self):
        return {a: pygame.Rect(LARGEUR // 2 + 40, 96 + i * 50, 200, 40) for i, a in enumerate(("j1haut", "j1bas", "j2haut", "j2bas"))}

    def bouton_lancer_tournoi(self):
        return pygame.Rect(LARGEUR // 2 - 200, 280, 400, 64)

    def bouton_obstacles(self):
        return pygame.Rect(LARGEUR // 2 + 8, 470, 270, 42)

    def onglets_classement(self):
        w, gap = 178, 8
        x0 = LARGEUR / 2 - (4 * w + 3 * gap) / 2
        return [pygame.Rect(x0 + i * (w + gap), 108, w, 32) for i in range(4)]

    def bouton_succes(self):
        return pygame.Rect(LARGEUR // 2 + 100, 540, 210, 42)

    def bouton_bonus(self):
        return pygame.Rect(LARGEUR // 2 - 278, 470, 270, 42)

    def pastilles_couleur(self):
        gap = 62
        x0 = LARGEUR / 2 - gap * (len(COULEURS) - 1) / 2
        return [pygame.Rect(x0 + i * gap - 20, 342, 40, 40) for i in range(len(COULEURS))]

    def pastilles_balle(self):
        w, gap = 178, 10
        x0 = LARGEUR / 2 - (len(BALLES) * w + (len(BALLES) - 1) * gap) / 2
        return [pygame.Rect(x0 + i * (w + gap), 438, w, 38) for i in range(len(BALLES))]

    def carte(self, s, r, couleur, actif):
        fond = pygame.Surface(r.size, pygame.SRCALPHA)
        fond.fill((10, 8, 30, 200))
        s.blit(fond, r)
        if actif:
            halo = pygame.Surface((r.w + 30, r.h + 30), 0, 32)
            halo.fill((0, 0, 0))
            for k in range(15, 0, -1):
                pygame.draw.rect(halo, mul(couleur, 0.25 * (1 - k / 15)),
                                 halo.get_rect().inflate(-2 * (15 - k), -2 * (15 - k)), border_radius=18)
            s.blit(halo, halo.get_rect(center=r.center), special_flags=pygame.BLEND_RGB_ADD)
        pygame.draw.rect(s, couleur if actif else (60, 64, 110), r, 2, border_radius=12)

    def souris_terrain(self):
        mx, my = pygame.mouse.get_pos()
        return (mx - FX, my - FY)

    def dessiner_retour(self, s):
        r = self.bouton_retour()
        self.carte(s, r, BLANC, r.collidepoint(self.souris_terrain()))
        self.texte(s, "← RETOUR", self.f_mode, BLANC, r.center, halo=False)

    def dessiner_menu(self, s):
        self.voile(s, 130)
        souris = self.souris_terrain()
        if self.vue == "accueil":
            self.texte(s, "PONG", self.f_titre, (169, 139, 255), (LARGEUR // 2, 160))
            if self.pseudo:
                st = self.mes_stats()
                qui = f"Connecté en tant que {self.pseudo}  ·  {st['points']} pt{'s' if st['points'] > 1 else ''}"
            else:
                qui = "Crée ton profil pour apparaître au classement"
            self.texte(s, qui, self.f_petit, GRIS, (LARGEUR // 2, 245), halo=False)
            noms = (("JOUER", "Choisis ta difficulté", CYAN), ("CLASSEMENT", "Les meilleurs joueurs", OR),
                    ("PROFIL", "Ton pseudo et tes stats", ROSE))
            for i, ((nom, desc, c), r) in enumerate(zip(noms, self.boutons_accueil())):
                if r.collidepoint(souris):
                    self.choix_accueil = i
                self.carte(s, r, c, i == self.choix_accueil)
                self.dessiner_icone(s, i, c, (r.centerx, r.y + 34))
                self.texte(s, nom, self.f_mode, BLANC, (r.centerx, r.y + 72), halo=False)
                self.texte(s, desc, self.f_petit, GRIS, (r.centerx, r.y + 98), halo=False)
            for nom, r in zip(("OPTIONS", "AIDE"), self.boutons_liens()):
                self.carte(s, r, VIOLET, r.collidepoint(souris))
                self.texte(s, nom, self.f_mode, BLANC, r.center, halo=False)
            self.texte(s, "Flèches et Entrée, ou clic  ·  O : options  ·  H : aide  ·  Échap pour quitter", self.f_petit, GRIS,
                       (LARGEUR // 2, HAUTEUR - 40), halo=False)

        elif self.vue == "modes":
            self.texte(s, "JOUER", self.f_score, BLANC, (LARGEUR // 2, 36), echelle=0.75)
            for v, r in zip(VARIANTES, self.boutons_variantes()):
                actif = v["id"] == self.variante
                self.carte(s, r, OR, actif or r.collidepoint(souris))
                self.texte(s, v["nom"], self.f_mini if len(v["nom"]) > 12 else self.f_mode, BLANC if actif else GRIS, (r.centerx, r.y + 18), halo=False)
                self.texte(s, v["desc"], self.f_mini, GRIS, (r.centerx, r.y + 39), halo=False)
            if self.variante == "tournoi":
                self.texte(s, "V pour changer de type de partie", self.f_petit, GRIS, (LARGEUR // 2, 200), halo=False)
                rt = self.bouton_lancer_tournoi()
                self.carte(s, rt, OR, True)
                self.texte(s, "LANCER LE TOURNOI (Entrée)", self.f_mode, BLANC, rt.center, halo=False)
            else:
                self.texte(s, "Choisis ton adversaire  ·  V pour changer de type de partie", self.f_petit, GRIS,
                           (LARGEUR // 2, 200), halo=False)
            for i, (m, r) in enumerate(zip(MODES, self.boutons_menu())):
                if self.variante == "tournoi":
                    break
                bloque = m.get("duo") and self.variante in SANS_DUO
                if r.collidepoint(souris) and not bloque:
                    self.choix = i
                self.carte(s, r, m["couleur"] if not bloque else (50, 50, 70), i == self.choix and not bloque)
                self.texte(s, m["nom"], self.f_mode, BLANC if not bloque else (90, 95, 130), (r.centerx, r.y + 24), halo=False)
                self.texte(s, "Pas dans ce mode" if bloque else m["desc"], self.f_petit, GRIS, (r.centerx, r.y + 50), halo=False)
            self.texte(s, AIDES[self.variante], self.f_petit, GRIS, (LARGEUR // 2, 440), halo=False)
            rb = self.bouton_bonus()
            self.carte(s, rb, BONUS["grande"]["c"] if self.bonus_actifs else (90, 95, 130), rb.collidepoint(souris))
            self.texte(s, "BONUS : ACTIVÉS (B)" if self.bonus_actifs else "BONUS : DÉSACTIVÉS (B)", self.f_mode,
                       BLANC if self.bonus_actifs else GRIS, rb.center, halo=False)
            ro = self.bouton_obstacles()
            self.carte(s, ro, (185, 178, 201) if self.obstacles_actifs else (90, 95, 130), ro.collidepoint(souris))
            self.texte(s, "MÉTÉORITES : OUI (O)" if self.obstacles_actifs else "MÉTÉORITES : NON (O)", self.f_mode,
                       BLANC if self.obstacles_actifs else GRIS, ro.center, halo=False)
            self.dessiner_retour(s)

        elif self.vue == "classement":
            self.texte(s, "CLASSEMENT", self.f_score, BLANC, (LARGEUR // 2, 52))
            for o, r in zip(ONGLETS, self.onglets_classement()):
                actif = o == self.onglet
                self.carte(s, r, OR, actif or r.collidepoint(souris))
                self.texte(s, NOMS_ONGLETS[o], self.f_mini, BLANC if actif else GRIS, r.center, halo=False)
            table = pygame.Rect(110, 152, LARGEUR - 220, 330)
            fond = pygame.Surface(table.size, pygame.SRCALPHA)
            fond.fill((10, 8, 30, 210))
            s.blit(fond, table)
            pygame.draw.rect(s, (60, 64, 110), table, 1, border_radius=12)
            o = self.onglet
            if o == "general":
                entetes = ["POINTS", "VICT.", "DÉF.", "SÉRIE"]
                cle = lambda j: (j["points"], j["victoires"], j["serie"])
                val = lambda j: [j["points"], j["victoires"], j["defaites"], j["serie"]]
                garde = lambda j: True
                note = "Une victoire rapporte : Facile 1 pt  ·  Normal 2 pts  ·  Difficile 3 pts  ·  Impossible 5 pts"
            elif o == "chrono":
                entetes = ["RECORD DE BUTS", "VICTOIRES"]
                cle = lambda j: (j.get("chronoMax", 0), j.get("chronoV", 0))
                val = lambda j: [j.get("chronoMax", 0), j.get("chronoV", 0)]
                garde = lambda j: j.get("chronoMax", 0) > 0
                note = "Le plus de buts marqués en une partie de 2 minutes"
            elif o == "survie":
                entetes = ["MEILLEUR TEMPS"]
                cle = lambda j: (j.get("survie", 0),)
                val = lambda j: [f"{j.get('survie', 0) // 60}:{j.get('survie', 0) % 60:02d}"]
                garde = lambda j: j.get("survie", 0) > 0
                note = "Le plus long temps tenu en Survie"
            else:
                entetes = ["MEILLEURE ÉTAPE", "TOURNOIS GAGNÉS"]
                cle = lambda j: (j.get("tournoisGagnes", 0), j.get("tournoi", 0))
                val = lambda j: [f"{j.get('tournoi', 0)} / 4", j.get("tournoisGagnes", 0)]
                garde = lambda j: j.get("tournoi", 0) > 0
                note = "Étape atteinte dans le tournoi (4 / 4 = champion)"
            xs = [table.right - 24 - k * 130 for k in range(len(entetes))][::-1]
            self.ecrire_col(s, "#", self.f_mini, GRIS, table.x + 30, table.y + 20, "c")
            self.ecrire_col(s, "PSEUDO", self.f_mini, GRIS, table.x + 62, table.y + 20, "g")
            for t, x in zip(entetes, xs):
                self.ecrire_col(s, t, self.f_mini, GRIS, x, table.y + 20, "d")
            lignes = sorted([l for l in self.lignes_classement() if garde(l)], key=cle, reverse=True)
            if not lignes:
                msg = "Personne n'est encore classé. Gagne une partie pour ouvrir le classement !" if o == "general" else "Personne n'a encore joué à ce mode."
                self.texte(s, msg, self.f_petit, GRIS, (LARGEUR // 2, table.centery), halo=False)
            moi = self.pseudo.lower() if self.pseudo else None
            for i, j in enumerate(lignes[:9]):
                y = table.y + 52 + i * 31
                est_moi = j["pseudo"].lower() == moi
                if est_moi:
                    pygame.draw.rect(s, (12, 40, 52), (table.x + 4, y - 14, table.w - 8, 28), border_radius=6)
                couleur_rang = (OR, (212, 219, 239), (227, 161, 115))[i] if i < 3 else BLANC
                self.ecrire_col(s, str(i + 1), self.f_mode, couleur_rang, table.x + 30, y, "c")
                cpt = trouver(COULEURS, j.get("couleur", "cyan"))["c"]
                s.blit(lueur(9, cpt, 0.8), (table.x + 62 - 9, y - 9), special_flags=pygame.BLEND_RGB_ADD)
                pygame.draw.circle(s, cpt, (table.x + 62, y), 4)
                nom = j["pseudo"] + ("  (toi)" if est_moi else "")
                self.ecrire_col(s, nom, self.f_petit, CYAN if est_moi else BLANC, table.x + 76, y, "g")
                largeur = self.f_petit.size(nom)[0]
                self.ecrire_col(s, niveau(j.get("xp", 0))["nom"], self.f_mini, GRIS, table.x + 76 + largeur + 10, y, "g")
                for k, (v, x) in enumerate(zip(val(j), xs)):
                    self.ecrire_col(s, str(v), self.f_mode if k == 0 else self.f_petit, BLANC, x, y, "d")
            self.texte(s, note, self.f_petit, GRIS, (LARGEUR // 2, 505), halo=False)
            self.dessiner_retour(s)

        elif self.vue == "profil":
            self.texte(s, "PROFIL", self.f_score, BLANC, (LARGEUR // 2, 40))
            st0 = self.mes_stats()
            nv = niveau(st0["xp"])
            barre = pygame.Rect(LARGEUR // 2 - 210, 98, 420, 8)
            self.ecrire_col(s, nv["nom"], self.f_mode, OR, barre.x, 84, "g")
            info = f"Niveau {nv['i'] + 1}  ·  {st0['xp']} / {nv['max']} XP" if nv["max"] else f"Niveau {nv['i'] + 1}  ·  {st0['xp']} XP  ·  niveau maximum"
            self.ecrire_col(s, info, self.f_petit, GRIS, barre.right, 84, "d")
            pygame.draw.rect(s, (40, 40, 60), barre, border_radius=4)
            ratio = 1 if not nv["max"] else (st0["xp"] - nv["min"]) / (nv["max"] - nv["min"])
            if ratio > 0:
                pygame.draw.rect(s, OR, (barre.x, barre.y, max(8, int(barre.w * min(1, ratio))), barre.h), border_radius=4)
            self.texte(s, "TON PSEUDO", self.f_mini, GRIS, (LARGEUR // 2 - 75, 120), halo=False)
            champ = pygame.Rect(LARGEUR // 2 - 235, 130, 320, 54)
            fond = pygame.Surface(champ.size, pygame.SRCALPHA)
            fond.fill((0, 0, 0, 120))
            s.blit(fond, champ)
            pygame.draw.rect(s, CYAN, champ, 2, border_radius=10)
            curseur = "|" if (self.galaxie.temps // 30) % 2 == 0 else " "
            if self.saisie:
                self.texte(s, self.saisie + curseur, self.f_mode, BLANC, champ.center, halo=False)
            else:
                self.texte(s, "Tape ton pseudo" + curseur, self.f_mode, (90, 95, 130), champ.center, halo=False)
            r = self.bouton_enregistrer()
            self.carte(s, r, CYAN, r.collidepoint(souris))
            self.texte(s, "ENREGISTRER", self.f_mode, BLANC, r.center, halo=False)
            self.texte(s, self.msg, self.f_petit, OR, (LARGEUR // 2, 204), halo=False)
            st = self.mes_stats()
            stats = (("Points", st["points"]), ("Victoires", st["victoires"]),
                     ("Défaites", st["defaites"]), ("Meilleure série", st["serie"]))
            w, gap = 150, 12
            x0 = LARGEUR / 2 - (4 * w + 3 * gap) / 2
            for i, (nom, v) in enumerate(stats):
                b = pygame.Rect(x0 + i * (w + gap), 222, w, 66)
                self.carte(s, b, VIOLET, False)
                self.texte(s, v, self.f_hud, BLANC, (b.centerx, b.y + 26), halo=False, echelle=0.65)
                self.texte(s, nom, self.f_petit, GRIS, (b.centerx, b.y + 52), halo=False)
            self.texte(s, "Change la couleur de ta raquette, ta balle, le terrain, ta traînée, ton effet de but et ton cadre :",
                       self.f_petit, GRIS, (LARGEUR // 2, 340), halo=False)
            self.texte(s, "clique sur PERSONNALISER.", self.f_petit, GRIS, (LARGEUR // 2, 364), halo=False)
            rp = self.bouton_perso()
            self.carte(s, rp, ROSE, rp.collidepoint(souris))
            self.texte(s, "PERSONNALISER", self.f_mode, BLANC, rp.center, halo=False)
            self.texte(s, "Entrée pour enregistrer  ·  Échap pour revenir", self.f_petit, GRIS, (LARGEUR // 2, 505), halo=False)
            self.dessiner_retour(s)
            rs = self.bouton_succes()
            self.carte(s, rs, OR, rs.collidepoint(souris))
            self.texte(s, f"SUCCÈS ({len(st['succes'])} / {len(SUCCES)})", self.f_mode, BLANC, rs.center, halo=False)

        elif self.vue == "style":
            self.texte(s, "PERSONNALISER", self.f_score, BLANC, (LARGEUR // 2, 36), echelle=0.7)
            st = self.mes_stats()
            for ligne, (titre, cle, liste) in enumerate(self.lignes_style()):
                self.texte(s, titre, self.f_mini, GRIS, (LARGEUR // 2, 80 + ligne * 74), halo=False)
                for item, r in zip(liste, self.pastilles_style(ligne, len(liste))):
                    ok, condition = self.debloque(item, st)
                    base = arc_en_ciel(self.galaxie.temps) if item.get("arcenciel") else item.get("c", item.get("base"))
                    actif = getattr(self, cle) == item["id"]
                    self.carte(s, r, base if ok else (60, 64, 110), actif or (ok and r.collidepoint(souris)))
                    pygame.draw.circle(s, base if ok else mul(base, 0.3), (int(r.x + 16), r.centery), 7)
                    txt = item["nom"] if ok else f"{item['nom']} · {condition}"
                    police = self.f_petit if self.f_petit.size(txt)[0] < r.w - 34 else self.f_mini
                    self.ecrire_col(s, txt, police, BLANC if ok else GRIS, r.x + 28, r.centery, "g")
            self.texte(s, self.msg, self.f_petit, OR, (LARGEUR // 2, 520), halo=False)
            self.dessiner_retour(s)

        elif self.vue == "options":
            self.texte(s, "OPTIONS", self.f_score, BLANC, (LARGEUR // 2, 46), echelle=0.8)
            libelles = {"j1haut": "Joueur 1 · monter", "j1bas": "Joueur 1 · descendre",
                        "j2haut": "Joueur 2 · monter (2 joueurs)", "j2bas": "Joueur 2 · descendre (2 joueurs)"}
            for a, r in self.boutons_options().items():
                self.ecrire_col(s, libelles[a], self.f_petit, BLANC, LARGEUR // 2 + 20, r.centery, "d")
                ecoute = self.attente_touche == a
                self.carte(s, r, OR if ecoute else CYAN, ecoute or r.collidepoint(souris))
                txt = "Appuie sur une touche…" if ecoute else self.nom_touche(self.commandes[a])
                self.texte(s, txt, self.f_mode, OR if ecoute else BLANC, r.center, halo=False)
            for k, (nom, val) in enumerate((("Volume de la musique", self.vol_musique), ("Volume des effets", self.vol_effets))):
                y = 316 + k * 50
                self.ecrire_col(s, nom, self.f_petit, BLANC, LARGEUR // 2 + 20, y, "d")
                moins, plus = pygame.Rect(LARGEUR // 2 + 40, y - 16, 32, 32), pygame.Rect(LARGEUR // 2 + 208, y - 16, 32, 32)
                for r, t2 in ((moins, "−"), (plus, "+")):
                    self.carte(s, r, CYAN, r.collidepoint(souris))
                    self.texte(s, t2, self.f_mode, BLANC, r.center, halo=False)
                barre = pygame.Rect(LARGEUR // 2 + 80, y - 4, 120, 8)
                pygame.draw.rect(s, (40, 40, 60), barre, border_radius=4)
                pygame.draw.rect(s, CYAN, (barre.x, barre.y, int(barre.w * val / 100), barre.h), border_radius=4)
                self.texte(s, f"{val} %", self.f_mini, GRIS, (LARGEUR // 2 + 272, y), halo=False)
            rd = pygame.Rect(LARGEUR // 2 - 150, 430, 300, 40)
            self.carte(s, rd, VIOLET, rd.collidepoint(souris))
            self.texte(s, "TOUCHES PAR DÉFAUT", self.f_mode, BLANC, rd.center, halo=False)
            self.texte(s, self.msg, self.f_petit, OR, (LARGEUR // 2, 495), halo=False)
            self.dessiner_retour(s)

        elif self.vue == "aide":
            self.texte(s, "AIDE", self.f_score, BLANC, (LARGEUR // 2, 40), echelle=0.8)
            pages = self.pages_aide()
            titre, cartes = pages[self.page_aide]
            self.texte(s, f"{titre}   ({self.page_aide + 1} / {len(pages)})  ·  ← → pour changer de page", self.f_mini, OR, (LARGEUR // 2, 84), halo=False)
            w, h, gap = 400, 66, 10
            for n, (nom, desc) in enumerate(cartes):
                col, lig = n % 2, n // 2
                r = pygame.Rect(LARGEUR // 2 - w - gap // 2 + col * (w + gap), 102 + lig * (h + gap), w, h)
                self.carte(s, r, (60, 64, 110), False)
                self.ecrire_col(s, nom, self.f_mode, BLANC, r.x + 12, r.y + 16, "g")
                lignes, courante = [], ""
                for mot in desc.split():
                    essai = (courante + " " + mot).strip()
                    if self.f_mini.size(essai)[0] > w - 24 and courante:
                        lignes.append(courante)
                        courante = mot
                    else:
                        courante = essai
                lignes.append(courante)
                for k, l in enumerate(lignes[:2]):
                    self.ecrire_col(s, l, self.f_mini, GRIS, r.x + 12, r.y + 37 + k * 15, "g")
            self.dessiner_retour(s)

        elif self.vue == "succes":
            self.texte(s, "SUCCÈS", self.f_score, BLANC, (LARGEUR // 2, 58))
            faits = set(self.mes_stats()["succes"])
            self.texte(s, f"{len(faits)} succès débloqué{'s' if len(faits) > 1 else ''} sur {len(SUCCES)}", self.f_petit, GRIS,
                       (LARGEUR // 2, 106), halo=False)
            w, h, gap = 278, 66, 10
            x0 = LARGEUR / 2 - (3 * w + 2 * gap) / 2
            for n, x in enumerate(SUCCES):
                col, lig = n % 3, n // 3
                r = pygame.Rect(x0 + col * (w + gap), 128 + lig * (h + gap), w, h)
                ok = x["id"] in faits
                self.carte(s, r, OR if ok else (60, 64, 110), ok)
                self.ecrire_col(s, ("★ " if ok else "☆ ") + x["nom"], self.f_mode,
                                OR if ok else (110, 115, 150), r.x + 14, r.y + 18, "g")
                # description sur deux lignes si besoin
                lignes, courante = [], ""
                for mot in x["desc"].split():
                    essai = (courante + " " + mot).strip()
                    if self.f_mini.size(essai)[0] > w - 26 and courante:
                        lignes.append(courante)
                        courante = mot
                    else:
                        courante = essai
                lignes.append(courante)
                for k, l in enumerate(lignes[:2]):
                    self.ecrire_col(s, l, self.f_mini, GRIS if ok else (90, 95, 130), r.x + 14, r.y + 39 + k * 15, "g")
            self.dessiner_retour(s)

    def pages_aide(self):
        c = self.commandes
        bonus_desc = {
            "grande": "Ta raquette grandit pendant 8 secondes.", "mini": "La raquette adverse rétrécit pendant 8 secondes.",
            "lente": "La balle ralentit pendant 6 secondes.", "bouclier": "Un mur derrière ta raquette bloque le prochain but.",
            "multi": "Deux balles en plus ! Chaque balle qui sort compte un but.", "fantome": "La balle devient presque invisible au milieu.",
            "inverse": "Les commandes de l'adversaire sont inversées 5 secondes.", "aimant": "La prochaine balle reste collée à ta raquette.",
            "mur": "Un mur d'énergie protège ton but pendant 8 secondes.",
        }
        noms_var = {v["id"]: v["nom"].capitalize() for v in VARIANTES}
        return [
            ("COMMANDES ET PROGRESSION", [
                ("Joueur 1", f"{self.nom_touche(c['j1haut'])} pour monter, {self.nom_touche(c['j1bas'])} pour descendre (modifiable dans Options)."),
                ("Joueur 2", f"{self.nom_touche(c['j2haut'])} / {self.nom_touche(c['j2bas'])} en mode 2 joueurs."),
                ("Pendant la partie", "Espace : pause  ·  M : couper le son  ·  Échap : revenir au menu."),
                ("Météorites et trou noir", "La balle rebondit sur les météorites ; le trou noir courbe sa trajectoire."),
                ("Points", "Une victoire rapporte 1 à 5 points selon la difficulté. Ils débloquent couleurs, balles, traînées et effets."),
                ("Niveaux", "Chaque partie donne de l'expérience. Les niveaux débloquent les thèmes et les cadres de profil."),
                ("Succès", f"{len(SUCCES)} succès à débloquer : retrouve-les dans Profil, bouton Succès."),
            ]),
            ("TYPES DE PARTIE", [(noms_var[k], AIDES[k]) for k in AIDES]),
            ("BONUS (ils vont à celui qui a frappé en dernier)", [(b["nom"].capitalize(), bonus_desc[k]) for k, b in BONUS.items()]),
        ]

    def ecrire_col(self, s, txt, police, couleur, x, y, alignement):
        rendu = police.render(str(txt), True, couleur)
        r = rendu.get_rect()
        r.centery = y
        if alignement == "g":
            r.left = x
        elif alignement == "d":
            r.right = x
        else:
            r.centerx = x
        s.blit(rendu, r)

    def dessiner_icone(self, s, i, c, centre):
        x, y = centre
        if i == 0:      # jouer : triangle
            pygame.draw.polygon(s, c, [(x - 10, y - 14), (x - 10, y + 14), (x + 15, y)])
        elif i == 1:    # classement : coupe
            pygame.draw.rect(s, c, (x - 12, y - 14, 24, 14), 3, border_bottom_left_radius=12, border_bottom_right_radius=12)
            pygame.draw.line(s, c, (x, y), (x, y + 9), 3)
            pygame.draw.line(s, c, (x - 9, y + 12), (x + 9, y + 12), 3)
            pygame.draw.arc(s, c, (x - 20, y - 14, 12, 12), 1.57, 4.71, 3)
            pygame.draw.arc(s, c, (x + 8, y - 14, 12, 12), -1.57, 1.57, 3)
        else:           # profil : silhouette
            pygame.draw.circle(s, c, (x, y - 7), 7, 3)
            pygame.draw.arc(s, c, (x - 14, y + 2, 28, 24), 0, 3.14, 3)

    # ----- profil et classement (fichier classement.json) -----
    def charger(self):
        try:
            with open(FICHIER, encoding="utf-8") as f:
                d = json.load(f)
            self.pseudo = d.get("pseudo", "")
            self.joueurs = d.get("joueurs", {})
            self.couleur = d.get("couleur", "cyan")
            self.balle = d.get("balle", "soleil")
            self.son_actif = d.get("son", True)
            self.bonus_actifs = d.get("bonus", True)
            self.variante = d.get("variante", "classique")
            self.obstacles_actifs = d.get("obstacles", True)
            self.theme = d.get("theme", "espace")
            self.trainee = d.get("trainee", "classique")
            self.but_fx = d.get("but_fx", "explosion")
            self.cadre_profil = d.get("cadre", "aucun")
            self.commandes = {**COMMANDES_DEF, **d.get("touches", {})}
            self.vol_musique = d.get("vol_musique", 70)
            self.vol_effets = d.get("vol_effets", 80)
        except (OSError, ValueError):
            self.pseudo, self.joueurs = "", {}
            self.couleur, self.balle, self.son_actif, self.bonus_actifs = "cyan", "soleil", True, True
            self.variante = "classique"
            self.obstacles_actifs = True
            self.theme, self.trainee, self.but_fx, self.cadre_profil = "espace", "classique", "explosion", "aucun"
            self.commandes = dict(COMMANDES_DEF)
            self.vol_musique, self.vol_effets = 70, 80

    def sauver(self):
        try:
            with open(FICHIER, "w", encoding="utf-8") as f:
                json.dump({"pseudo": self.pseudo, "couleur": self.couleur, "balle": self.balle, "son": self.son_actif,
                           "bonus": self.bonus_actifs, "variante": self.variante, "obstacles": self.obstacles_actifs,
                           "theme": self.theme, "trainee": self.trainee, "but_fx": self.but_fx, "cadre": self.cadre_profil,
                           "touches": self.commandes, "vol_musique": self.vol_musique, "vol_effets": self.vol_effets,
                           "joueurs": self.joueurs}, f, ensure_ascii=False, indent=2)
        except OSError:
            self.msg = "Impossible d'enregistrer le classement sur cet ordinateur."

    @staticmethod
    def vierge(pseudo):
        return {"pseudo": pseudo, "points": 0, "victoires": 0, "defaites": 0, "parties": 0, "serie": 0,
                "xp": 0, "survie": 0, "succes": []}

    def mes_stats(self):
        if not self.pseudo:
            return self.vierge("")
        return {**self.vierge(self.pseudo), **self.joueurs.get(self.pseudo.lower(), {})}

    def lignes_classement(self):
        lignes = [{**self.vierge(""), **j} for j in self.joueurs.values() if j.get("pseudo")]
        lignes.sort(key=lambda j: (-j["points"], -j["victoires"], -j["serie"]))
        return lignes

    def valider_pseudo(self):
        p = " ".join(self.saisie.split())
        if len(p) < 2:
            self.msg = "Ton pseudo doit faire au moins 2 caractères."
            return
        ancien = self.pseudo
        # Un seul compte : changer de pseudo renomme le compte (les points sont gardés),
        # et un pseudo déjà utilisé par quelqu'un d'autre est refusé.
        if p.lower() in self.joueurs and p.lower() != (ancien or "").lower():
            self.msg = "Ce pseudo est déjà pris, choisis-en un autre."
            return
        if ancien and ancien.lower() in self.joueurs:
            compte = self.joueurs.pop(ancien.lower())
            compte["pseudo"] = p
            self.joueurs[p.lower()] = compte
        self.pseudo = p
        # un autre pseudo n'a peut-être pas débloqué le style choisi
        pts = self.mes_stats()["points"]
        if trouver(COULEURS, self.couleur)["seuil"] > pts:
            self.couleur = "cyan"
        if trouver(BALLES, self.balle)["seuil"] > pts:
            self.balle = "soleil"
        self.sauver()
        self.msg = "Pseudo modifié ! Ton compte garde tous ses points." if ancien and ancien != p else "Profil enregistré ! Tu peux jouer."

    def enregistrer_resultat(self, res):
        if self.mode.get("duo") or not self.pseudo:
            return
        gagne = res["gagne"] and res["type"] != "survie"
        if res["type"] == "survie":
            pts = res["secs"] // 30
        else:
            pts = POINTS[self.choix] if gagne else 0
        if res.get("champion"):
            pts += 10                         # gros bonus pour un tournoi gagné
        xp_gagne = 10 + pts * 10 + (20 if gagne else 0) + (res["record"] // 5) * 5 + (100 if res.get("champion") else 0)
        if res["type"] == "survie":
            xp_gagne += (res["secs"] // 10) * 2
        k = self.pseudo.lower()
        j = {**self.vierge(self.pseudo), **self.joueurs.get(k, {})}
        xp = j["xp"] + xp_gagne
        deja = set(j["succes"])
        # jours d'affilée : on compare avec le dernier jour où l'on a joué
        import datetime
        auj = datetime.date.today()
        hier = auj - datetime.timedelta(days=1)
        dernier = j.get("dernierJour")
        if dernier == auj.isoformat():
            jours = j.get("joursSuite", 1)
        elif dernier == hier.isoformat():
            jours = j.get("joursSuite", 0) + 1
        else:
            jours = 1
        j["dernierJour"], j["joursSuite"] = auj.isoformat(), jours
        r2 = {**res, "parties_total": j["parties"] + 1, "jours_suite": jours, "points_total": j["points"] + pts}
        nouveaux = [x for x in SUCCES if x["id"] not in deja and x["test"](r2, xp)]
        avant, apres = niveau(j["xp"]), niveau(xp)
        self.info["nouveaux"] = [x["nom"] for x in nouveaux]
        self.info["niveau_sup"] = apres["nom"] if apres["i"] > avant["i"] else ""
        self.info["xp"] = xp_gagne
        j["pseudo"] = self.pseudo
        j["couleur"] = self.couleur
        j["cadre"] = self.cadre_profil
        j["points"] += pts
        j["victoires"] += 1 if gagne else 0
        j["defaites"] += 1 if (res["type"] != "survie" and not gagne and not res["egalite"]) else 0
        j["parties"] += 1
        j["serie"] = max(j["serie"], res["record"])
        j["survie"] = max(j["survie"], res["secs"] if res["type"] == "survie" else 0)
        j["chronoMax"] = max(j.get("chronoMax", 0), res["marques"] if res["type"] == "chrono" else 0)
        j["chronoV"] = j.get("chronoV", 0) + (1 if res["type"] == "chrono" and gagne else 0)
        j["tournoi"] = max(j.get("tournoi", 0), res.get("palier", 0))
        j["tournoisGagnes"] = j.get("tournoisGagnes", 0) + (1 if res.get("champion") else 0)
        j["xp"] = xp
        j["succes"] = sorted(deja) + [x["id"] for x in nouveaux]
        self.joueurs[k] = j
        self.sauver()
        if nouveaux or self.info["niveau_sup"]:
            self.son.jouer("bonus")
        if pts:
            self.popups.append([f"+{pts} PT{'S' if pts > 1 else ''}", LARGEUR / 2, 120, OR, 1.0, self.f_hud])

    def aller(self, vue):
        self.msg = ""
        self.popups = []
        if vue == "modes" and not self.pseudo:
            vue = "profil"
            self.msg = "Choisis d'abord un pseudo pour apparaître au classement."
        if vue == "profil":
            self.saisie = self.pseudo
            pygame.key.start_text_input()
        else:
            pygame.key.stop_text_input()
        self.vue = vue

    def dessiner_terrain(self):
        s = self.toile
        if self.theme != "espace":
            self.galaxie.temps += 1
            self.themes.dessiner(s, self.theme, self.galaxie.temps)
        else:
            self.galaxie.dessiner(s)
        if self.en_jeu:
            off = (self.galaxie.temps // 2) % 26
            for y in range(10 - 26 + off, HAUTEUR - 10, 26):
                pygame.draw.line(s, (110, 100, 180), (LARGEUR // 2, max(10, y)), (LARGEUR // 2, min(HAUTEUR - 10, y + 12)), 2)
            pulse = int(70 + math.sin(self.galaxie.temps * 0.05) * 4)
            pygame.draw.circle(s, (70, 60, 120), (LARGEUR // 2, HAUTEUR // 2), pulse, 1)
            self.texte(s, self.mode["nom"], self.f_petit, GRIS, (LARGEUR // 2, HAUTEUR - 22), halo=False)
            noms_var = {"fondante": "RAQUETTE FONDANTE", "gravite": "GRAVITÉ", "entrainement": "ENTRAÎNEMENT  ·  ÉCHAP POUR ARRÊTER"}
            if self.variante_jeu in noms_var:
                self.texte(s, noms_var[self.variante_jeu], self.f_mini, OR, (LARGEUR // 2, 22), halo=False)
            elif self.variante_jeu == "quatre":
                pass
            elif self.variante_jeu == "tournoi":
                self.texte(s, f"TOURNOI  ·  MANCHE {self.tournoi_etape + 1} / 4  ·  EN 7 POINTS", self.f_mini, OR,
                           (LARGEUR // 2, 22), halo=False)
            elif self.variante_jeu != "classique":
                self.texte(s, "CONTRE LA MONTRE" if self.variante_jeu == "chrono" else "SURVIE", self.f_mini, OR,
                           (LARGEUR // 2, 22), halo=False)
            if self.variante_jeu == "survie":
                self.texte(s, "VIES", self.f_mini, GRIS, (36, 24), halo=False)
                for k in range(3):
                    c = self.cj1 if k < self.vies else (50, 50, 70)
                    if k < self.vies:
                        s.blit(lueur(14, c, 0.6), (70 + k * 20 - 14, 24 - 14), special_flags=pygame.BLEND_RGB_ADD)
                    pygame.draw.circle(s, c, (70 + k * 20, 24), 6)
        if self.en_jeu and self.variante_jeu == "quatre":
            self.dessiner_quatre(s)
        elif self.en_jeu:
            self.dessiner_obstacles(s)
            self.g.dessiner(s)
            if self.variante_jeu == "entrainement":
                self.dessiner_canon(s)
            else:
                self.d.dessiner(s)
            self.dessiner_bonus(s)
            for e in self.extras:          # balles en plus (multiballe)
                ex, ey = int(e["x"] + B / 2), int(e["y"] + B / 2)
                s.blit(lueur(22, BONUS["multi"]["c"], 0.6), (ex - 22, ey - 22), special_flags=pygame.BLEND_RGB_ADD)
                pygame.draw.circle(s, (255, 226, 196), (ex, ey), B // 2)

            for a in self.anneaux:
                pygame.draw.circle(s, mul(a[4], a[3]), (int(a[0]), int(a[1])), int(a[2]), max(1, int((6 if a[5] else 3) * a[3])))

            h = self.chaleur()
            cb = self.couleur_balle(h)
            # balle fantôme : presque invisible au milieu du terrain
            vis = 0.07 if (self.fantome and 150 < self.bx < LARGEUR - 150) else 1.0
            self.dessiner_trainee(s, cb, h, vis)
            cx, cy = int(self.bx + B / 2), int(self.by + B / 2)
            rh = int(34 + h * 20)
            s.blit(lueur(rh, cb, 0.6 * vis), (cx - rh, cy - rh), special_flags=pygame.BLEND_RGB_ADD)
            pygame.draw.circle(s, mul((255, 246, 221), vis), (cx, cy), B // 2)
            if self.colle:
                pygame.draw.circle(s, BONUS["aimant"]["c"], (cx, cy), 11 + (self.colle["t"] % 10) // 2, 2)
            if self.lenteur:
                pygame.draw.circle(s, BONUS["lente"]["c"], (cx, cy), int(14 + math.sin(self.galaxie.temps * 0.2) * 3), 2)

            if self.attente > 0 and not self.gagnant and self.variante_jeu != "quatre":
                n_ = math.ceil(self.attente / 20)
                f = (self.attente % 20) / 20
                self.texte(s, n_, self.f_score, BLANC, (LARGEUR // 2, HAUTEUR // 2), echelle=0.7 + f * 0.5, k=0.4 + f * 0.6)

        self.dessiner_effets_but(s)
        for x, y, _, _, vie, _, c, t in self.particules:
            pygame.draw.circle(s, mul(c, vie), (int(x), int(y)), max(1, int(t * vie)))

        for txt, x, y, c, vie, police in self.popups:
            e = 1 + (1 - vie) * 0.4 + (max(0, vie - 0.9) * 4)
            self.texte(s, txt, police, c, (int(x), int(y)), echelle=e * 0.9, k=min(1, vie * 1.6))

        if self.flash > 0:
            s.fill(mul(self.flash_couleur, 0.18 * self.flash), special_flags=pygame.BLEND_RGB_ADD)

        if self.en_jeu and self.pause:
            self.voile(s, 140)
            self.texte(s, "PAUSE", self.f_titre, BLANC, (LARGEUR // 2, HAUTEUR // 2))
        if self.en_jeu and self.gagnant:
            self.voile(s, 150)
            txt, c = self.gagnant
            secs = self.pas_jeu // FPS
            duree = f"{secs // 60} min {secs % 60:02d} s"
            self.texte(s, txt, self.f_score, c, (LARGEUR // 2, HAUTEUR // 2 - 70), echelle=0.8 if len(txt) > 16 else 1.0)
            ligne = f"Tu as tenu {duree}" if self.variante_jeu == "survie" else f"{self.scores[0]}  –  {self.scores[1]}   ·   {duree}"
            self.texte(s, ligne, self.f_mode, BLANC, (LARGEUR // 2, HAUTEUR // 2 - 10), halo=False)
            extra = f"   ·   +{self.info['xp']} XP" if self.info["xp"] else ""
            self.texte(s, f"Plus longue série : {self.record} échange{'s' if self.record > 1 else ''}{extra}", self.f_petit, OR,
                       (LARGEUR // 2, HAUTEUR // 2 + 22), halo=False)
            y = HAUTEUR // 2 + 54
            if self.info["niveau_sup"]:
                self.texte(s, f"NIVEAU SUPÉRIEUR : {self.info['niveau_sup']}", self.f_mode, (93, 255, 155), (LARGEUR // 2, y))
                y += 30
            for nom in self.info["nouveaux"][:3]:
                self.texte(s, f"★ Succès débloqué : {nom}", self.f_petit, OR, (LARGEUR // 2, y), halo=False)
                y += 24
            if len(self.info["nouveaux"]) > 3:
                reste = len(self.info["nouveaux"]) - 3
                self.texte(s, f"et {reste} autre{'s' if reste > 1 else ''}…", self.f_petit, OR, (LARGEUR // 2, y), halo=False)
                y += 22
            if self.variante_jeu == "tournoi" and self.dernier_res and not self.dernier_res["champion"]:
                if self.tournoi_continue():
                    self.texte(s, f"Prochain adversaire : {MODES[ORDRE_TOURNOI[self.tournoi_etape + 1]]['nom']}", self.f_mode,
                               (93, 255, 155), (LARGEUR // 2, y), halo=False)
                else:
                    self.texte(s, f"Tournoi terminé à l'étape {self.dernier_res['palier']} / 4", self.f_petit, GRIS,
                               (LARGEUR // 2, y), halo=False)
                y += 28
            consigne = "Espace pour continuer le tournoi  ·  Échap pour le menu" if self.tournoi_continue() else "Espace pour rejouer  ·  Échap pour le menu"
            self.texte(s, consigne, self.f_petit, GRIS, (LARGEUR // 2, max(y + 14, HAUTEUR // 2 + 110)), halo=False)
            if self.galaxie.temps % 6 == 0:
                self.exploser(random.uniform(100, LARGEUR - 100), random.uniform(80, HAUTEUR - 80),
                              random.choice((self.cj1, ROSE, OR)), 14)
            if self.galaxie.temps % 40 == 0:
                self.espace.jaillir(random.uniform(0, LARGEUR), random.uniform(0, HAUTEUR), random.choice((-1, 1)), 0,
                                    random.choice((self.cj1, ROSE, OR)), 25, 1.2)

        if not self.en_jeu:
            self.dessiner_menu(s)

    def dessiner_trainee(self, s, cb, h, vis=1.0):
        n = len(self.traine)
        for i, (x, y) in enumerate(self.traine):
            k = i / max(n, 1)
            if self.trainee == "arcenciel":
                c = arc_en_ciel(self.galaxie.temps * 1.5 + i * 4.5)
                pygame.draw.circle(s, mul(c, k * 0.6 * vis), (int(x), int(y)), max(1, int(B / 2 * k)))
            elif self.trainee == "fumee":
                pygame.draw.circle(s, mul((150, 145, 170), k * 0.25 * vis), (int(x), int(y)), max(1, int(B / 2 * (1.8 - k) * 1.4)))
            else:
                pygame.draw.circle(s, mul(cb, k * (0.45 + h * 0.3) * vis), (int(x), int(y)), max(1, int(B / 2 * k * (1 + h * 0.6))))

    # ----- effets de but -----
    def effet_but(self, x, y):
        if self.but_fx == "feuartifice":
            for i in range(5):
                self.feux.append([i * 10, random.uniform(150, LARGEUR - 150), random.uniform(80, HAUTEUR / 2),
                                  random.choice((ROSE, OR, (93, 255, 155), CYAN, (255, 138, 61)))])
        elif self.but_fx == "eclair":
            for _ in range(3):
                pts = [(x + random.uniform(-120, 120), 0)]
                while pts[-1][1] < y:
                    px, py = pts[-1]
                    pts.append((px + random.uniform(-34, 34) + (x - px) * 0.15, py + random.uniform(28, 52)))
                pts[-1] = (x, y)
                self.eclairs.append({"pts": pts, "vie": 1.0})
            self.flash, self.flash_couleur = 1.0, (160, 215, 255)
        elif self.but_fx == "trouver":
            self.spirales.append({"x": 60 if x == 0 else LARGEUR - 60, "y": y, "vie": 1.0, "rot": 0.0})

    def maj_effets_but(self):
        for f in self.feux:
            f[0] -= 1
            if f[0] <= 0:
                self.exploser(f[1], f[2], f[3], 45, 1.5)
                self.anneaux.append([f[1], f[2], 4, 1.0, f[3], False])
                self.son.jouer("mur")
        self.feux = [f for f in self.feux if f[0] > 0]
        for e in self.eclairs:
            e["vie"] -= 0.045
        self.eclairs = [e for e in self.eclairs if e["vie"] > 0]
        for sp in self.spirales:
            sp["vie"] -= 0.012
            sp["rot"] += 0.25
        self.spirales = [sp for sp in self.spirales if sp["vie"] > 0]

    def dessiner_effets_but(self, s):
        for e in self.eclairs:
            pygame.draw.lines(s, mul((127, 200, 255), e["vie"] * 0.6), False, e["pts"], 7)
            pygame.draw.lines(s, mul((232, 246, 255), e["vie"]), False, e["pts"], 3)
        for sp in self.spirales:
            for i, c in enumerate(((178, 140, 255), ROSE, CYAN, (178, 140, 255), BLANC)):
                r = (90 - i * 16) * (0.3 + sp["vie"] * 0.7)
                rect = pygame.Rect(sp["x"] - r, sp["y"] - r, 2 * r, 2 * r)
                pygame.draw.arc(s, mul(c, sp["vie"]), rect, sp["rot"] + i, sp["rot"] + i + 4.2, max(1, 3 - i // 2))

    def icone_bonus(self, s, typ, x, y, c, k=1.0):
        def P(a, b):
            return (x + a * k, y + b * k)
        if typ == "grande":
            pygame.draw.rect(s, c, (x - 3 * k, y - 9 * k, 6 * k, 18 * k))
            pygame.draw.lines(s, c, False, [P(-6, -9), P(0, -15), P(6, -9)], 3)
            pygame.draw.lines(s, c, False, [P(-6, 9), P(0, 15), P(6, 9)], 3)
        elif typ == "mini":
            pygame.draw.rect(s, c, (x - 3 * k, y - 5 * k, 6 * k, 10 * k))
            pygame.draw.lines(s, c, False, [P(-6, -15), P(0, -9), P(6, -15)], 3)
            pygame.draw.lines(s, c, False, [P(-6, 15), P(0, 9), P(6, 15)], 3)
        elif typ == "lente":
            pygame.draw.lines(s, c, True, [P(-8, -12), P(8, -12), P(-8, 12), P(8, 12)], 3)
            pygame.draw.polygon(s, c, [P(-4, 9), P(4, 9), P(0, 3)])
        elif typ == "multi":
            for a, b2 in ((0, -8), (-8, 6), (8, 6)):
                pygame.draw.circle(s, c, (int(x + a * k), int(y + b2 * k)), max(2, int(4.5 * k)))
        elif typ == "fantome":
            pygame.draw.lines(s, c, False, [P(-9, 11), P(-9, -3), P(-6, -10), P(0, -12), P(6, -10), P(9, -3), P(9, 11),
                                            P(4.5, 7), P(0, 11), P(-4.5, 7), P(-9, 11)], 2)
            pygame.draw.circle(s, c, (int(x - 3.5 * k), int(y - 3 * k)), 2)
            pygame.draw.circle(s, c, (int(x + 3.5 * k), int(y - 3 * k)), 2)
        elif typ == "inverse":
            pygame.draw.lines(s, c, False, [P(-5, 12), P(-5, -10)], 3)
            pygame.draw.lines(s, c, False, [P(-10, -5), P(-5, -11), P(0, -5)], 3)
            pygame.draw.lines(s, c, False, [P(5, -12), P(5, 10)], 3)
            pygame.draw.lines(s, c, False, [P(0, 5), P(5, 11), P(10, 5)], 3)
        elif typ == "aimant":
            pygame.draw.arc(s, c, (x - 8 * k, y - 9 * k, 16 * k, 16 * k), 0, math.pi, 4)
            pygame.draw.line(s, c, P(-8, -1), P(-8, 10), 4)
            pygame.draw.line(s, c, P(8, -1), P(8, 10), 4)
        elif typ == "mur":
            for yy in (-10, -3, 4):
                pygame.draw.rect(s, c, (x - 9 * k, y + yy * k, 18 * k, 7 * k), 2)
        else:
            pygame.draw.lines(s, c, True, [P(0, -13), P(10, -8), P(9, 3), P(5, 10), P(0, 14), P(-5, 10), P(-9, 3), P(-10, -8)], 3)

    def dessiner_bonus(self, s):
        t = self.galaxie.temps
        for cote in (0, 1):                  # murs d'énergie
            if self.effets[cote]["mur"] > 0:
                m = self.mur_rect(cote)
                c = BONUS["mur"]["c"]
                s.blit(lueur(40, c, 0.25), (m.centerx - 40, m.centery - 40), special_flags=pygame.BLEND_RGB_ADD)
                pygame.draw.rect(s, mul(c, 0.45), m)
                pygame.draw.rect(s, c, m, 2)
        for cote in (0, 1):
            if self.effets[cote]["bouclier"]:
                x = 4 if cote == 0 else LARGEUR - 4
                k = 0.6 + math.sin(t * 0.12) * 0.3
                c = BONUS["bouclier"]["c"]
                pygame.draw.line(s, mul(c, k * 0.5), (x, 6), (x, HAUTEUR - 6), 9)
                pygame.draw.line(s, mul(c, k), (x, 6), (x, HAUTEUR - 6), 3)
        o = self.orbe
        if o:
            b = BONUS[o["type"]]
            clignote = o["age"] > 600 and (o["age"] // 6) % 2
            k = 0.35 if clignote else 1.0
            r = int(o["r"] * min(1, o["age"] / 20) * (1 + math.sin(t * 0.1) * 0.06))
            if r > 2:
                halo = lueur(r * 2, b["c"], 0.5 * k)
                s.blit(halo, (o["x"] - r * 2, o["y"] - r * 2), special_flags=pygame.BLEND_RGB_ADD)
                pygame.draw.circle(s, (8, 6, 24), (int(o["x"]), int(o["y"])), r)
                for i in range(12):          # anneau en pointillés qui tourne
                    a0 = i * math.pi / 6 + t * 0.03
                    pygame.draw.arc(s, mul(b["c"], k), (o["x"] - r, o["y"] - r, 2 * r, 2 * r), a0, a0 + 0.32, 3)
                if o["age"] >= 20:
                    self.icone_bonus(s, o["type"], o["x"], o["y"], mul(b["c"], k))
        for cote in (0, 1):
            ef = self.effets[cote]
            liste = []
            if ef["grande"]:
                liste.append(("grande", ef["grande"]))
            if ef["mini"]:
                liste.append(("mini", ef["mini"]))
            if ef["bouclier"]:
                liste.append(("bouclier", 0))
            if ef["inverse"]:
                liste.append(("inverse", ef["inverse"]))
            if ef["aimant"]:
                liste.append(("aimant", 0))
            if ef["mur"]:
                liste.append(("mur", ef["mur"]))
            if cote == 0 and self.lenteur:
                liste.append(("lente", self.lenteur))
            if cote == 0 and self.fantome:
                liste.append(("fantome", self.fantome))
            for i, (typ, reste) in enumerate(liste):
                x = 70 + i * 74 if cote == 0 else LARGEUR - 70 - i * 74
                y = HAUTEUR - 24
                c = BONUS[typ]["c"]
                fond = pygame.Rect(x - 32, y - 14, 64, 28)
                pygame.draw.rect(s, (8, 6, 24), fond)
                pygame.draw.rect(s, mul(c, 0.7), fond, 1)
                self.icone_bonus(s, typ, x - 16, y, c, 0.7)
                self.texte(s, f"{math.ceil(reste / 60)} s" if reste else "OK", self.f_mini, c, (x + 10, y), halo=False)

    def chrono(self):
        sec = self.pas_jeu // FPS
        if self.en_jeu and self.variante_jeu == "chrono":
            sec = max(0, math.ceil((DUREE_CHRONO - self.pas_jeu) / FPS))
        return f"{sec // 60:02d}:{sec % 60:02d}"

    def dessiner_hud(self, s):
        # chrono au centre
        boite = pygame.Rect(0, 0, 220, 74)
        boite.center = (FEN_L // 2, 58)
        fond = pygame.Surface(boite.size, pygame.SRCALPHA)
        fond.fill((10, 8, 30, 190))
        s.blit(fond, boite)
        pygame.draw.rect(s, (60, 64, 120), boite, 1, border_radius=12)
        self.texte(s, self.chrono(), self.f_chrono, BLANC, (boite.centerx, boite.y + 28), halo=True)
        self.texte(s, f"ÉCHANGES {self.echanges}   ·   RECORD {self.record}", self.f_mini, OR,
                   (boite.centerx, boite.y + 58), halo=False)
        # scores
        noms = ("J1", "J2") if self.en_jeu and self.mode.get("duo") else (self.pseudo or "TOI", "IA")
        if self.en_jeu and self.variante_jeu == "entrainement":
            noms = ("RÉUSSIES", "RATÉES")
        elif self.en_jeu and self.variante_jeu == "quatre":
            noms = ("TES VIES", "IA EN JEU")
        cj1 = self.cj1 if self.en_jeu else trouver(COULEURS, self.couleur)["c"]
        for i, (c, x) in enumerate(((cj1, FX + 30), (ROSE, FX + LARGEUR - 30))):
            self.texte(s, self.scores[i], self.f_hud, c, (x, 58), echelle=1 + self.saut[i] * 0.45)
            if i == 0:
                self.ecrire_col(s, noms[i], self.f_mode, GRIS, x + 40, 66, "g")
                avec_cadre = self.cadre_profil != "aucun" and noms[0] == (self.pseudo or "TOI")
                if avec_cadre:
                    c = trouver(CADRES, self.cadre_profil)["c"]
                    if self.cadre_profil == "diamant":
                        c = ((159, 243, 255), (255, 159, 243), (255, 243, 159))[(self.galaxie.temps // 40) % 3]
                    larg = self.f_mode.size(noms[0])[0]
                    r = pygame.Rect(x + 32, 52, larg + 16, 28)
                    s.blit(lueur(max(r.w, r.h) // 2 + 6, c, 0.25), (r.centerx - max(r.w, r.h) // 2 - 6, r.centery - max(r.w, r.h) // 2 - 6), special_flags=pygame.BLEND_RGB_ADD)
                    pygame.draw.rect(s, c, r, 2, border_radius=7)
            else:
                self.ecrire_col(s, noms[i], self.f_mode, GRIS, x - 40, 66, "d")

    def dessiner(self):
        m = self.monde
        m.fill((6, 4, 16))
        self.espace.dessiner(m)
        self.dessiner_terrain()

        cadre = self.cadre(self.cadre_couleur if self.en_jeu else VIOLET)
        m.blit(cadre, (FX - 40, FY - 40), special_flags=pygame.BLEND_RGB_ADD)
        if self.cadre_boost > 0.3:
            m.blit(cadre, (FX - 40, FY - 40), special_flags=pygame.BLEND_RGB_ADD)

        dx = dy = 0
        if self.secousse > 0.3:
            dx = random.uniform(-self.secousse, self.secousse)
            dy = random.uniform(-self.secousse, self.secousse)
        m.blit(self.toile, (FX + dx, FY + dy))
        self.dessiner_hud(m)
        self.texte(m, f"Gauche : {self.nom_touche(self.commandes['j1haut'])} / {self.nom_touche(self.commandes['j1bas'])}   ·   Droite : {self.nom_touche(self.commandes['j2haut'])} / {self.nom_touche(self.commandes['j2bas'])}   ·   Pause : Espace   ·   Son : M ({'activé' if self.son.actif else 'coupé'})   ·   Menu : Échap",
                   self.f_petit, GRIS, (FEN_L // 2, FY + HAUTEUR + 40), halo=False)

        self.ecran.fill((0, 0, 0))
        # toute la fenêtre tremble un peu lors d'un but
        sx = sy = 0
        if self.secousse > 4:
            sx = random.uniform(-self.secousse / 2, self.secousse / 2)
            sy = random.uniform(-self.secousse / 2, self.secousse / 2)
        self.ecran.blit(m, (sx, sy))
        pygame.display.flip()

    # ----- boucle -----
    def evenements(self):
        for e in pygame.event.get():
            if e.type == pygame.QUIT:
                pygame.quit(); sys.exit()
            if self.attente_touche and e.type == pygame.KEYDOWN:
                # réglage d'une touche dans Options
                action, self.attente_touche = self.attente_touche, None
                nom = pygame.key.name(e.key)
                if e.key == pygame.K_ESCAPE:
                    self.msg = ""
                elif e.key in (pygame.K_SPACE, pygame.K_m, pygame.K_RETURN, pygame.K_KP_ENTER, pygame.K_TAB):
                    self.msg = "Cette touche sert déjà à autre chose (pause, son, menu…). Choisis-en une autre."
                else:
                    autre = next((a for a, k in self.commandes.items() if a != action and k == nom), None)
                    if autre:
                        self.commandes[autre] = self.commandes[action]     # on échange les deux touches
                    self.commandes[action] = nom
                    self.sauver()
                    self.msg = "Touches échangées." if autre else "Touche enregistrée."
                continue
            if e.type == pygame.KEYDOWN and e.key == pygame.K_m and not (not self.en_jeu and self.vue == "profil"):
                self.son.basculer(self.en_jeu and not self.gagnant)
                self.son_actif = self.son.actif
                self.sauver()
                continue
            if not self.en_jeu:
                self.evenement_menu(e)
            else:
                if e.type == pygame.KEYDOWN:
                    if e.key == pygame.K_ESCAPE:
                        self.en_jeu = False
                        self.son.musique(False)
                        self.aller("accueil")
                    elif e.key == pygame.K_SPACE:
                        if self.gagnant:
                            self.relancer()
                        else:
                            self.pause = not self.pause
                if e.type == pygame.WINDOWFOCUSLOST and not self.gagnant:
                    self.pause = True

    def evenement_menu(self, e):
        clic = e.pos if e.type == pygame.MOUSEBUTTONDOWN and e.button == 1 else None
        if clic:
            clic = (clic[0] - FX, clic[1] - FY)
            if self.vue != "accueil" and self.bouton_retour().collidepoint(clic):
                self.aller("profil" if self.vue in ("succes", "style") else "accueil")
                return
            if self.vue == "profil" and self.bouton_succes().collidepoint(clic):
                self.aller("succes")
                return
        touche = e.key if e.type == pygame.KEYDOWN else None

        if self.vue == "accueil":
            if touche == pygame.K_ESCAPE:
                pygame.quit(); sys.exit()
            if touche in (pygame.K_LEFT, pygame.K_UP):
                self.choix_accueil = (self.choix_accueil - 1) % 3
            if touche in (pygame.K_RIGHT, pygame.K_DOWN):
                self.choix_accueil = (self.choix_accueil + 1) % 3
            if touche in (pygame.K_RETURN, pygame.K_SPACE, pygame.K_KP_ENTER):
                self.aller(("modes", "classement", "profil")[self.choix_accueil])
            if touche == pygame.K_o:
                self.aller("options")
            if touche == pygame.K_h:
                self.aller("aide")
            if clic:
                for i, r in enumerate(self.boutons_accueil()):
                    if r.collidepoint(clic):
                        self.aller(("modes", "classement", "profil")[i])
                for vue, r in zip(("options", "aide"), self.boutons_liens()):
                    if r.collidepoint(clic):
                        self.aller(vue)

        elif self.vue == "modes":
            if touche in (pygame.K_ESCAPE, pygame.K_BACKSPACE):
                self.aller("accueil")
            if touche in (pygame.K_LEFT, pygame.K_UP):
                self.choix = (self.choix - 1) % len(MODES)
            if touche in (pygame.K_RIGHT, pygame.K_DOWN):
                self.choix = (self.choix + 1) % len(MODES)
            if touche in (pygame.K_RETURN, pygame.K_SPACE, pygame.K_KP_ENTER):
                if self.variante == "tournoi":
                    self.lancer_tournoi()
                elif not (MODES[self.choix].get("duo") and self.variante in SANS_DUO):
                    self.demarrer(self.choix)
                return
            if touche == pygame.K_o:
                self.obstacles_actifs = not self.obstacles_actifs
                self.sauver()
            if touche == pygame.K_b:
                self.bonus_actifs = not self.bonus_actifs
                self.sauver()
            if touche == pygame.K_v:
                ids = [v["id"] for v in VARIANTES]
                self.variante = ids[(ids.index(self.variante) + 1) % len(ids)]
                self.sauver()
            if clic:
                for v, r in zip(VARIANTES, self.boutons_variantes()):
                    if r.collidepoint(clic):
                        self.variante = v["id"]
                        self.sauver()
                if self.bouton_bonus().collidepoint(clic):
                    self.bonus_actifs = not self.bonus_actifs
                    self.sauver()
                if self.bouton_obstacles().collidepoint(clic):
                    self.obstacles_actifs = not self.obstacles_actifs
                    self.sauver()
                if self.variante == "tournoi":
                    if self.bouton_lancer_tournoi().collidepoint(clic):
                        self.lancer_tournoi()
                    return
                for i, r in enumerate(self.boutons_menu()):
                    if r.collidepoint(clic) and not (MODES[i].get("duo") and self.variante in SANS_DUO):
                        self.demarrer(i)

        elif self.vue == "classement":
            if touche in (pygame.K_ESCAPE, pygame.K_BACKSPACE, pygame.K_RETURN, pygame.K_KP_ENTER):
                self.aller("accueil")
            if touche in (pygame.K_LEFT, pygame.K_RIGHT):
                k = ONGLETS.index(self.onglet) + (1 if touche == pygame.K_RIGHT else -1)
                self.onglet = ONGLETS[k % len(ONGLETS)]
            if clic:
                for o, r in zip(ONGLETS, self.onglets_classement()):
                    if r.collidepoint(clic):
                        self.onglet = o

        elif self.vue == "succes":
            if touche in (pygame.K_ESCAPE, pygame.K_BACKSPACE, pygame.K_RETURN, pygame.K_KP_ENTER):
                self.aller("profil")

        elif self.vue == "profil":
            if e.type == pygame.TEXTINPUT:
                for car in e.text:
                    if len(self.saisie) < 16 and (car.isalnum() or car in " _-."):
                        self.saisie += car
            if touche == pygame.K_BACKSPACE:
                self.saisie = self.saisie[:-1]
            if touche in (pygame.K_RETURN, pygame.K_KP_ENTER):
                self.valider_pseudo()
            if touche == pygame.K_ESCAPE:
                self.aller("accueil")
            if clic and self.bouton_enregistrer().collidepoint(clic):
                self.valider_pseudo()
            if clic and self.bouton_perso().collidepoint(clic):
                self.aller("style")

        elif self.vue == "style":
            if touche in (pygame.K_ESCAPE, pygame.K_BACKSPACE):
                self.aller("profil")
            if clic:
                st = self.mes_stats()
                for ligne, (titre, cle, liste) in enumerate(self.lignes_style()):
                    for item, r in zip(liste, self.pastilles_style(ligne, len(liste))):
                        if r.collidepoint(clic):
                            ok, condition = self.debloque(item, st)
                            if ok:
                                setattr(self, cle, item["id"])
                                self.son.jouer("bonus")
                                self.sauver()
                                self.msg = ""
                            else:
                                self.msg = f"{item['nom']} se débloque : {condition}."

        elif self.vue == "options":
            if touche in (pygame.K_ESCAPE, pygame.K_BACKSPACE):
                self.aller("accueil")
            if clic:
                for a, r in self.boutons_options().items():
                    if r.collidepoint(clic):
                        self.attente_touche = a
                        self.msg = "Appuie sur la nouvelle touche (Échap pour annuler)."
                for k in range(2):
                    y = 316 + k * 50
                    for r, pas in ((pygame.Rect(LARGEUR // 2 + 40, y - 16, 32, 32), -10), (pygame.Rect(LARGEUR // 2 + 208, y - 16, 32, 32), 10)):
                        if r.collidepoint(clic):
                            if k == 0:
                                self.vol_musique = max(0, min(100, self.vol_musique + pas))
                            else:
                                self.vol_effets = max(0, min(100, self.vol_effets + pas))
                            self.son.regler_volumes(self.vol_musique, self.vol_effets)
                            if k == 1:
                                self.son.jouer("frappe1")
                            self.sauver()
                if pygame.Rect(LARGEUR // 2 - 150, 430, 300, 40).collidepoint(clic):
                    self.commandes = dict(COMMANDES_DEF)
                    self.sauver()
                    self.msg = "Touches remises par défaut."

        elif self.vue == "aide":
            if touche in (pygame.K_ESCAPE, pygame.K_BACKSPACE, pygame.K_RETURN):
                self.aller("accueil")
            if touche in (pygame.K_LEFT, pygame.K_RIGHT):
                self.page_aide = (self.page_aide + (1 if touche == pygame.K_RIGHT else -1)) % 3
            if clic:
                self.page_aide = (self.page_aide + 1) % 3


    def lancer(self):
        while True:
            self.evenements()
            self.mettre_a_jour()
            self.dessiner()
            self.horloge.tick(FPS)


if __name__ == "__main__":
    Jeu().lancer()
