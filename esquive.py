# -*- coding: utf-8 -*-
"""
Esquive cosmique, version Python avec pygame.

Installation :  pip install pygame
Lancement    :  python esquive.py

Menus     : flèches + Entrée (ou clic) pour choisir, Échap pour revenir
En jeu    : Z Q S D (ou flèches) pour bouger, Espace = ruée,
            P ou Échap = pause, M = couper le son
Le vaisseau ne se contrôle jamais à la souris.
Le profil est enregistré dans esquive.json, à côté du jeu.
"""
import array
import datetime
import json
import math
import os
import random
import sys

import pygame

W, H = 900, 600
FPS = 60
DUREE_ZONE = 30 * 60
FICHIER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "esquive.json")

FOND = (5, 4, 13)
CYAN = (70, 242, 255)
ROSE = (255, 79, 184)
OR = (255, 209, 102)
VERT = (93, 255, 155)
BLANC = (238, 240, 255)
DOUX = (163, 167, 207)
PANNEAU = (14, 11, 36)
TRAIT = (60, 56, 110)
ROUGE = (255, 90, 130)
ORANGE = (255, 138, 61)
VIOLET = (178, 140, 255)

ZONES = [
    dict(nom="NÉBULEUSE D'ORION", boss="GARDIEN D'ORION", decor="galaxie", c1=(120, 60, 255), c2=(40, 160, 255), roche=(150, 135, 200)),
    dict(nom="CEINTURE DE ROCHES", boss="BROYEUR DE ROCHES", decor="planete", c1=(255, 140, 50), c2=(180, 60, 120), roche=(190, 140, 110)),
    dict(nom="TEMPÊTE SOLAIRE", boss="SOLEIL NOIR", decor="soleil", c1=(255, 80, 60), c2=(255, 200, 60), roche=(210, 110, 80)),
    dict(nom="ABYSSES GLACÉES", boss="SENTINELLE DE GLACE", decor="aurore", c1=(40, 220, 255), c2=(60, 255, 170), roche=(140, 190, 220)),
    dict(nom="CŒUR DU VIDE", boss="L'ŒIL DU VIDE", decor="vortex", c1=(255, 60, 200), c2=(120, 40, 255), roche=(190, 120, 200)),
]
MODES = {
    "classique": dict(nom="CLASSIQUE", desc="3 vies, zones et boss", c=CYAN, vies=3, mult=1, boss=True, rang=True),
    "chrono": dict(nom="CONTRE LA MONTRE", desc="2 minutes chrono", c=OR, vies=99, mult=1, duree=120 * 60, rang=True),
    "unevie": dict(nom="UNE VIE", desc="Aucune seconde chance, x2", c=ROSE, vies=1, mult=2, boss=True, rang=True),
    "jour": dict(nom="DÉFI DU JOUR", desc="La même partie pour tous", c=VERT, vies=3, mult=1, boss=True, rang=True),
    "rafale": dict(nom="RAFALE DE BOSS", desc="Que des boss, à la suite", c=ORANGE, vies=3, mult=1, boss=True, rafale=True, rang=True),
    "miroir": dict(nom="MIROIR", desc="Commandes parfois inversées", c=(201, 195, 255), vies=3, mult=1.5, boss=True, miroir=True, rang=True),
    "zen": dict(nom="ZEN", desc="Rien ne te détruit", c=(124, 247, 201), vies=99, mult=1, zen=True),
    "entrainement": dict(nom="ENTRAÎNEMENT", desc="Le boss de ton choix", c=DOUX, vies=99, mult=1, boss=True, entrainement=True),
}
ORDRE_MODES = list(MODES)
VAISSEAUX = [
    dict(id="eclair", nom="ÉCLAIR", c=CYAN, desc="Équilibré", vitesse=1, rayon=9, ruee=120, duree_ruee=14, record=0),
    dict(id="faucon", nom="FAUCON", c=VERT, desc="Plus rapide", vitesse=1.15, rayon=9, ruee=120, duree_ruee=14, record=10000),
    dict(id="ombre", nom="OMBRE", c=VIOLET, desc="Plus petit", vitesse=1.05, rayon=7, ruee=120, duree_ruee=14, record=25000),
    dict(id="phenix", nom="PHÉNIX", c=OR, desc="Ruée rapide", vitesse=1.1, rayon=8, ruee=70, duree_ruee=14, record=50000),
    dict(id="spectre", nom="SPECTRE", c=(201, 195, 255), desc="Ruée plus longue", vitesse=1.08, rayon=8, ruee=110, duree_ruee=26, succes=5),
    dict(id="nova", nom="NOVA", c=ORANGE, desc="Bouclier à chaque vie", vitesse=1.1, rayon=8, ruee=100, duree_ruee=16, bouclier=True, succes=10),
]
COULEURS = [dict(id="origine", nom="D'origine", niveau=0), dict(id="rose", nom="Rose", c=ROSE, niveau=1), dict(id="or", nom="Or", c=OR, niveau=2),
            dict(id="vert", nom="Vert", c=VERT, niveau=3), dict(id="blanc", nom="Blanc", c=(244, 246, 255), niveau=4),
            dict(id="arcenciel", nom="Arc-en-ciel", arc=True, niveau=5)]
TRAINEES = [dict(id="classique", nom="Flamme", c=(255, 180, 107), succes=0), dict(id="plasma", nom="Plasma", c=CYAN, succes=2),
            dict(id="etincelles", nom="Étincelles", c=OR, succes=4), dict(id="arcenciel", nom="Arc-en-ciel", arc=True, succes=8)]
TITRES = [dict(id="recrue", nom="Aucun"), dict(id="froleur", nom="Frôleur", succes="froleur"), dict(id="chasseur", nom="Chasseur de boss", succes="boss1"),
          dict(id="cassecou", nom="Casse-cou", succes="cassecou"), dict(id="explorateur", nom="Explorateur du vide", succes="zone5"),
          dict(id="nettoyeur", nom="Nettoyeur", succes="nettoyeur"), dict(id="zen", nom="Maître zen", succes="zen"),
          dict(id="fidele", nom="Pilote fidèle", succes="missions10"), dict(id="legende", nom="Légende des étoiles", succes="score100"),
          dict(id="vainqueur", nom="Vainqueur du Vide", succes="vainqueur"), dict(id="mystere", nom="Pilote mystère", succes="kamikaze")]
CADRES = [dict(id="aucun", nom="Aucun", niveau=0), dict(id="bronze", nom="Bronze", c=(227, 161, 115), niveau=1),
          dict(id="argent", nom="Argent", c=(212, 219, 239), niveau=2), dict(id="or", nom="Or", c=OR, niveau=3),
          dict(id="neon", nom="Néon", c=CYAN, niveau=4), dict(id="cosmique", nom="Cosmique", c=ROSE, succes="vainqueur")]
NIVEAUX = [("CADET", 0), ("PILOTE", 300), ("AS", 800), ("COMMANDANT", 1600), ("AMIRAL", 3000), ("LÉGENDE", 5000)]
BONUS = {
    "bouclier": dict(nom="BOUCLIER", c=CYAN, l="B", desc="Absorbe un choc."),
    "ralenti": dict(nom="RALENTI", c=(157, 123, 255), l="R", duree=300, desc="Le temps ralentit 5 s."),
    "aimant": dict(nom="AIMANT", c=OR, l="A", duree=480, desc="Les étoiles viennent à toi 8 s."),
    "laser": dict(nom="LASER", c=ROSE, l="L", duree=360, desc="Tir automatique 6 s."),
    "vie": dict(nom="VIE EN PLUS", c=VERT, l="+1", desc="Une vie en plus (5 max)."),
    "bombe": dict(nom="BOMBE", c=ORANGE, l="X", desc="Nettoie l'écran, frappe le boss."),
    "double": dict(nom="DOUBLE SCORE", c=(255, 255, 255), l="x2", duree=480, desc="Points doublés 8 s."),
    "mini": dict(nom="MINI-VAISSEAU", c=(124, 247, 201), l="m", duree=480, desc="Ton vaisseau rétrécit 8 s."),
    "tele": dict(nom="TÉLÉPORTATION", c=(201, 195, 255), l="T", duree=480, desc="La ruée te téléporte 8 s."),
}
AMELIO = [
    dict(id="ruee", nom="RÉACTEUR", desc="Ruée rechargée 15 % plus vite par niveau"),
    dict(id="bouclier", nom="BOUCLIER", desc=["Un bouclier au départ", "Un bouclier à chaque boss", "Un bouclier à chaque zone"]),
    dict(id="batterie", nom="BATTERIE", desc="Bonus 25 % plus longs par niveau"),
    dict(id="radar", nom="RADAR", desc="Bonus 15 % plus fréquents par niveau"),
    dict(id="combo", nom="STABILISATEUR", desc="Combo 25 % plus long par niveau"),
]
COUTS = [150, 400, 900]


def fmt(n):
    return "{:,}".format(int(round(n))).replace(",", " ")


MISSIONS = [
    dict(id="froles", t=lambda n: "Frôler %d obstacles" % n, n=30, cle="froles"),
    dict(id="etoiles", t=lambda n: "Ramasser %d étoiles" % n, n=80, cle="etoiles"),
    dict(id="boss", t=lambda n: "Vaincre %d boss" % n, n=2, cle="boss"),
    dict(id="zone", t=lambda n: "Atteindre la zone %d" % n, n=3, cle="zone", max=True),
    dict(id="score", t=lambda n: "Faire %s points en une partie" % fmt(n), n=10000, cle="score", max=True),
    dict(id="parties", t=lambda n: "Jouer %d parties" % n, n=3, cle="parties"),
    dict(id="ruees", t=lambda n: "Utiliser %d ruées" % n, n=25, cle="ruees"),
    dict(id="bonus", t=lambda n: "Ramasser %d bonus" % n, n=6, cle="bonus"),
    dict(id="ennemis", t=lambda n: "Détruire %d ennemis au laser" % n, n=8, cle="ennemis"),
    dict(id="combo", t=lambda n: "Atteindre un combo x%d" % n, n=4, cle="multMax", max=True),
    dict(id="unevie", t=lambda n: "Jouer une partie en mode Une vie", n=1, cle="unevie"),
    dict(id="rafale", t=lambda n: "Jouer une partie en Rafale de boss", n=1, cle="rafale"),
]
SUCCES = [
    ("premiere", "Premier décollage", "Jouer ta première partie", lambda r, p: True, False),
    ("froleur", "Frôleur", "20 frôlés en une partie", lambda r, p: r["froles"] >= 20, False),
    ("cassecou", "Casse-cou", "50 frôlés en une partie", lambda r, p: r["froles"] >= 50, False),
    ("zone3", "Explorateur", "Atteindre la zone 3", lambda r, p: r["zone"] >= 3, False),
    ("zone5", "Cœur du vide", "Atteindre la zone 5", lambda r, p: r["zone"] >= 5, False),
    ("combo5", "Combo stellaire", "Atteindre un combo x5", lambda r, p: r["multMax"] >= 5, False),
    ("intouchable", "Intouchable", "3 minutes sans être touché", lambda r, p: r["sansChoc"] >= 180 * 60, False),
    ("boss1", "Chasseur de boss", "Vaincre un boss", lambda r, p: r["boss"] >= 1, False),
    ("boss3", "Fléau des boss", "Vaincre 3 boss en une partie", lambda r, p: r["boss"] >= 3, False),
    ("vainqueur", "Vainqueur du Vide", "Vaincre le boss final", lambda r, p: r["final"], False),
    ("score25", "As du pilotage", "25 000 points en une partie", lambda r, p: r["score"] >= 25000, False),
    ("score100", "Légende des étoiles", "100 000 points en une partie", lambda r, p: r["score"] >= 100000, False),
    ("sansfilet", "Sans filet", "Zone 3 en mode Une vie", lambda r, p: r["mode"] == "unevie" and r["zone"] >= 3, False),
    ("chrono", "Sprinteur", "15 000 points en Contre la montre", lambda r, p: r["mode"] == "chrono" and r["score"] >= 15000, False),
    ("rafale3", "Marathon de boss", "3 boss en Rafale de boss", lambda r, p: r["mode"] == "rafale" and r["boss"] >= 3, False),
    ("miroir", "Tête à l'envers", "Zone 3 en mode Miroir", lambda r, p: r["mode"] == "miroir" and r["zone"] >= 3, False),
    ("zen", "Maître zen", "150 étoiles en une partie Zen", lambda r, p: r["mode"] == "zen" and r["etoiles"] >= 150, False),
    ("quotidien", "Rendez-vous quotidien", "Jouer un défi du jour", lambda r, p: r["mode"] == "jour", False),
    ("bombe", "Table rase", "Utiliser une bombe", lambda r, p: r["bombes"] >= 1, False),
    ("nettoyeur", "Nettoyeur", "10 ennemis au laser en une partie", lambda r, p: r["ennemis"] >= 10, False),
    ("noir", "Vision nocturne", "Zone sombre sans être touché", lambda r, p: r["noirOk"], False),
    ("etoiles500", "Collectionneur", "500 étoiles au total", lambda r, p: p["stats"]["etoiles"] >= 500, False),
    ("habitue", "Habitué", "Jouer 25 parties", lambda r, p: p["stats"]["parties"] >= 25, False),
    ("missions10", "Pilote fidèle", "Accomplir 10 missions", lambda r, p: p["stats"]["missions"] >= 10, False),
    ("mecano", "Mécanicien", "Une amélioration au maximum", lambda r, p: any(n >= 3 for n in p["amelio"].values()), False),
    ("flotte", "Flotte complète", "Débloquer les 6 vaisseaux", lambda r, p: all(debloque(v, p) for v in VAISSEAUX), False),
    ("kamikaze", "Décollage raté", "Perdre une vie dans les 5 premières secondes", lambda r, p: r["chocRapide"], True),
    ("pacifiste", "Sans les mains", "Zone 3 sans jamais utiliser la ruée", lambda r, p: r["zone"] >= 3 and r["ruees"] == 0 and r["mode"] != "zen", True),
    ("horizon", "Horizon des événements", "Frôler le cœur d'un trou noir", lambda r, p: r["horizon"], True),
]
NOMS_SUCCES = {s[0]: s for s in SUCCES}


# ---------------- outils ----------------
def mul(c, k):
    return tuple(max(0, min(255, int(v * k))) for v in c[:3])


def melange(a, b, k):
    return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))


def arc_en_ciel(t):
    c = pygame.Color(0)
    c.hsva = (t % 360, 70, 100, 100)
    return (c.r, c.g, c.b)


def aujourdhui():
    return datetime.date.today().isoformat()


def niveau(xp):
    i = 0
    while i + 1 < len(NIVEAUX) and xp >= NIVEAUX[i + 1][1]:
        i += 1
    return i, NIVEAUX[i][0], NIVEAUX[i][1], (NIVEAUX[i + 1][1] if i + 1 < len(NIVEAUX) else None)


def meilleur_record(p):
    return max([0] + list(p["records"].values()) + [p["jour"].get("score", 0)])


def debloque(v, p):
    if "record" in v:
        return meilleur_record(p) >= v["record"]
    return len(p["succes"]) >= v["succes"]


def profil_vierge():
    return dict(pseudo="", xp=0, poussiere=0, records=dict(classique=0, chrono=0, unevie=0, rafale=0, miroir=0), jour=dict(date="", score=0),
                stats=dict(parties=0, etoiles=0, froles=0, boss=0, comboMax=1, zoneMax=1, temps=0, missions=0, ennemis=0), succes=[],
                amelio=dict(ruee=0, bouclier=0, batterie=0, radar=0, combo=0), missions=dict(date="", liste=[]),
                vaisseau="eclair", couleur="origine", trainee="classique", titre="recrue", cadre="aucun",
                historique=[], touches=dict(haut="z", bas="s", gauche="q", droite="d", ruee="space"), volumes=[70, 80], son=True)


def charger_profil():
    p = profil_vierge()
    try:
        with open(FICHIER, encoding="utf-8") as f:
            d = json.load(f)
        for k, v in d.items():
            if k in p and isinstance(p[k], dict) and isinstance(v, dict):
                p[k].update(v)
            elif k in p:
                p[k] = v
    except (OSError, ValueError):
        pass
    return p


def lueur(rayon, couleur, intensite=1.0):
    s = pygame.Surface((rayon * 2, rayon * 2), 0, 32)
    s.fill((0, 0, 0))
    for r in range(rayon, 0, -1):
        k = min(1.0, intensite * (1 - r / rayon) ** 2)
        pygame.draw.circle(s, mul(couleur, k), (rayon, rayon), r)
    return s


# ---------------- son (synthétisé, aucun fichier) ----------------
class Son:
    TAUX = 22050

    def __init__(self, actif, volumes):
        self.actif = actif
        self.sons = {}
        self.canal = None
        self.ok = False
        self.vol_mus, self.vol_eff = volumes[0] / 100, volumes[1] / 100
        try:
            pygame.mixer.init(self.TAUX, -16, 1, 512)
            self.ok = True
        except pygame.error:
            return
        o, s = self.onde, self.suite
        for k in range(13):
            self.sons["etoile%d" % k] = o([880 * 1.06 ** k], 0.09, "triangle", 0.25)
        self.sons["frole"] = o([1500], 0.06, "sinus", 0.18, 1.4)
        self.sons["ruee"] = self.vers_son(self.bruit(0.25, 0.3))
        self.sons["tele"] = o([1800], 0.14, "sinus", 0.25, 0.3)
        self.sons["bonus"] = s([523, 659, 784, 1047], 0.1, 0.05, "triangle", 0.25)
        self.sons["choc"] = self.vers_son(self.mix(self.bruit(0.7, 0.5), self.brut([180], 0.6, "scie", 0.2, 0.2)))
        self.sons["bouclier"] = o([700], 0.3, "sinus", 0.35, 0.4)
        self.sons["laser"] = o([1200], 0.05, "carre", 0.08, 0.5)
        self.sons["boum"] = self.vers_son(self.bruit(0.25, 0.3))
        self.sons["bombe"] = self.vers_son(self.mix(self.bruit(1.2, 0.6), self.brut([90], 1.0, "scie", 0.25, 0.3)))
        self.sons["zone"] = o([220, 330], 0.8, "triangle", 0.12, 4)
        self.sons["alerte"] = o([880], 0.07, "carre", 0.1)
        self.sons["miroir"] = o([500], 0.3, "triangle", 0.2, 2)
        self.sons["tir"] = o([420], 0.06, "carre", 0.06, 0.6)
        self.sons["boss"] = self.vers_son(self.mix(self.bruit(1.0, 0.3), self.brut([70], 1.2, "scie", 0.3, 1.6)))
        self.sons["bossmort"] = self.vers_son(self.mix(self.bruit(1.4, 0.6), self.brut_suite([262, 330, 392, 523, 659], 0.25, 0.1, "carre", 0.15, 0.3)))
        self.sons["victoire"] = s([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.22, 0.13, "carre", 0.15)
        self.sons["achat"] = s([784, 988, 1319], 0.12, 0.06, "triangle", 0.25)
        self.sons["fin"] = s([392, 330, 262, 196], 0.3, 0.18, "triangle", 0.25)
        self.sons["record"] = s([523, 659, 784, 1047, 1319], 0.2, 0.1, "carre", 0.15)
        # deux musiques en boucle : une rythmée et une douce pour le mode Zen
        gamme = [(110, 130.8, 164.8), (98, 123.5, 146.8), (87.3, 110, 130.8), (98, 123.5, 155.6)]
        for nom, pas, doux in (("musique", 0.125, False), ("musique_zen", 0.19, True)):
            buf = [0.0] * int(self.TAUX * pas * 64)
            for k in range(64):
                acc, i, d = gamme[(k // 16) % 4], k % 16, int(k * pas * self.TAUX)
                if doux:
                    if i % 4 == 0:
                        self.ajouter(buf, d, acc[0], 0.9, "sinus", 0.1)
                    self.ajouter(buf, d, acc[i % 3] * 4, 0.4, "sinus", 0.03)
                else:
                    if i % 2 == 0:
                        self.ajouter(buf, d, acc[0] / 2, 0.16, "scie", 0.08)
                    self.ajouter(buf, d, acc[i % 3] * (4 if i % 8 < 4 else 8), 0.12, "triangle", 0.04)
            self.sons[nom] = self.vers_son(buf)
        self.regler_volumes(*volumes)

    def forme(self, nom, phase):
        if nom == "sinus":
            return math.sin(2 * math.pi * phase)
        if nom == "carre":
            return 1.0 if phase % 1 < 0.5 else -1.0
        if nom == "triangle":
            return 4 * abs(phase % 1 - 0.5) - 1
        return 2 * (phase % 1) - 1

    def ajouter(self, buf, debut, freq, duree, forme, vol, glisse=0):
        n = int(self.TAUX * duree)
        phase = 0.0
        for i in range(n):
            if debut + i >= len(buf):
                break
            f = freq * (glisse ** (i / n)) if glisse else freq
            phase += f / self.TAUX
            buf[debut + i] += self.forme(forme, phase) * vol * (1 - i / n) ** 2

    def brut(self, freqs, duree, forme, vol, glisse=0):
        buf = [0.0] * int(self.TAUX * duree)
        for f in freqs:
            self.ajouter(buf, 0, f, duree, forme, vol, glisse)
        return buf

    def brut_suite(self, freqs, duree, ecart, forme, vol, delai=0.0):
        buf = [0.0] * int(self.TAUX * (delai + ecart * len(freqs) + duree))
        for k, f in enumerate(freqs):
            self.ajouter(buf, int((delai + k * ecart) * self.TAUX), f, duree, forme, vol)
        return buf

    def onde(self, freqs, duree, forme, vol, glisse=0):
        return self.vers_son(self.brut(freqs, duree, forme, vol, glisse))

    def suite(self, freqs, duree, ecart, forme, vol):
        return self.vers_son(self.brut_suite(freqs, duree, ecart, forme, vol))

    def bruit(self, duree, vol):
        n = int(self.TAUX * duree)
        buf, dernier = [], 0.0
        for i in range(n):
            dernier = dernier * 0.85 + random.uniform(-1, 1) * 0.15
            buf.append(dernier * vol * 3 * (1 - i / n))
        return buf

    @staticmethod
    def mix(a, b):
        n = max(len(a), len(b))
        return [(a[i] if i < len(a) else 0) + (b[i] if i < len(b) else 0) for i in range(n)]

    def vers_son(self, buf):
        donnees = array.array("h", (int(max(-1.0, min(1.0, v)) * 32767) for v in buf))
        return pygame.mixer.Sound(buffer=donnees.tobytes())

    def jouer(self, nom):
        if self.ok and self.actif and nom in self.sons:
            self.sons[nom].play()

    def regler_volumes(self, musique, effets):
        self.vol_mus, self.vol_eff = musique / 100, effets / 100
        if not self.ok:
            return
        for nom, son in self.sons.items():
            if not nom.startswith("musique"):
                son.set_volume(self.vol_eff)
        if self.canal:
            self.canal.set_volume(self.vol_mus)

    def musique(self, on, zen=False):
        if not self.ok:
            return
        if self.canal:
            self.canal.stop()
            self.canal = None
        if on and self.actif:
            self.canal = self.sons["musique_zen" if zen else "musique"].play(loops=-1)
            if self.canal:
                self.canal.set_volume(self.vol_mus)

    def basculer(self, en_jeu, zen=False):
        self.actif = not self.actif
        if not self.actif:
            if self.ok:
                pygame.mixer.stop()
            self.canal = None
        elif en_jeu:
            self.musique(True, zen)


# ---------------- bouton de menu ----------------
class Bouton:
    def __init__(self, rect, texte, action, sous="", couleur=CYAN, choisi=False, actif=True, petit=False):
        self.rect = pygame.Rect(rect)
        self.texte, self.action, self.sous = texte, action, sous
        self.couleur, self.choisi, self.actif, self.petit = couleur, choisi, actif, petit
        self.aide = ""


# ---------------- le jeu ----------------
class Jeu:
    def __init__(self):
        pygame.init()
        pygame.display.set_caption("Esquive cosmique")
        self.ecran = pygame.display.set_mode((W, H))
        self.horloge = pygame.time.Clock()
        f = pygame.font.Font
        self.p_titre = f(None, 84)
        self.p_grand = f(None, 52)
        self.p_moyen = f(None, 32)
        self.p_normal = f(None, 24)
        self.p_petit = f(None, 20)
        self.P = charger_profil()
        self.son = Son(self.P["son"], self.P["volumes"])
        self.halos = {}
        self.lueurs = {}
        self.decors = {}
        self.couches = [[[random.uniform(0, W), random.uniform(0, H), v, random.uniform(0, 6)] for _ in range(n)]
                        for v, n in ((0.25, 110), (0.6, 60), (1.2, 28))]
        self.couleurA, self.couleurB = ZONES[0]["c1"], ZONES[0]["c2"]
        self.calque = pygame.Surface((W, H), 0, 32)
        self.nuit = self.faire_nuit()
        self.vue = "accueil"
        self.focus = 0
        self.boutons = []
        self.etat = "menu"
        self.mode_choisi = "classique"
        self.boss_choisi = 0
        self.onglet = "classique"
        self.attente_touche = None
        self.message = ""
        self.saisie = self.P["pseudo"]
        self.page_aide = 0
        self.temps = 0
        self.zone = 0
        self.tZone = 0
        self.decor_prec, self.trans = -1, 1.0
        self.secousse = 0.0
        self.flash, self.flashC = 0.0, (255, 255, 255)
        self.particules, self.textes = [], []
        self.J = None
        self.fin_info = None

    # ----- profil -----
    def sauver(self):
        try:
            with open(FICHIER, "w", encoding="utf-8") as f:
                json.dump(self.P, f, ensure_ascii=False, indent=1)
        except OSError:
            self.message = "Impossible d'enregistrer le profil."

    def missions_du_jour(self):
        m = self.P["missions"]
        if m.get("date") != aujourdhui() or len(m.get("liste", [])) != 3:
            r = random.Random("missions-" + aujourdhui())
            pool = [x["id"] for x in MISSIONS]
            liste = []
            while len(liste) < 3:
                i = r.randrange(len(pool))
                liste.append(dict(id=pool.pop(i), prog=0, fait=False))
            self.P["missions"] = dict(date=aujourdhui(), liste=liste)
        return self.P["missions"]["liste"]

    def vaisseau_actuel(self):
        for v in VAISSEAUX:
            if v["id"] == self.P["vaisseau"] and debloque(v, self.P):
                return v
        return VAISSEAUX[0]

    def couleur_vaisseau(self, v):
        c = next((x for x in COULEURS if x["id"] == self.P["couleur"]), COULEURS[0])
        if c.get("arc"):
            return arc_en_ciel(self.temps * 3)
        return c.get("c", v["c"])

    # ----- hasard (celui du défi du jour est le même pour tous) -----
    def A(self, a, b):
        return self.alea.uniform(a, b)

    def AC(self, t):
        return t[int(self.alea.random() * len(t))]

    # ----- commandes -----
    def touche(self, action, etat):
        k = self.P["touches"].get(action, "")
        alias = dict(haut=["up", "w"], bas=["down"], gauche=["left", "a"], droite=["right"], ruee=[])[action]
        for nom in [k] + alias:
            try:
                if etat[pygame.key.key_code(nom)]:
                    return True
            except (ValueError, IndexError):
                pass
        return False

    def directions(self):
        e = pygame.key.get_pressed()
        dx = (1 if self.touche("droite", e) else 0) - (1 if self.touche("gauche", e) else 0)
        dy = (1 if self.touche("bas", e) else 0) - (1 if self.touche("haut", e) else 0)
        if self.miroir["actif"] > 0:
            return -dx, -dy
        return dx, dy

    # ----- partie -----
    def nouvelle_partie(self):
        self.mode = self.mode_choisi
        self.M = MODES[self.mode]
        self.alea = random.Random("esquive-" + aujourdhui()) if self.mode == "jour" else random.Random()
        self.U = dict(ruee=0, bouclier=0, batterie=0, radar=0, combo=0) if self.mode == "jour" else self.P["amelio"]
        v = self.vaisseau_actuel()
        self.J = dict(x=160.0, y=H / 2, vx=0.0, vy=0.0, vies=self.M["vies"], inv=90, bouclier=v.get("bouclier", False) or self.U["bouclier"] >= 1,
                      ruee=0, recharge=0, v=v, angle=0.0, dernier_choc=0)
        self.objets, self.etoiles, self.bonus_sol, self.tirs = [], [], [], []
        self.particules, self.textes, self.alertes, self.balles, self.rayons = [], [], [], [], []
        self.tJeu = self.tZone = self.score = self.combo = self.tCombo = 0
        self.secousse = self.flash = 0.0
        self.ralenti_mort = 0
        self.eff = dict(ralenti=0, aimant=0, laser=0, double=0, mini=0, tele=0)
        self.eff_max = dict(self.eff)
        self.zone, self.banniere, self.boss, self.phase, self.evenement = 0, 150, None, "zone", None
        self.decor_prec, self.trans = -1, 1.0
        self.miroir = dict(actif=0, alerte=0, prochain=int(self.A(500, 700)))
        if self.M.get("entrainement") or self.M.get("rafale"):
            self.zone = self.boss_choisi if self.M.get("entrainement") else 0
            self.tZone = DUREE_ZONE - 150
        self.couleurA, self.couleurB = ZONES[self.zone]["c1"], ZONES[self.zone]["c2"]
        self.prochain = dict(roche=40, comete=600, essaim=900, etoile=60, bonus=480, mine=900, chasseur=700, trou=1000)
        self.stats = dict(etoiles=0, froles=0, boss=0, multMax=1, sansChoc=0, chocs=0, ruees=0, bonus=0, ennemis=0, bombes=0,
                          final=False, noirOk=False, horizon=False, chocRapide=False, courbe=[0], marques=[])
        self.etat = "jeu"
        self.son.musique(True, self.M.get("zen", False))
        self.son.jouer("zone")

    def rayon_joueur(self):
        return self.J["v"]["rayon"] * (0.55 if self.eff["mini"] > 0 else 1)

    def temps_combo(self):
        return int(120 * (1 + 0.25 * self.U["combo"]))

    def recharge_ruee(self):
        return 25 if self.eff["tele"] > 0 else int(self.J["v"]["ruee"] * (1 - 0.15 * self.U["ruee"]))

    def changer_zone(self, n):
        self.decor_prec, self.trans = self.zone % 5, 0.0
        self.zone, self.tZone, self.banniere, self.evenement = n, 0, 150, None
        self.son.jouer("zone")
        if self.U["bouclier"] >= 3:
            self.J["bouclier"] = True

    def ruee(self):
        J = self.J
        if J["recharge"] > 0:
            return
        dx, dy = self.directions()
        if not dx and not dy:
            dx = 1
        d = math.hypot(dx, dy)
        self.stats["ruees"] += 1
        if self.eff["tele"] > 0:
            self.exploser(J["x"], J["y"], (201, 195, 255), 16)
            J["x"] = max(20, min(W - 20, J["x"] + dx / d * 170))
            J["y"] = max(20, min(H - 20, J["y"] + dy / d * 170))
            self.exploser(J["x"], J["y"], BLANC, 16)
            J["inv"] = max(J["inv"], 20)
            J["recharge"] = self.recharge_ruee()
            self.son.jouer("tele")
            return
        J["vx"], J["vy"] = dx / d * 17, dy / d * 17
        J["ruee"], J["recharge"] = J["v"]["duree_ruee"], self.recharge_ruee()
        for _ in range(18):
            self.particules.append([J["x"], J["y"], random.uniform(-2, 2) - dx * 3, random.uniform(-2, 2) - dy * 3, 1.0, 0.04, self.couleur_vaisseau(J["v"]), random.uniform(2, 4)])
        self.son.jouer("ruee")

    def exploser(self, x, y, c, n, f=1.0):
        for _ in range(n):
            a, v = random.uniform(0, 6.28), random.uniform(1, 6) * f
            self.particules.append([x, y, math.cos(a) * v, math.sin(a) * v, 1.0, random.uniform(0.015, 0.035), c, random.uniform(1.5, 4)])

    def texte_flottant(self, t, x, y, c, taille=22):
        self.textes.append([t, x, y, c, 1.0, taille])

    def gagner(self, pts, x=None, y=None, c=OR):
        if self.M.get("entrainement"):
            return
        p = int(round(pts * self.M["mult"] * (2 if self.eff["double"] > 0 else 1)))
        self.score += p
        if x is not None:
            self.texte_flottant("+" + fmt(p), x, y, c, 18)

    def niveau_diff(self):
        return self.zone + self.tZone / (DUREE_ZONE * 1.5)

    def nouvelle_roche(self, y=None, taille=None, vitesse=None):
        r = taille or self.AC([14, 18, 24, 30, 38])
        tempete = self.evenement and self.evenement["type"] == "tempete"
        forme = [(i / 11 * 6.283, self.A(0.74, 1.08)) for i in range(11)]
        crateres = [(self.A(0, 6.28), self.A(0.15, 0.5), self.A(0.14, 0.24)) for _ in range(3 if r > 20 else 1)]
        vx = -(vitesse or self.A(2.4, 4.4) * (1 + self.niveau_diff() * 0.12) * (1.3 if tempete else 1))
        self.objets.append(dict(type="roche", x=W + r + 10, y=y if y is not None else self.A(20, H - 20), r=r, vx=vx,
                                vy=self.A(-0.6, 0.6) * (2.5 if tempete else 1), rot=self.A(0, 6.28), vr=self.A(-0.03, 0.03),
                                forme=forme, crateres=crateres, frole=False))

    def apparitions(self):
        M, n = self.M, self.niveau_diff()
        calme = self.phase == "boss" or M.get("rafale") or M.get("entrainement")
        zen = 1.6 if M.get("zen") else 1
        tempete = 2.6 if self.evenement and self.evenement["type"] == "tempete" else 1
        p = self.prochain
        for k in p:
            p[k] -= 1
        if not calme and p["roche"] <= 0:
            self.nouvelle_roche()
            p["roche"] = max(8, int((self.A(30, 55) - n * 7) * zen / tempete))
        if not calme and p["comete"] <= 0:
            self.alertes.append([self.A(40, H - 40), 60])
            p["comete"] = max(140, int((self.A(420, 600) - n * 60) * zen))
        if not calme and self.zone >= 1 and p["essaim"] <= 0:
            trou, v = self.A(110, H - 110), self.A(3.2, 4) * (1 + n * 0.1)
            for y in range(20, H, 44):
                if abs(y - trou) > 70:
                    self.nouvelle_roche(y, 13, v)
            self.texte_flottant("TROUVE LE PASSAGE", W / 2, 70, (255, 157, 92), 20)
            p["essaim"] = max(420, int(self.A(800, 1000) - n * 60))
        if not calme and self.tJeu > 900 and p["mine"] <= 0:
            self.objets.append(dict(type="mine", x=W + 20, y=self.A(50, H - 50), r=11, vx=-self.A(1.4, 2), vy=0, arm=0, puls=0.0))
            p["mine"] = int(self.A(520, 760) * zen / (1 + self.zone * 0.15))
        if not calme and self.zone >= 1 and p["chasseur"] <= 0:
            for k in range(2 if self.zone >= 3 else 1):
                self.objets.append(dict(type="chasseur", x=W + 30 + k * 60, y=self.A(60, H - 60), r=12, vx=-self.A(3, 3.6), vy=0.0, frole=False))
            p["chasseur"] = int(self.A(420, 620) * zen)
        if not calme and self.zone >= 2 and p["trou"] <= 0:
            self.objets.append(dict(type="trou", x=W + 60, y=self.A(110, H - 110), r=20, vx=-1.3, vy=0, rot=0.0, frole=False))
            p["trou"] = int(self.A(900, 1300) * zen)
        if self.evenement and self.evenement["type"] == "pluie" and self.tJeu % 7 == 0:
            self.etoiles.append([W + 20, self.A(30, H - 30), self.A(0, 6), False])
        if p["etoile"] <= 0:
            motif, y0 = self.AC(["ligne", "vague", "seule", "seule"]), self.A(60, H - 60)
            for i in range(1 if motif == "seule" else 6):
                self.etoiles.append([W + 20 + i * 34, y0 + math.sin(i * 0.9) * 50 if motif == "vague" else y0, self.A(0, 6), False])
            p["etoile"] = int(self.A(50, 90) * (1.6 if self.phase == "boss" else 1) / (1.5 if M.get("zen") else 1))
        if p["bonus"] <= 0:
            if self.J["vies"] < 3 and 1 < M["vies"] < 99 and self.alea.random() < 0.22:
                types = ["vie"]
            else:
                types = ["bouclier", "ralenti", "aimant", "laser", "bombe", "double", "mini", "tele"]
            self.bonus_sol.append(dict(type=self.AC(types), x=W + 30, y=self.A(60, H - 60), t=0))
            p["bonus"] = int(self.A(560, 800) * (1 - 0.15 * self.U["radar"]))

    # ----- boss -----
    def arrivee_boss(self):
        self.phase = "boss"
        self.son.jouer("boss")
        final = self.zone == 4
        duree = int((900 + self.zone * 150) * (1.5 if final else 1) * (0.8 if self.M.get("rafale") else 1))
        self.boss = dict(x=W + 140, y=H / 2, vie=1.0, duree=duree, t=0, motif=0, tMotif=0.0, angle=0.0, flash=0.0, mort=0, final=final, phase=1)
        self.textes.append(["BOSS FINAL !" if final else "ATTENTION : BOSS !", W / 2, H / 2 - 60, ROUGE, 1.6, 40])
        self.secousse = 10
        if self.U["bouclier"] >= 2:
            self.J["bouclier"] = True

    def tirer_boss(self, angle, v, c=ROUGE):
        b = self.boss
        self.balles.append([b["x"] - 40, b["y"], math.cos(angle) * v, math.sin(angle) * v, c, False, False])

    def maj_boss(self, tm):
        b, Z, J = self.boss, ZONES[self.zone % 5], self.J
        b["t"] += 1
        if b["mort"] > 0:
            b["mort"] -= 1
            if b["mort"] % 6 == 0:
                self.exploser(b["x"] + random.uniform(-60, 60), b["y"] + random.uniform(-60, 60), Z["c1"], 30, 1.5)
                self.son.jouer("boum")
            if b["mort"] == 0:
                self.fin_boss()
            return
        ph = (1 if b["vie"] > 0.66 else 2 if b["vie"] > 0.33 else 3) if b["final"] else 1
        if ph != b["phase"]:
            b["phase"] = ph
            self.son.jouer("boss")
            self.flash, self.flashC, self.secousse = 0.8, (255, 60, 120), 14
            self.textes.append(["PHASE %d !" % ph, W / 2, H / 2 - 60, ROUGE, 1.3, 36])
        k = 1 if ph == 1 else 1.35 if ph == 2 else 1.6
        v = (3.2 + min(self.zone, 6) * 0.35) * (1.15 if ph == 3 else 1)
        b["x"] += ((W - 150) - b["x"]) * 0.03
        b["y"] = H / 2 + math.sin(b["t"] * 0.012 * k) * (H / 2 - 120)
        b["flash"] *= 0.85
        b["vie"] -= tm / b["duree"]
        if b["x"] < W - 100:
            avant = b["tMotif"]
            b["tMotif"] += tm * k

            def passe(n):
                return int(b["tMotif"] // n) != int(avant // n)

            m = b["motif"] % 4
            if (m == 0 or ph == 3) and passe(5 if m == 0 else 9):
                b["angle"] += 0.32
                self.tirer_boss(math.pi + math.sin(b["angle"]) * 1.1, v)
            if m == 1 and passe(40):
                a = math.atan2(J["y"] - b["y"], J["x"] - b["x"] + 40)
                for q in range(-2, 3):
                    self.tirer_boss(a + q * 0.14, v * 1.3, OR)
                self.son.jouer("tir")
            if m == 2 and passe(60):
                dec = self.A(0, 0.4)
                for q in range(18):
                    self.tirer_boss(q / 18 * 6.283 + dec, v * 0.85, VIOLET)
                self.son.jouer("tir")
            if m == 3 and avant < 10 <= b["tMotif"]:
                voies = [self.A(60, 200), self.A(240, 360), self.A(400, 540)]
                for y in voies[:3 if self.zone > 1 or ph > 1 else 2]:
                    self.rayons.append([y, 0.0])
            if b["tMotif"] >= 200:
                b["tMotif"] = 0.0
                b["motif"] += 1
        if b["vie"] <= 0:
            b["vie"], b["mort"] = 0, (100 if b["final"] else 60)
            self.balles, self.rayons = [], []

    def fin_boss(self):
        b, Z = self.boss, ZONES[self.zone % 5]
        self.stats["boss"] += 1
        self.stats["marques"].append(len(self.stats["courbe"]))
        self.exploser(b["x"], b["y"], BLANC, 80, 2.4)
        self.exploser(b["x"], b["y"], Z["c1"], 80, 2)
        if b["final"]:
            self.stats["final"] = True
            self.gagner(10000, b["x"], b["y"] - 40)
            self.textes.append(["VICTOIRE ! LE VIDE EST VAINCU", W / 2, H / 2 - 40, OR, 2.0, 30])
            self.son.jouer("victoire")
        else:
            self.gagner(2000 * (self.zone + 1), b["x"], b["y"] - 40)
            self.textes.append([Z["boss"] + " VAINCU !", W / 2, H / 2 - 40, OR, 1.5, 28])
        self.son.jouer("bossmort")
        self.flash, self.flashC, self.secousse = 1.0, (255, 230, 160), 20
        for _ in range(8):
            self.etoiles.append([b["x"] + random.uniform(-40, 40), b["y"] + random.uniform(-60, 60), 0.0, False])
        self.boss, self.phase = None, "zone"
        if self.M.get("entrainement"):
            self.tZone = -10 ** 9
            self.fin_dans = 90
            return
        self.changer_zone(self.zone + 1)
        if self.M.get("rafale"):
            self.tZone = DUREE_ZONE - 240

    # ----- chocs -----
    def toucher(self):
        J, st = self.J, self.stats
        if J["inv"] > 0 or J["ruee"] > 0:
            return
        if self.M.get("zen"):
            self.combo, J["inv"], J["vx"] = 0, 60, -9
            st["chocs"] += 1
            self.son.jouer("bouclier")
            self.exploser(J["x"], J["y"], (124, 247, 201), 25)
            self.texte_flottant("OUPS !", J["x"], J["y"] - 40, (124, 247, 201), 20)
            return
        st["sansChoc"] = max(st["sansChoc"], self.tJeu - J["dernier_choc"])
        J["dernier_choc"] = self.tJeu
        st["chocs"] += 1
        if self.evenement:
            self.evenement["choc"] = True
        if J["bouclier"]:
            J["bouclier"], J["inv"] = False, 60
            self.son.jouer("bouclier")
            self.exploser(J["x"], J["y"], CYAN, 40, 1.4)
            self.texte_flottant("BOUCLIER BRISÉ", J["x"], J["y"] - 40, CYAN, 20)
            return
        self.combo = 0
        self.son.jouer("choc")
        self.exploser(J["x"], J["y"], self.couleur_vaisseau(J["v"]), 70, 1.8)
        self.exploser(J["x"], J["y"], BLANC, 25)
        self.secousse, self.flash, self.flashC, self.ralenti_mort, J["inv"] = 18, 1.0, (255, 80, 120), 40, 120
        if self.tJeu < 300:
            st["chocRapide"] = True
        if self.mode == "chrono":
            perte = min(self.score, 1000)
            self.score -= perte
            self.texte_flottant("-" + fmt(perte), J["x"], J["y"] - 40, ROSE, 24)
            return
        if self.M.get("entrainement"):
            self.texte_flottant("TOUCHÉ", J["x"], J["y"] - 40, ROSE, 22)
            return
        J["vies"] -= 1
        if J["vies"] <= 0:
            self.fin_partie()
            return
        if J["v"].get("bouclier"):
            J["bouclier"] = True
        self.texte_flottant("DERNIÈRE VIE !" if J["vies"] == 1 else "%d VIES" % J["vies"], J["x"], J["y"] - 40, ROSE, 24)

    def bombe(self):
        self.stats["bombes"] += 1
        self.son.jouer("bombe")
        self.flash, self.flashC, self.secousse = 1.0, (255, 170, 90), 16
        Z = ZONES[self.zone % 5]
        for o in self.objets:
            if o["type"] != "trou":
                o["mort"] = True
                self.exploser(o["x"], o["y"], Z["roche"] if o["type"] == "roche" else ORANGE, 20, 1.2)
                self.gagner(25)
        self.balles, self.rayons, self.alertes = [], [], []
        if self.boss and not self.boss["mort"]:
            self.boss["vie"] -= 0.12
            self.boss["flash"] = 1.0

    # ----- fin de partie -----
    def fin_partie(self, titre=None):
        if self.etat not in ("jeu", "pause"):
            return
        self.etat = "fin"
        self.son.musique(False)
        M, st, P = self.M, self.stats, self.P
        st["sansChoc"] = max(st["sansChoc"], self.tJeu - self.J["dernier_choc"])
        st["courbe"].append(self.score)
        lignes, nouveau, xp = [], False, 0
        nvA = niveau(P["xp"])[0]
        if M.get("entrainement"):
            texte_xp = "Entraînement : pas de points ni de récompenses."
        else:
            avant = (P["jour"]["score"] if P["jour"].get("date") == aujourdhui() else 0) if self.mode == "jour" else P["records"].get(self.mode, 0)
            nouveau = bool(M.get("rang")) and self.score > avant
            avant_succes = set(P["succes"])
            avant_v = {v["id"] for v in VAISSEAUX if debloque(v, P)}
            if self.mode == "jour":
                if P["jour"].get("date") != aujourdhui() or self.score > P["jour"]["score"]:
                    P["jour"] = dict(date=aujourdhui(), score=self.score)
            elif M.get("rang"):
                P["records"][self.mode] = max(P["records"].get(self.mode, 0), self.score)
            if M.get("rang"):
                P["historique"].append(dict(mode=self.mode, score=self.score, date=aujourdhui()))
                P["historique"] = sorted(P["historique"], key=lambda h: -h["score"])[:200]
            s = P["stats"]
            s["parties"] += 1
            for k in ("etoiles", "froles", "boss", "ennemis"):
                s[k] += st[k]
            s["temps"] += self.tJeu
            s["comboMax"] = max(s["comboMax"], st["multMax"])
            zone_r = 1 if M.get("zen") else self.zone + 1
            if not M.get("zen"):
                s["zoneMax"] = max(s["zoneMax"], zone_r)
            P["poussiere"] += st["etoiles"]
            xp = 10 + self.score // 150 + st["boss"] * 50
            valeurs = dict(froles=st["froles"], etoiles=st["etoiles"], boss=st["boss"], zone=zone_r, score=self.score, parties=1,
                           ruees=st["ruees"], bonus=st["bonus"], ennemis=st["ennemis"], multMax=st["multMax"],
                           unevie=1 if self.mode == "unevie" else 0, rafale=1 if self.mode == "rafale" else 0)
            for m in self.missions_du_jour():
                d = next((x for x in MISSIONS if x["id"] == m["id"]), None)
                if not d or m["fait"]:
                    continue
                m["prog"] = max(m["prog"], valeurs[d["cle"]]) if d.get("max") else m["prog"] + valeurs[d["cle"]]
                if m["prog"] >= d["n"]:
                    m["fait"] = True
                    xp += 100
                    P["poussiere"] += 50
                    s["missions"] += 1
                    lignes.append("Mission accomplie : " + d["t"](d["n"]))
            P["xp"] += xp
            r = dict(st, mode=self.mode, score=self.score, zone=zone_r, noirOk=st["noirOk"] and not M.get("zen"))
            for _ in range(2):
                for sid, nom, desc, test, secret in SUCCES:
                    if sid not in P["succes"] and test(r, P):
                        P["succes"].append(sid)
            for sid, nom, desc, test, secret in SUCCES:
                if sid in P["succes"] and sid not in avant_succes:
                    lignes.append("Succès débloqué : " + nom)
            nvB, nom_niv = niveau(P["xp"])[:2]
            for v in VAISSEAUX:
                if debloque(v, P) and v["id"] not in avant_v:
                    lignes.append("Nouveau vaisseau : " + v["nom"])
            for c in COULEURS:
                if nvA < c["niveau"] <= nvB:
                    lignes.append("Nouvelle couleur : " + c["nom"])
            for t in TRAINEES:
                if len(avant_succes) < t["succes"] <= len(P["succes"]):
                    lignes.append("Nouvelle traînée : " + t["nom"])
            for t in TITRES:
                if t.get("succes") in P["succes"] and t.get("succes") not in avant_succes:
                    lignes.append("Nouveau titre : " + t["nom"])
            self.sauver()
            texte_xp = "+%s XP  ·  +%s poussière d'étoile" % (fmt(xp), fmt(st["etoiles"])) + ("  ·  NIVEAU SUPÉRIEUR : %s !" % nom_niv if nvB > nvA else "")
        if not titre:
            if M.get("zen"):
                titre = "BELLE BALADE !"
            elif self.mode == "chrono" and self.tJeu >= M.get("duree", 10 ** 9):
                titre = "TEMPS ÉCOULÉ !"
            else:
                titre = "RECORD BATTU !" if nouveau else "VAISSEAU DÉTRUIT"
        self.fin_info = dict(titre=titre, nouveau=nouveau, xp=texte_xp, lignes=lignes)
        self.son.jouer("record" if nouveau else "fin")
        self.fin_delai = 50
        self.focus = 0

    # ----- mise à jour -----
    def maj(self):
        self.temps += 1
        for p in self.particules:
            p[0] += p[2]
            p[1] += p[3]
            p[2] *= 0.965
            p[3] *= 0.965
            p[4] -= p[5]
        self.particules = [p for p in self.particules if p[4] > 0]
        for t in self.textes:
            t[4] -= 0.02
            t[2] -= 0.5
        self.textes = [t for t in self.textes if t[4] > 0]
        self.secousse *= 0.88
        self.flash = max(0.0, self.flash - 0.04)
        self.trans = min(1.0, self.trans + 0.012)
        if self.etat == "fin" and self.fin_delai > 0:
            self.fin_delai -= 1
        if self.etat != "jeu":
            return
        if getattr(self, "fin_dans", 0) > 0:
            self.fin_dans -= 1
            if self.fin_dans == 0:
                self.fin_partie("BOSS VAINCU !")
                return
        J, M, st, eff = self.J, self.M, self.stats, self.eff
        if self.ralenti_mort > 0:
            self.ralenti_mort -= 1
        tm = (0.45 if eff["ralenti"] > 0 else 1) * (0.35 if self.ralenti_mort > 0 else 1)
        self.tJeu += 1
        for k in eff:
            if eff[k] > 0:
                eff[k] -= 1
        if self.tJeu % 30 == 0:
            st["courbe"].append(self.score)
        if M.get("duree") and self.tJeu >= M["duree"]:
            self.fin_partie()
            return
        if self.phase == "zone":
            self.tZone += 1
            if self.tZone >= DUREE_ZONE:
                if M.get("boss"):
                    self.arrivee_boss()
                else:
                    self.changer_zone(self.zone + 1)
                    self.gagner(500 * self.zone)
            if not M.get("rafale") and not M.get("entrainement") and self.zone >= 1 and self.tZone == 15 * 60 and not self.evenement:
                typ = self.AC(["pluie", "tempete", "noir"])
                self.evenement = dict(type=typ, t=480, choc=False)
                nom, c = dict(pluie=("PLUIE D'ÉTOILES !", OR), tempete=("TEMPÊTE DE ROCHES !", (255, 157, 92)), noir=("ZONE SOMBRE...", DOUX))[typ]
                self.texte_flottant(nom, W / 2, H / 2 - 100, c, 30)
                self.son.jouer("alerte")
        if self.evenement:
            self.evenement["t"] -= 1
            if self.evenement["t"] <= 0:
                if self.evenement["type"] == "noir" and not self.evenement["choc"]:
                    st["noirOk"] = True
                self.evenement = None
        if M.get("miroir"):
            mi = self.miroir
            if mi["actif"] > 0:
                mi["actif"] -= 1
                if mi["actif"] == 0:
                    self.texte_flottant("COMMANDES NORMALES", W / 2, H / 2 - 100, (201, 195, 255), 24)
                    mi["prochain"] = int(self.A(600, 900))
            elif mi["alerte"] > 0:
                mi["alerte"] -= 1
                if mi["alerte"] == 0:
                    mi["actif"] = 360
                    self.son.jouer("miroir")
                    self.texte_flottant("MIROIR : COMMANDES INVERSÉES !", W / 2, H / 2 - 100, (201, 195, 255), 26)
                elif mi["alerte"] % 30 == 0:
                    self.son.jouer("alerte")
            else:
                mi["prochain"] -= 1
                if mi["prochain"] <= 0:
                    mi["alerte"] = 90
        Z = ZONES[self.zone % 5]
        self.couleurA = melange(self.couleurA, Z["c1"], 0.02)
        self.couleurB = melange(self.couleurB, Z["c2"], 0.02)
        if self.banniere > 0:
            self.banniere -= 1

        # vaisseau
        v = J["v"]
        acc, vmax, rJ = 0.9 * v["vitesse"], 6.2 * v["vitesse"] * 1.6, self.rayon_joueur()
        ix, iy = self.directions()
        if J["ruee"] > 0:
            J["ruee"] -= 1
        else:
            J["vx"] = (J["vx"] + ix * acc) * 0.86
            J["vy"] = (J["vy"] + iy * acc) * 0.86
            sp = math.hypot(J["vx"], J["vy"])
            if sp > vmax:
                J["vx"] *= vmax / sp
                J["vy"] *= vmax / sp
        J["x"] = max(20, min(W - 20, J["x"] + J["vx"]))
        J["y"] = max(20, min(H - 20, J["y"] + J["vy"]))
        J["angle"] += (J["vy"] * 0.05 - J["angle"]) * 0.2
        if J["recharge"] > 0:
            J["recharge"] -= 1
        if J["inv"] > 0:
            J["inv"] -= 1
        tr = next((t for t in TRAINEES if t["id"] == self.P["trainee"]), TRAINEES[0])
        ctr = arc_en_ciel(self.temps * 8) if tr.get("arc") else tr["c"]
        if self.temps % 2 == 0:
            self.particules.append([J["x"] - 14, J["y"] + random.uniform(-3, 3), -random.uniform(2, 4), random.uniform(-0.4, 0.4), 1.0, 0.07, ctr,
                                    random.uniform(1.5, 3) * (0.6 if eff["mini"] > 0 else 1)])
        if tr["id"] == "etincelles" and random.random() < 0.5:
            self.particules.append([J["x"] - 14, J["y"], -random.uniform(1, 3), random.uniform(-1.5, 1.5), 1.0, 0.04, (255, 243, 160), random.uniform(0.8, 1.6)])
        if J["ruee"] > 0:
            self.particules.append([J["x"], J["y"], 0, 0, 0.8, 0.06, self.couleur_vaisseau(v), 7])
        if eff["laser"] > 0 and self.temps % 7 == 0:
            self.tirs.append([J["x"] + 18, J["y"], False])
            self.son.jouer("laser")
        for t in self.tirs:
            t[0] += 16
        self.tirs = [t for t in self.tirs if t[0] < W + 20]

        self.apparitions()
        if self.boss:
            self.maj_boss(tm)
        for a in self.alertes:
            if a[1] % 15 == 0:
                self.son.jouer("alerte")
            a[1] -= 1
            if a[1] == 0:
                self.objets.append(dict(type="comete", x=W + 40, y=a[0], r=12, vx=-15 * (1 + self.niveau_diff() * 0.06), vy=0, frole=False))
        self.alertes = [a for a in self.alertes if a[1] > 0]

        def portee(o):
            return (o["r"] * 0.82 if o["type"] == "roche" else o["r"] * 0.7 if o["type"] == "trou" else o["r"]) + rJ

        for o in self.objets:
            if o.get("mort"):
                continue
            o["x"] += o["vx"] * tm
            o["y"] += o["vy"] * tm
            d = math.hypot(o["x"] - J["x"], o["y"] - J["y"]) or 1
            typ = o["type"]
            if typ == "roche":
                o["rot"] += o["vr"] * tm
                if o["y"] < o["r"] or o["y"] > H - o["r"]:
                    o["vy"] = -o["vy"]
            elif typ == "comete":
                self.particules.append([o["x"] + 8, o["y"] + random.uniform(-4, 4), random.uniform(1, 3), random.uniform(-0.5, 0.5), 1.0, 0.05,
                                        random.choice([BLANC, (159, 232, 255), CYAN]), random.uniform(2, 4)])
            elif typ == "chasseur":
                if o["x"] > J["x"] + 50:
                    o["vy"] += math.copysign(0.13, J["y"] - o["y"]) * tm
                o["vy"] = max(-2.4, min(2.4, o["vy"] * 0.96))
                if self.temps % 3 == 0:
                    self.particules.append([o["x"] + 12, o["y"], random.uniform(1, 2), 0, 1.0, 0.08, (255, 90, 90), 2])
            elif typ == "mine":
                o["puls"] += 0.1
                if not o["arm"] and d < 95:
                    o["arm"] = 1
                    self.son.jouer("alerte")
                if o["arm"]:
                    o["arm"] += tm
                    if int(o["arm"]) % 10 == 0:
                        self.son.jouer("alerte")
                    if o["arm"] >= 50:
                        o["mort"] = True
                        self.exploser(o["x"], o["y"], ORANGE, 50, 1.6)
                        self.exploser(o["x"], o["y"], BLANC, 18)
                        self.son.jouer("boum")
                        self.particules.append([o["x"], o["y"], 0, 0, 1.0, 0.06, ORANGE, 75, "onde"])
                        self.secousse = max(self.secousse, 6)
                        if d < 75 + rJ:
                            self.toucher()
                        continue
            elif typ == "trou":
                o["rot"] += 0.06
                if d < 240 and not M.get("zen"):
                    f = 0.42 * (1 - d / 240)
                    J["vx"] += (o["x"] - J["x"]) / d * f * tm * 2
                    J["vy"] += (o["y"] - J["y"]) / d * f * tm * 2
                for e in self.etoiles:
                    dx, dy = o["x"] - e[0], o["y"] - e[1]
                    de = math.hypot(dx, dy)
                    if 4 < de < 200:
                        e[0] += dx / de * 1.4
                        e[1] += dy / de * 1.4
            if d < portee(o):
                self.toucher()
                if typ in ("roche", "chasseur", "mine"):
                    o["mort"] = True
                    self.exploser(o["x"], o["y"], Z["roche"] if typ == "roche" else ORANGE, 30, 1.2)
            if not o["mort"] if "mort" in o else True:
                if not o.get("frole") and typ != "mine" and o["x"] < J["x"] and d < portee(o) + 28 and J["inv"] <= 0:
                    o["frole"] = True
                    st["froles"] += 1
                    if typ == "trou":
                        st["horizon"] = True
                        self.gagner(300, J["x"], J["y"] - 26, VIOLET)
                        self.texte_flottant("HORIZON FRÔLÉ !", J["x"] + 30, J["y"] - 44, (215, 196, 255), 18)
                    else:
                        self.gagner(50 + self.combo * 10, J["x"], J["y"] - 26, CYAN)
                        self.texte_flottant("FRÔLÉ !", J["x"] + 30, J["y"] - 44, (159, 232, 255), 18)
                    self.son.jouer("frole")
            for t in self.tirs:
                if not t[2] and not o.get("mort") and typ not in ("comete", "trou") and math.hypot(t[0] - o["x"], t[1] - o["y"]) < o["r"] + 4:
                    t[2], o["mort"] = True, True
                    self.son.jouer("boum")
                    if typ == "roche":
                        self.gagner(25, o["x"], o["y"], ROSE)
                        self.exploser(o["x"], o["y"], Z["roche"], 24)
                    else:
                        st["ennemis"] += 1
                        self.gagner(40 if typ == "mine" else 60, o["x"], o["y"], ROSE)
                        self.exploser(o["x"], o["y"], ORANGE, 30, 1.2)
        for b in self.balles:
            b[0] += b[2] * tm
            b[1] += b[3] * tm
            d = math.hypot(b[0] - J["x"], b[1] - J["y"])
            if d < 5 + rJ:
                b[5] = True
                self.toucher()
            elif not b[6] and d < 5 + rJ + 18 and J["inv"] <= 0:
                b[6] = True
                st["froles"] += 1
                self.gagner(20)
                self.son.jouer("frole")
        self.balles = [b for b in self.balles if not b[5] and -20 < b[0] < W + 20 and -20 < b[1] < H + 20]
        for r in self.rayons:
            r[1] += tm
            if 60 < r[1] < 100 and abs(J["y"] - r[0]) < 16 + rJ:
                self.toucher()
        self.rayons = [r for r in self.rayons if r[1] < 100]
        if self.boss and not self.boss["mort"]:
            for t in self.tirs:
                if not t[2] and abs(t[0] - self.boss["x"]) < 60 and abs(t[1] - self.boss["y"]) < 60:
                    t[2] = True
                    self.boss["vie"] -= 0.012
                    self.boss["flash"] = 1.0
                    self.gagner(10)
                    self.exploser(t[0], t[1], ROSE, 6)
        self.tirs = [t for t in self.tirs if not t[2]]
        self.objets = [o for o in self.objets if not o.get("mort") and o["x"] > -80]

        if self.tCombo > 0:
            self.tCombo -= 1
            if self.tCombo == 0:
                self.combo = 0
        for e in self.etoiles:
            e[0] -= 3.2 * tm
            e[2] += 0.05
            if eff["aimant"] > 0:
                dx, dy = J["x"] - e[0], J["y"] - e[1]
                d = math.hypot(dx, dy)
                if 1 < d < 260:
                    e[0] += dx / d * 9
                    e[1] += dy / d * 9
            if math.hypot(e[0] - J["x"], e[1] - J["y"]) < 22:
                e[3] = True
                self.combo = min(self.combo + 1, 20)
                self.tCombo = self.temps_combo()
                st["etoiles"] += 1
                mult = 1 + self.combo // 4
                st["multMax"] = max(st["multMax"], mult)
                self.gagner(100 * mult, e[0], e[1] - 14, OR)
                self.son.jouer("etoile%d" % min(self.combo, 12))
                self.exploser(e[0], e[1], OR, 10)
        self.etoiles = [e for e in self.etoiles if not e[3] and e[0] > -20]
        for b in self.bonus_sol:
            b["x"] -= 2.6 * tm
            b["t"] += 1
            if math.hypot(b["x"] - J["x"], b["y"] - J["y"]) < 26:
                B = BONUS[b["type"]]
                b["pris"] = True
                st["bonus"] += 1
                self.son.jouer("bonus")
                self.exploser(b["x"], b["y"], B["c"], 30, 1.3)
                self.texte_flottant(B["nom"], W / 2, H / 2 - 120, B["c"], 30)
                if "duree" in B:
                    eff[b["type"]] = self.eff_max[b["type"]] = int(B["duree"] * (1 + 0.25 * self.U["batterie"]))
                if b["type"] == "bouclier":
                    J["bouclier"] = True
                elif b["type"] == "vie":
                    J["vies"] = min(5, J["vies"] + 1)
                elif b["type"] == "bombe":
                    self.bombe()
                elif b["type"] == "tele":
                    J["recharge"] = 0
        self.bonus_sol = [b for b in self.bonus_sol if not b.get("pris") and b["x"] > -30]
        if self.tJeu % 6 == 0 and not M.get("zen"):
            self.gagner(1 + self.zone)

    # ================= DESSIN =================
    def lueur_c(self, r, c, k=1.0):
        cle = (r, tuple(c[:3]), k)
        if cle not in self.lueurs:
            self.lueurs[cle] = lueur(r, c, k)
        return self.lueurs[cle]

    def halo(self, s, x, y, r, c, k=1.0):
        g = self.lueur_c(int(r), c, k)
        s.blit(g, (x - r, y - r), special_flags=pygame.BLEND_RGB_ADD)

    def texte(self, s, txt, police, couleur, centre, halo=False, alpha=1.0, gauche=False):
        txt = str(txt)
        rendu = police.render(txt, True, mul(couleur, alpha))
        rect = rendu.get_rect(midleft=centre) if gauche else rendu.get_rect(center=centre)
        if halo:
            cle = (txt, id(police), tuple(couleur[:3]))
            if cle not in self.halos:
                net = police.render(txt, True, couleur, (0, 0, 0)).convert(32)
                m = 22
                noir = pygame.Surface((net.get_width() + 2 * m, net.get_height() + 2 * m), 0, 32)
                noir.fill((0, 0, 0))
                noir.blit(net, (m, m))
                taille, flou = noir.get_size(), noir
                for _ in range(3):
                    flou = pygame.transform.smoothscale(flou, (max(1, taille[0] // 5), max(1, taille[1] // 5)))
                    flou = pygame.transform.smoothscale(flou, taille)
                flou.fill((190, 190, 190), special_flags=pygame.BLEND_RGB_MULT)
                self.halos[cle] = flou
            hl = self.halos[cle]
            if alpha < 1:
                hl = hl.copy()
                hl.fill(mul((255, 255, 255), alpha), special_flags=pygame.BLEND_RGB_MULT)
            s.blit(hl, hl.get_rect(center=rect.center), special_flags=pygame.BLEND_RGB_ADD)
        s.blit(rendu, rect)
        return rect

    def faire_nuit(self):
        s = pygame.Surface((W * 2, H * 2), pygame.SRCALPHA)
        s.fill((2, 1, 8, 240))
        for r in range(230, 0, -2):
            a = int(240 * max(0.0, min(1.0, (r - 70) / 160)))
            pygame.draw.circle(s, (2, 1, 8, a), (W, H), r)
        return s

    def decor(self, i):
        if i in self.decors:
            return self.decors[i]
        s = pygame.Surface((W + 80, H), 0, 32)
        s.fill((0, 0, 0))
        r = random.Random(i * 997 + 13)
        typ = ZONES[i]["decor"]
        if typ == "galaxie":
            cx, cy = 690, 190
            s.blit(lueur(110, (190, 160, 255), 0.7), (cx - 110, cy - 110), special_flags=pygame.BLEND_RGB_ADD)
            for k in range(1600):
                t = r.random() ** 0.8 * 3.3
                a, rad = t * 1.9 + (k % 2) * math.pi, 10 + t * 50
                x = cx + math.cos(a) * rad * 1.7 + (r.random() - 0.5) * 20
                y = cy + math.sin(a) * rad * 0.62 + (r.random() - 0.5) * 12
                c = mul((190, 170, 255) if r.random() < 0.5 else (120, 200, 255), 0.2 + r.random() * 0.4)
                s.fill(c, (int(x), int(y), 2 if r.random() < 0.1 else 1, 2 if r.random() < 0.1 else 1))
        elif typ == "planete":
            cx, cy, R = 740, 470, 110
            pygame.draw.ellipse(s, (70, 45, 30), (cx - R * 1.9, cy - R * 0.45, R * 3.8, R * 0.9), 12)
            for k in range(R, 0, -2):
                c = melange((50, 18, 24), (200, 120, 70), (1 - k / R) ** 0.7)
                pygame.draw.circle(s, c, (cx - int((R - k) * 0.35), cy - int((R - k) * 0.35)), k)
            pygame.draw.arc(s, (120, 85, 55), (cx - R * 1.9, cy - R * 0.45, R * 3.8, R * 0.9), math.pi, 2 * math.pi, 12)
        elif typ == "soleil":
            s.blit(lueur(420, (255, 160, 70), 1.0), (W + 80 - 420, 130 - 420), special_flags=pygame.BLEND_RGB_ADD)
            for _ in range(40):
                a = math.pi / 2 + r.random() * math.pi
                l = 200 + r.random() * 260
                pygame.draw.line(s, (30, 18, 8), (W + 80 + math.cos(a) * 150, 130 + math.sin(a) * 150), (W + 80 + math.cos(a) * l, 130 + math.sin(a) * l), 3)
        elif typ == "aurore":
            for k in range(6):
                y0 = 80 + k * 70 + r.random() * 30
                c = (10, 40, 28) if k % 2 else (10, 30, 45)
                pts = []
                for j in range(41):
                    t = j / 40
                    pts.append((-50 + t * (W + 180), y0 + math.sin(t * 5 + k) * 60))
                pygame.draw.lines(s, c, False, pts, 40)
            taille = s.get_size()
            for _ in range(2):
                s = pygame.transform.smoothscale(pygame.transform.smoothscale(s, (taille[0] // 6, taille[1] // 6)), taille)
            for _ in range(60):
                s.fill((120, 160, 160), (r.random() * W, r.random() * H, 2, 2))
        else:
            cx, cy = 640, 300
            s.blit(lueur(260, (140, 50, 200), 0.6), (cx - 260, cy - 260), special_flags=pygame.BLEND_RGB_ADD)
            pygame.draw.circle(s, (0, 0, 0), (cx, cy), 40)
            for k in range(1400):
                t = r.random()
                a, rad = t * 14 + (k % 3) * 2.1, 40 + t * 240
                c = mul((255, 90, 220) if k % 2 else (150, 110, 255), 0.1 + r.random() * 0.3)
                s.fill(c, (int(cx + math.cos(a) * rad), int(cy + math.sin(a) * rad * 0.55), 2, 2))
        self.decors[i] = s
        return s

    def dessiner_decor(self, s, vitesse):
        s.fill(FOND)
        self.halo(s, W * 0.25, H * 0.3, 380, self.couleurA, 0.3)
        self.halo(s, W * 0.8, H * 0.75, 420, self.couleurB, 0.25)
        di = self.zone % 5
        if self.decor_prec >= 0 and self.trans < 1:
            d = self.decor(self.decor_prec).copy()
            d.fill(mul((255, 255, 255), 1 - self.trans), special_flags=pygame.BLEND_RGB_MULT)
            s.blit(d, (-60, 0), special_flags=pygame.BLEND_RGB_ADD)
        d = self.decor(di)
        if self.trans < 1:
            d = d.copy()
            d.fill(mul((255, 255, 255), self.trans), special_flags=pygame.BLEND_RGB_MULT)
        glisse = min(60, (0 if self.etat == "menu" else self.tZone) * 0.03)
        s.blit(d, (-glisse, 0), special_flags=pygame.BLEND_RGB_ADD)
        for c in self.couches:
            for st in c:
                st[0] -= st[2] * vitesse
                if st[0] < -20:
                    st[0], st[1] = W + random.uniform(0, 40), random.uniform(0, H)
                a = 0.35 + 0.5 * abs(math.sin(self.temps * 0.02 + st[3]))
                pygame.draw.line(s, mul((230, 235, 255), a * (1 if st[2] > 1 else 0.7)), (st[0], st[1]),
                                 (st[0] + max(1, st[2] * vitesse * 3), st[1]), 2 if st[2] > 1 else 1)

    @staticmethod
    def points(forme, x, y, ang, ech):
        ca, sa = math.cos(ang), math.sin(ang)
        return [(x + (px * ca - py * sa) * ech, y + (px * sa + py * ca) * ech) for px, py in forme]

    FORMES = dict(
        faucon=[(22, 0), (-6, -16), (-12, -6), (-8, 0), (-12, 6), (-6, 16)],
        ombre=[(18, 0), (-10, -10), (-4, 0), (-10, 10)],
        phenix=[(20, 0), (2, -6), (-10, -18), (-6, -4), (-12, 0), (-6, 4), (-10, 18), (2, 6)],
        spectre=[(20, 0), (8, -12), (-4, -15), (-12, -14), (-6, 0), (-12, 14), (-4, 15), (8, 12)],
        nova=[(22, 0), (6, -8), (-4, -16), (-12, -12), (-8, 0), (-12, 12), (-4, 16), (6, 8)],
        eclair=[(20, 0), (-10, -12), (-5, 0), (-10, 12)],
    )

    def dessiner_vaisseau(self, s, v, x, y, ech=1.0, ang=0.0, flamme=0.0, couleur=None):
        couleur = couleur or v["c"]
        if flamme > 0:
            pts = self.points([(-10, -5), (-30 - flamme * 18, 0), (-10, 5)], x, y, ang, ech)
            pygame.draw.polygon(s, (255, 170, 80), pts)
            pygame.draw.polygon(s, (255, 243, 196), self.points([(-10, -2.5), (-20 - flamme * 8, 0), (-10, 2.5)], x, y, ang, ech))
        self.halo(s, x, y, int(30 * ech), couleur, 0.5)
        pts = self.points(self.FORMES[v["id"]], x, y, ang, ech)
        pygame.draw.polygon(s, couleur, pts)
        pygame.draw.polygon(s, mul(BLANC, 0.8), pts, 1)
        pygame.draw.ellipse(s, (11, 8, 32), pygame.Rect(0, 0, 10 * ech, 6 * ech).move(x + 5 * ech * math.cos(ang) - 5 * ech, y + 5 * ech * math.sin(ang) - 3 * ech))

    def dessiner_roche(self, s, o, Z):
        pts = [(o["x"] + math.cos(a + o["rot"]) * o["r"] * k, o["y"] + math.sin(a + o["rot"]) * o["r"] * k) for a, k in o["forme"]]
        self.halo(s, o["x"], o["y"], int(o["r"] * 1.5), self.couleurA, 0.35)
        pygame.draw.polygon(s, mul(Z["roche"], 0.75), pts)
        pts2 = [(o["x"] - o["r"] * 0.2 + (px - o["x"]) * 0.6, o["y"] - o["r"] * 0.2 + (py - o["y"]) * 0.6) for px, py in pts]
        pygame.draw.polygon(s, melange(Z["roche"], (255, 255, 255), 0.25), pts2)
        for a, d, t in o["crateres"]:
            pygame.draw.circle(s, mul(Z["roche"], 0.45), (o["x"] + math.cos(a + o["rot"]) * o["r"] * d, o["y"] + math.sin(a + o["rot"]) * o["r"] * d), max(2, o["r"] * t))
        pygame.draw.polygon(s, mul(self.couleurA, 0.9), pts, 2)

    def dessiner_etoile(self, s, x, y, r, rot, c=OR):
        pts = [(x + math.cos(rot + i * math.pi / 5) * (r * 0.45 if i % 2 else r), y + math.sin(rot + i * math.pi / 5) * (r * 0.45 if i % 2 else r)) for i in range(10)]
        self.halo(s, x, y, 20, c, 0.5)
        pygame.draw.polygon(s, c, pts)

    def dessiner_objets(self, s, Z):
        for o in self.objets:
            typ = o["type"]
            x, y = o["x"], o["y"]
            if typ == "roche":
                self.dessiner_roche(s, o, Z)
            elif typ == "comete":
                pygame.draw.polygon(s, (110, 200, 230), [(x - 10, y), (x + 90, y - 8), (x + 90, y + 8)])
                self.halo(s, x, y, 34, CYAN, 1.0)
                pygame.draw.circle(s, BLANC, (x, y), o["r"])
            elif typ == "mine":
                arme = o["arm"] > 0
                clign = arme and int(o["arm"] / 5) % 2 == 0
                if arme:
                    pygame.draw.circle(s, (120, 60, 30), (x, y), 75, 1)
                for k in range(8):
                    a = k / 8 * 6.283 + o["puls"] * 0.3
                    pygame.draw.line(s, ORANGE, (x + math.cos(a) * 9, y + math.sin(a) * 9), (x + math.cos(a) * 16, y + math.sin(a) * 16), 3)
                pygame.draw.circle(s, (42, 26, 34), (x, y), 11)
                pygame.draw.circle(s, ORANGE, (x, y), 11, 2)
                self.halo(s, x, y, 24 if clign else 14, (255, 90, 42), 1.0)
                pygame.draw.circle(s, BLANC if clign else (255, int(120 + math.sin(o["puls"] * 2) * 60), 60), (x, y), 5)
            elif typ == "chasseur":
                ang = math.pi + o["vy"] * 0.12
                self.halo(s, x, y, 26, (255, 58, 74), 0.6)
                pts = self.points([(16, 0), (-8, -11), (-3, 0), (-8, 11)], x, y, ang, 1)
                pygame.draw.polygon(s, (255, 90, 90), pts)
                pygame.draw.polygon(s, (255, 208, 208), pts, 1)
            elif typ == "trou":
                self.halo(s, x, y, 120, VIOLET, 0.25)
                for k in range(3):
                    rect = pygame.Rect(0, 0, (34 + k * 9) * 2, (12 + k * 3) * 2)
                    rect.center = (x, y)
                    a0 = o["rot"] * (1 + k * 0.3)
                    pygame.draw.arc(s, (255, 170, 90) if k == 1 else VIOLET, rect, a0, a0 + 4.2, 3 - k)
                pygame.draw.circle(s, (0, 0, 0), (x, y), int(o["r"] * 0.8))
                pygame.draw.circle(s, VIOLET, (x, y), int(o["r"] * 0.8), 1)

    def dessiner_boss(self, s, Z):
        b = self.boss
        c = (255, 58, 90) if b["final"] and b["phase"] == 3 else Z["c1"]
        taille = 1.25 if b["final"] else 1
        x, y = b["x"], b["y"]
        self.halo(s, x, y, int(120 * taille), c, 0.4)
        rot = math.sin(b["t"] * 0.02) * 0.08
        cotes = 8 if b["final"] else 6
        pts = [(math.cos(i / cotes * 6.283 + math.pi / cotes) * (62 if i % 2 else 76), math.sin(i / cotes * 6.283 + math.pi / cotes) * (62 if i % 2 else 76) * 0.85) for i in range(cotes)]
        pts = self.points(pts, x, y, rot, taille)
        pygame.draw.polygon(s, BLANC if b["flash"] > 0.2 else (26, 20, 48), pts)
        pygame.draw.polygon(s, c, pts, 3)
        pygame.draw.polygon(s, c, self.points([(-70, -14), (-100, -6), (-100, 6), (-70, 14)], x, y, rot, taille))
        if b["final"]:
            for k in range(6):
                a = b["t"] * 0.03 + k / 6 * 6.283
                pygame.draw.circle(s, c, (x + math.cos(a) * 95 * taille, y + math.sin(a) * 80 * taille), 5)
        coeur = (16 + math.sin(b["t"] * 0.15) * 4) * taille
        self.halo(s, x - 10 * taille, y, int(coeur * 2.5), c, 1.0)
        pygame.draw.circle(s, BLANC, (x - 10 * taille, y), coeur)
        pygame.draw.circle(s, c, (x - 10 * taille, y), coeur * 0.55)

    def dessiner_jeu(self, s):
        J, Z, eff = self.J, ZONES[self.zone % 5], self.eff
        for a in self.alertes:
            k = 1 if a[1] % 20 < 10 else 0.4
            r = pygame.Surface((W, 28), pygame.SRCALPHA)
            r.fill((255, 80, 120, int(22 * k)))
            s.blit(r, (0, a[0] - 14))
            self.texte(s, "!", self.p_grand, mul(ROUGE, k), (W - 26, a[0]))
        for ry, rt in self.rayons:
            if rt < 60:
                k = 0.5 if int(rt / 8) % 2 else 0.25
                r = pygame.Surface((W, 32), pygame.SRCALPHA)
                r.fill((255, 70, 110, int(255 * k * 0.4)))
                s.blit(r, (0, ry - 16))
                pygame.draw.rect(s, mul(ROUGE, k + 0.3), (-2, ry - 16, W + 4, 32), 1)
            else:
                self.halo(s, W / 2, ry, 40, ROUGE, 0.3)
                pygame.draw.rect(s, (255, 90, 130), (0, ry - 12, W, 24))
                pygame.draw.rect(s, BLANC, (0, ry - 4, W, 8))
        for b in self.bonus_sol:
            B = BONUS[b["type"]]
            r = 15 + math.sin(b["t"] * 0.12) * 2
            self.halo(s, b["x"], b["y"], 30, B["c"], 0.5)
            pygame.draw.circle(s, B["c"], (b["x"], b["y"]), r, 3)
            self.texte(s, B["l"], self.p_petit, B["c"], (b["x"], b["y"] + 1))
        for e in self.etoiles:
            self.dessiner_etoile(s, e[0], e[1], 10, e[2])
        self.dessiner_objets(s, Z)
        if self.boss:
            self.dessiner_boss(s, Z)
        for b in self.balles:
            self.halo(s, b[0], b[1], 14, b[4], 0.8)
            pygame.draw.circle(s, b[4], (b[0], b[1]), 6)
            pygame.draw.circle(s, BLANC, (b[0], b[1]), 2.5)
        for t in self.tirs:
            pygame.draw.line(s, (255, 209, 236), (t[0] - 14, t[1]), (t[0] + 6, t[1]), 3)

    def dessiner_particules(self, s):
        c = self.calque
        c.fill((0, 0, 0))
        for p in self.particules:
            k = max(0.0, p[4])
            if len(p) > 8:
                pygame.draw.circle(c, mul(p[6], k), (p[0], p[1]), p[7] * (1 - k) * 3 + 10, max(1, int(4 * k)))
            else:
                pygame.draw.circle(c, mul(p[6], k), (p[0], p[1]), max(1, p[7] * k))
        s.blit(c, (0, 0), special_flags=pygame.BLEND_RGB_ADD)

    def dessiner_joueur(self, s):
        J, eff = self.J, self.eff
        if not (J["inv"] > 0 and (J["inv"] // 5) % 2):
            self.dessiner_vaisseau(s, J["v"], J["x"], J["y"], 0.6 if eff["mini"] > 0 else 1, J["angle"],
                                   0.5 + random.random() * 0.5 + (1 if J["ruee"] > 0 else 0), self.couleur_vaisseau(J["v"]))
        if J["bouclier"]:
            pygame.draw.circle(s, CYAN, (J["x"], J["y"]), (18 if eff["mini"] > 0 else 26) + math.sin(self.temps * 0.2) * 2, 2)
        if eff["aimant"] > 0:
            pygame.draw.circle(s, (90, 75, 40), (J["x"], J["y"]), 60, 1)
        if J["recharge"] > 0:
            k = 1 - J["recharge"] / max(1, self.recharge_ruee())
            pygame.draw.arc(s, (150, 150, 170), (J["x"] - 32, J["y"] - 32, 64, 64), math.pi / 2 - k * 6.283, math.pi / 2, 2)

    def dessiner_hud(self, s):
        M, J, eff = self.M, self.J, self.eff
        Z = ZONES[self.zone % 5]
        if M.get("entrainement"):
            self.texte(s, "ENTRAÎNEMENT", self.p_moyen, BLANC, (22, 30), gauche=True)
        else:
            self.texte(s, fmt(self.score), self.p_grand, BLANC, (22, 32), halo=True, gauche=True)
            rec = (self.P["jour"]["score"] if self.P["jour"].get("date") == aujourdhui() else 0) if self.mode == "jour" else self.P["records"].get(self.mode, 0)
            info = "RECORD " + fmt(max(rec, self.score)) if M.get("rang") else "MODE ZEN"
            if M["mult"] > 1:
                info += "  ·  POINTS x" + str(M["mult"]).replace(".", ",")
            if eff["double"] > 0:
                info += "  ·  DOUBLE SCORE"
            self.texte(s, info, self.p_petit, OR, (22, 60), gauche=True)
        if self.combo >= 2:
            self.texte(s, "COMBO x%d" % (1 + self.combo // 4), self.p_normal, OR, (22, 84), gauche=True)
            pygame.draw.rect(s, (80, 66, 32), (22, 96, 110, 4))
            pygame.draw.rect(s, OR, (22, 96, 110 * self.tCombo / self.temps_combo(), 4))
        if M["vies"] < 99:
            for i in range(J["vies"]):
                self.dessiner_vaisseau(s, J["v"], W - 30 - i * 34, 30, 0.6, 0, 0, self.couleur_vaisseau(J["v"]))
        if M.get("duree"):
            reste = max(0, math.ceil((M["duree"] - self.tJeu) / 60))
            r =self.p_grand.render("%d:%02d" % (reste // 60, reste % 60), True, ROUGE if reste <= 10 else BLANC)
            s.blit(r, r.get_rect(midright=(W - 26, 32)))
        b = self.boss
        if b:
            pygame.draw.rect(s, (40, 36, 60), (W / 2 - 160, 22, 320, 7))
            cb = (255, 58, 90) if b["final"] and b["phase"] == 3 else ROUGE
            pygame.draw.rect(s, cb, (W / 2 - 160, 22, 320 * max(0, b["vie"]), 7))
            if b["final"]:
                for k in (1 / 3, 2 / 3):
                    pygame.draw.rect(s, FOND, (W / 2 - 160 + 320 * k - 1, 21, 2, 9))
            self.texte(s, Z["boss"] + (" · PHASE %d" % b["phase"] if b["final"] else "") + " · SURVIS !", self.p_petit, (255, 176, 192), (W / 2, 44))
        elif not (M.get("rafale") or M.get("entrainement")):
            pygame.draw.rect(s, (40, 36, 60), (W / 2 - 120, 22, 240, 5))
            pygame.draw.rect(s, Z["c1"], (W / 2 - 120, 22, 240 * min(1, self.tZone / DUREE_ZONE), 5))
            self.texte(s, "ZONE %d" % (self.zone + 1) + ("  ·  DÉFI DU JOUR" if self.mode == "jour" else ""), self.p_petit, DOUX, (W / 2, 42))
        else:
            self.texte(s, "LE PROCHAIN BOSS ARRIVE...", self.p_petit, (255, 176, 192), (W / 2, 32))
        lst = [(k, n) for k, n in (("ralenti", "RALENTI"), ("aimant", "AIMANT"), ("laser", "LASER"), ("double", "x2"), ("mini", "MINI"), ("tele", "TÉLÉPORT")) if eff[k] > 0]
        if self.miroir["actif"] > 0:
            lst.insert(0, ("miroir", "MIROIR"))
        if self.evenement:
            lst.insert(0, ("ev", dict(pluie="PLUIE", tempete="TEMPÊTE", noir="SOMBRE")[self.evenement["type"]]))
        for i, (k, nom) in enumerate(lst):
            y = H - 24 - i * 22
            c = (201, 195, 255) if k == "miroir" else (124, 247, 201) if k == "ev" else BONUS[k]["c"]
            val = self.miroir["actif"] / 360 if k == "miroir" else self.evenement["t"] / 480 if k == "ev" else eff[k] / max(1, self.eff_max[k])
            self.texte(s, nom, self.p_petit, c, (22, y), gauche=True)
            pygame.draw.rect(s, (40, 36, 60), (100, y - 2, 90, 4))
            pygame.draw.rect(s, c, (100, y - 2, 90 * val, 4))
        if self.miroir["alerte"] > 0 and (self.miroir["alerte"] // 10) % 2:
            self.texte(s, "MIROIR DANS %d..." % math.ceil(self.miroir["alerte"] / 30), self.p_normal, (201, 195, 255), (W / 2, 76))
        if self.banniere > 0 and self.etat == "jeu":
            k = max(0.0, min(1.0, self.banniere / 30, (150 - self.banniere) / 20 + 0.2))
            self.texte(s, "ZONE %d" % (self.zone + 1), self.p_titre, Z["c1"], (W / 2, H / 2 - 40), halo=True, alpha=k)
            self.texte(s, Z["nom"], self.p_moyen, BLANC, (W / 2, H / 2 + 12), alpha=k)

    def dessiner(self):
        s = self.ecran
        en_jeu = self.etat != "menu" and self.J is not None
        vitesse = ((0.5 if self.eff["ralenti"] > 0 or self.ralenti_mort > 0 else 1) * (2 + min(self.zone, 6) * 0.5)) if self.etat == "jeu" else 1.2
        self.dessiner_decor(s, vitesse)
        if en_jeu:
            self.dessiner_jeu(s)
        self.dessiner_particules(s)
        if en_jeu and self.etat != "fin":
            self.dessiner_joueur(s)
        for t in self.textes:
            self.texte(s, t[0], self.p_moyen if t[5] < 26 else self.p_grand, t[3], (t[1], t[2]), alpha=min(1.0, t[4] * 1.5))
        if en_jeu and self.evenement and self.evenement["type"] == "noir":
            k = min(1.0, (480 - self.evenement["t"]) / 40, self.evenement["t"] / 40)
            self.nuit.set_alpha(int(255 * k))
            s.blit(self.nuit, (self.J["x"] - W, self.J["y"] - H))
        if self.flash > 0:
            f = pygame.Surface((W, H), pygame.SRCALPHA)
            f.fill(self.flashC + (int(self.flash * 64),))
            s.blit(f, (0, 0))
        if en_jeu and self.etat == "jeu" and self.miroir["actif"] > 0:
            pygame.draw.rect(s, (201, 195, 255), (3, 3, W - 6, H - 6), 4)
        if en_jeu:
            self.dessiner_hud(s)
        if self.secousse > 0.5:
            copie = s.copy()
            s.fill(FOND)
            s.blit(copie, (random.uniform(-self.secousse, self.secousse), random.uniform(-self.secousse, self.secousse)))
        if self.etat == "pause":
            self.voile(s, 190)
            self.texte(s, "PAUSE", self.p_titre, BLANC, (W / 2, 190), halo=True)
            self.dessiner_boutons(s)
            self.texte(s, "« Terminer » garde ton score. « Menu » abandonne la partie.", self.p_petit, DOUX, (W / 2, 420))
        elif self.etat == "fin" and self.fin_delai <= 0:
            self.dessiner_fin(s)
        elif self.etat == "menu":
            self.voile(s, 150)
            self.dessiner_menu(s)
        pygame.display.flip()

    def voile(self, s, alpha):
        v = pygame.Surface((W, H), pygame.SRCALPHA)
        v.fill((4, 3, 14, alpha))
        s.blit(v, (0, 0))

    def dessiner_fin(self, s):
        self.voile(s, 205)
        f, st = self.fin_info, self.stats
        self.texte(s, f["titre"], self.p_grand, BLANC, (W / 2, 52), halo=True)
        self.texte(s, "—" if self.M.get("entrainement") else fmt(self.score), self.p_titre, OR, (W / 2, 108), halo=True)
        if f["nouveau"]:
            self.texte(s, "- NOUVEAU RECORD -", self.p_normal, CYAN, (W / 2, 148))
        sec = self.tJeu // 60
        cases = [(str(self.zone + 1), "Zone atteinte"), ("%d:%02d" % (sec // 60, sec % 60), "Temps"), (str(st["boss"]), "Boss vaincus"), (str(st["etoiles"]), "Étoiles")]
        for i, (v, n) in enumerate(cases):
            r = pygame.Rect(W / 2 - 300 + i * 152, 166, 144, 56)
            pygame.draw.rect(s, PANNEAU, r, border_radius=10)
            pygame.draw.rect(s, TRAIT, r, 1, border_radius=10)
            self.texte(s, v, self.p_moyen, BLANC, (r.centerx, r.y + 20))
            self.texte(s, n, self.p_petit, DOUX, (r.centerx, r.y + 42))
        pts = st["courbe"]
        if not self.M.get("entrainement") and len(pts) >= 3:
            r = pygame.Rect(W / 2 - 220, 232, 440, 80)
            pygame.draw.rect(s, PANNEAU, r, border_radius=10)
            pygame.draw.rect(s, TRAIT, r, 1, border_radius=10)
            mx = max(1, max(pts))

            def px(i):
                return r.x + 10 + i / (len(pts) - 1) * (r.w - 20)

            def py(v):
                return r.bottom - 14 - v / mx * (r.h - 26)

            for m in st["marques"]:
                x = px(min(m, len(pts) - 1))
                pygame.draw.line(s, (120, 50, 70), (x, r.y + 6), (x, r.bottom - 8))
                self.texte(s, "BOSS", self.p_petit, (255, 138, 165), (x, r.y + 9))
            pygame.draw.lines(s, CYAN, False, [(px(i), py(v)) for i, v in enumerate(pts)], 3)
            self.texte(s, "TON SCORE PENDANT LA PARTIE", self.p_petit, DOUX, (r.x + 12, r.bottom - 6), gauche=True)
        self.texte(s, f["xp"], self.p_normal, DOUX, (W / 2, 330))
        lignes = f["lignes"][:5] + (["... et %d autres" % (len(f["lignes"]) - 5)] if len(f["lignes"]) > 5 else [])
        for i, l in enumerate(lignes):
            self.texte(s, l, self.p_normal, OR, (W / 2, 358 + i * 24))
        self.dessiner_boutons(s)

    # ================= MENUS =================
    def construire_boutons(self):
        B = []
        P = self.P
        v = self.vue
        if self.etat == "pause":
            B = [Bouton((W / 2 - 300, 290, 190, 54), "REPRENDRE", "reprendre"), Bouton((W / 2 - 95, 290, 190, 54), "TERMINER", "terminer"),
                 Bouton((W / 2 + 110, 290, 190, 54), "MENU", "quitter_partie")]
        elif self.etat == "fin":
            B = [Bouton((W / 2 - 200, 528, 190, 54), "REJOUER", "lancer"), Bouton((W / 2 + 10, 528, 190, 54), "MENU", "menu_fin")]
        elif v == "accueil":
            B = [Bouton((W / 2 - 330, 200, 210, 64), "JOUER", "vue:jouer", "8 modes de jeu", CYAN),
                 Bouton((W / 2 - 105, 200, 210, 64), "CLASSEMENT", "vue:classement", "Tes meilleures parties", OR),
                 Bouton((W / 2 + 120, 200, 210, 64), "PROFIL", "vue:profil", "Pseudo, stats, succès", ROSE)]
            for i, (t, a) in enumerate((("Hangar", "vue:hangar"), ("Options", "vue:options"), ("Aide", "vue:aide"), ("Quitter", "quitter"))):
                B.append(Bouton((W / 2 - 290 + i * 148, 470, 136, 42), t, a, petit=True))
        elif v == "jouer":
            for i, m in enumerate(ORDRE_MODES):
                M = MODES[m]
                if m == "jour":
                    sous = "Aujourd'hui : " + fmt(P["jour"]["score"]) if P["jour"].get("date") == aujourdhui() else "Pas encore joué"
                else:
                    sous = "Record : " + fmt(P["records"].get(m, 0)) if M.get("rang") else ("Sans classement" if M.get("zen") else "Sans points")
                B.append(Bouton((W / 2 - 400 + (i % 4) * 200, 80 + (i // 4) * 84, 192, 76), M["nom"], "mode:" + m, M["desc"] + "|" + sous, M["c"], self.mode_choisi == m))
            y = 262
            if self.mode_choisi == "entrainement":
                for i, Z in enumerate(ZONES):
                    ok = i == 0 or P["stats"]["zoneMax"] > i
                    nom = Z["boss"].capitalize().replace("orion", "Orion").replace("vide", "Vide") if ok else "Zone %d à atteindre" % (i + 1)
                    B.append(Bouton((W / 2 - 440 + i * 176, y, 168, 34), nom, "boss:%d" % i, "", Z["c1"], self.boss_choisi == i, ok, True))
                y += 44
            for i, vs in enumerate(VAISSEAUX):
                ok = debloque(vs, P)
                sous = vs["desc"] if ok else ("Record " + fmt(vs["record"]) if "record" in vs else "%d succès" % vs["succes"])
                B.append(Bouton((W / 2 - 438 + i * 146, y + 8, 140, 96), vs["nom"], "vaisseau:" + vs["id"], sous, vs["c"], self.vaisseau_actuel()["id"] == vs["id"], ok))
            B.append(Bouton((W / 2 - 200, 528, 220, 54), "DÉCOLLER", "lancer"))
            B.append(Bouton((W / 2 + 40, 534, 160, 42), "Retour", "vue:accueil", petit=True))
        elif v == "classement":
            noms = [(m, MODES[m]["nom"]) for m in ORDRE_MODES if MODES[m].get("rang")] + [("niveau", "NIVEAU")]
            for i, (m, n) in enumerate(noms):
                B.append(Bouton((W / 2 - 434 + i * 124, 92, 118, 34), n.title(), "onglet:" + m, "", OR, self.onglet == m, True, True))
            B.append(Bouton((W / 2 - 80, 534, 160, 42), "Retour", "vue:accueil", petit=True))
        elif v == "profil":
            B = [Bouton((W / 2 + 120, 150, 150, 42), "Enregistrer", "pseudo", petit=True),
                 Bouton((W / 2 - 290, 474, 180, 42), "Succès (%d/%d)" % (len(P["succes"]), len(SUCCES)), "vue:succes", petit=True),
                 Bouton((W / 2 - 90, 474, 180, 42), "Personnaliser", "vue:perso", petit=True),
                 Bouton((W / 2 + 110, 474, 180, 42), "Retour", "vue:accueil", petit=True)]
        elif v == "succes":
            B = [Bouton((W / 2 - 80, 548, 160, 40), "Retour", "vue:profil", petit=True)]
        elif v == "perso":
            nvi, ns = niveau(P["xp"])[0], len(P["succes"])
            lignes = [("couleur", COULEURS, lambda it: nvi >= it["niveau"]), ("trainee", TRAINEES, lambda it: ns >= it["succes"]),
                      ("titre", TITRES, lambda it: not it.get("succes") or it["succes"] in P["succes"]),
                      ("cadre", CADRES, lambda it: (it["succes"] in P["succes"]) if it.get("succes") else nvi >= it["niveau"])]

            def condition(it):
                if it.get("succes") and isinstance(it["succes"], str):
                    sid, nom, desc, test, secret = NOMS_SUCCES[it["succes"]]
                    return "Se débloque avec un succès secret" if secret else "Se débloque avec le succès « %s »" % nom
                if "niveau" in it:
                    return "Se débloque au niveau %s" % NIVEAUX[it["niveau"]][0]
                return "Se débloque avec %d succès" % it["succes"]

            y = 100
            for cle, liste, ok in lignes:
                parligne = 6
                for i, it in enumerate(liste):
                    xx = W / 2 - parligne * 72 + (i % parligne) * 144
                    yy = y + (i // parligne) * 40
                    B.append(Bouton((xx, yy, 138, 34), it["nom"], "perso:%s:%s" % (cle, it["id"]), "", it.get("c", OR) if not it.get("arc") else (192, 140, 255),
                                    P[cle] == it["id"], ok(it), True))
                    if not ok(it):
                        B[-1].aide = condition(it)
                y += 40 * ((len(liste) - 1) // parligne + 1) + 50
            B.append(Bouton((W / 2 - 80, 548, 160, 40), "Retour", "vue:profil", petit=True))
        elif v == "hangar":
            for i, a in enumerate(AMELIO):
                n = P["amelio"][a["id"]]
                t = "Maximum" if n >= 3 else "Améliorer · %s" % fmt(COUTS[n])
                B.append(Bouton((W / 2 + 120, 152 + i * 66, 200, 44), t, "acheter:" + a["id"], "", CYAN, False, n < 3 and P["poussiere"] >= COUTS[n], True))
            B.append(Bouton((W / 2 - 80, 534, 160, 42), "Retour", "vue:accueil", petit=True))
        elif v == "options":
            for i, (a, nom) in enumerate((("haut", "Monter"), ("bas", "Descendre"), ("gauche", "Reculer"), ("droite", "Avancer"), ("ruee", "Ruée"))):
                t = "Appuie..." if self.attente_touche == a else P["touches"][a].upper().replace("SPACE", "ESPACE")
                B.append(Bouton((W / 2 + 40, 110 + i * 50, 160, 40), t, "touche:" + a, nom, OR if self.attente_touche == a else CYAN, False, True, True))
            for i, nom in enumerate(("Musique", "Effets")):
                B.append(Bouton((W / 2 + 40, 370 + i * 50, 70, 40), "-", "vol:%d:-" % i, nom, CYAN, False, True, True))
                B.append(Bouton((W / 2 + 130, 370 + i * 50, 70, 40), "+", "vol:%d:+" % i, "", CYAN, False, True, True))
            B.append(Bouton((W / 2 - 200, 534, 200, 42), "Touches par défaut", "defaut", petit=True))
            B.append(Bouton((W / 2 + 20, 534, 160, 42), "Retour", "vue:accueil", petit=True))
        elif v == "aide":
            B = [Bouton((W / 2 - 250, 548, 150, 40), "< Page", "aide:-", petit=True), Bouton((W / 2 - 80, 548, 160, 40), "Retour", "vue:accueil", petit=True),
                 Bouton((W / 2 + 100, 548, 150, 40), "Page >", "aide:+", petit=True)]
        self.boutons = B
        if self.focus >= len(B):
            self.focus = max(0, len(B) - 1)

    def dessiner_bouton(self, s, b, focus):
        c = b.couleur
        fond = mul(c, 0.16) if (b.choisi or focus) else PANNEAU
        if not b.actif:
            fond = (10, 8, 24)
        if b.choisi or focus:
            self.halo(s, b.rect.centerx, b.rect.centery, max(b.rect.w, b.rect.h) // 2 + 20, c, 0.25)
        pygame.draw.rect(s, fond, b.rect, border_radius=12)
        bord = BLANC if focus else (c if b.choisi else TRAIT)
        pygame.draw.rect(s, bord if b.actif else (40, 38, 70), b.rect, 2 if (focus or b.choisi) else 1, border_radius=12)
        k = 1.0 if b.actif else 0.45
        police = self.p_normal if b.petit else self.p_moyen
        if b.petit and b.sous and b.action.startswith(("touche", "vol")):
            self.texte(s, b.sous, self.p_normal, DOUX, (b.rect.x - 220, b.rect.centery), gauche=True)
            self.texte(s, b.texte, police, BLANC, b.rect.center, alpha=k)
            return
        if b.sous and not b.petit:
            haut = b.rect.y + 22 if "|" in b.sous else b.rect.y + 26
            if b.action.startswith("vaisseau"):
                vs = next(x for x in VAISSEAUX if x["id"] == b.action.split(":")[1])
                self.dessiner_vaisseau(s, vs, b.rect.centerx, b.rect.y + 30, 1, 0, 0.6 if b.actif else 0, self.couleur_vaisseau(vs) if b.actif else (90, 95, 128))
                self.texte(s, b.texte, self.p_normal, BLANC, (b.rect.centerx, b.rect.y + 62), alpha=k)
                self.texte(s, b.sous, self.p_petit, DOUX, (b.rect.centerx, b.rect.y + 82), alpha=k)
                return
            self.texte(s, b.texte, self.p_normal if "|" in b.sous else police, BLANC, (b.rect.centerx, haut), alpha=k)
            for i, l in enumerate(b.sous.split("|")):
                self.texte(s, l, self.p_petit, BLANC if i else DOUX, (b.rect.centerx, haut + 22 + i * 18), alpha=k)
        else:
            if police.size(b.texte)[0] > b.rect.w - 10:
                police = self.p_petit
            self.texte(s, b.texte, police, BLANC, b.rect.center, alpha=k)

    def dessiner_boutons(self, s):
        self.construire_boutons()
        for i, b in enumerate(self.boutons):
            self.dessiner_bouton(s, b, i == self.focus)
        if self.boutons and self.etat == "menu" and getattr(self.boutons[self.focus], "aide", ""):
            self.texte(s, self.boutons[self.focus].aide, self.p_normal, OR, (W / 2, 515))

    def panneau(self, s, r):
        pygame.draw.rect(s, PANNEAU, r, border_radius=12)
        pygame.draw.rect(s, TRAIT, r, 1, border_radius=12)

    def dessiner_menu(self, s):
        P, v = self.P, self.vue
        titres = dict(jouer="JOUER", classement="CLASSEMENT", profil="PROFIL", succes="SUCCÈS", perso="PERSONNALISER", hangar="HANGAR", options="OPTIONS", aide="AIDE")
        if v == "accueil":
            self.texte(s, "ESQUIVE COSMIQUE", self.p_titre, (180, 150, 255), (W / 2, 110), halo=True)
            if P["pseudo"]:
                t = "Pilote %s  ·  %s  ·  record %s  ·  %s poussières" % (P["pseudo"], niveau(P["xp"])[1], fmt(meilleur_record(P)), fmt(P["poussiere"]))
            else:
                t = "Crée ton profil (bouton PROFIL) pour commencer"
            self.texte(s, t, self.p_normal, DOUX, (W / 2, 168))
            r = pygame.Rect(W / 2 - 280, 284, 560, 172)
            self.panneau(s, r)
            self.texte(s, "MISSIONS DU JOUR  ·  100 XP + 50 POUSSIÈRES CHACUNE", self.p_petit, DOUX, (r.x + 16, r.y + 18), gauche=True)
            for i, m in enumerate(self.missions_du_jour()):
                d = next((x for x in MISSIONS if x["id"] == m["id"]), None)
                if not d:
                    continue
                y = r.y + 50 + i * 40
                c = VERT if m["fait"] else BLANC
                self.texte(s, d["t"](d["n"]), self.p_normal, c, (r.x + 16, y), gauche=True)
                prog = "Fait" if m["fait"] else "%s / %s" % (fmt(min(m["prog"], d["n"])), fmt(d["n"]))
                rr = self.p_petit.render(prog, True, DOUX)
                s.blit(rr, rr.get_rect(midright=(r.right - 16, y)))
                pygame.draw.rect(s, (40, 36, 60), (r.x + 16, y + 13, r.w - 32, 4))
                pygame.draw.rect(s, VERT if m["fait"] else OR, (r.x + 16, y + 13, (r.w - 32) * min(1, m["prog"] / d["n"]), 4))
        elif v in titres:
            self.texte(s, titres[v], self.p_grand, BLANC, (W / 2, 44), halo=True)
        if v == "classement":
            self.dessiner_classement(s)
        elif v == "profil":
            self.dessiner_profil(s)
        elif v == "succes":
            self.dessiner_succes(s)
        elif v == "perso":
            for i, t in enumerate(("COULEUR DU VAISSEAU", "TRAÎNÉE DU RÉACTEUR", "TITRE", "CADRE DU PSEUDO")):
                y = [88, 178, 268, 398][i]
                self.texte(s, t, self.p_petit, DOUX, (W / 2, y))
        elif v == "hangar":
            self.texte(s, "Chaque étoile ramassée donne 1 poussière d'étoile. Solde : %s" % fmt(P["poussiere"]), self.p_normal, OR, (W / 2, 100))
            for i, a in enumerate(AMELIO):
                n = P["amelio"][a["id"]]
                r = pygame.Rect(W / 2 - 330, 144 + i * 66, 664, 60)
                self.panneau(s, r)
                self.texte(s, a["nom"], self.p_normal, BLANC, (r.x + 16, r.y + 20), gauche=True)
                d = a["desc"] if isinstance(a["desc"], str) else ("Prochain : " + a["desc"][n] if n < 3 else a["desc"][2])
                self.texte(s, d, self.p_petit, DOUX, (r.x + 16, r.y + 42), gauche=True)
                for k in range(3):
                    pygame.draw.rect(s, CYAN if k < n else (40, 36, 60), (r.x + 360 + k * 20, r.y + 26, 14, 8), border_radius=3)
            self.texte(s, "Les améliorations marchent partout, sauf dans le Défi du jour.", self.p_petit, DOUX, (W / 2, 482))
            if self.message:
                self.texte(s, self.message, self.p_normal, OR, (W / 2, 508))
        elif v == "options":
            self.texte(s, "Les flèches marchent toujours, en plus de tes touches.", self.p_petit, DOUX, (W / 2, 82))
            for i, val in enumerate(P["volumes"]):
                self.texte(s, "%d %%" % val, self.p_normal, BLANC, (W / 2 + 250, 390 + i * 50))
            if self.message:
                self.texte(s, self.message, self.p_normal, OR, (W / 2, 500))
        elif v == "aide":
            self.dessiner_aide(s)
        self.dessiner_boutons(s)

    def dessiner_classement(self, s):
        P = self.P
        r = pygame.Rect(W / 2 - 300, 140, 600, 380)
        self.panneau(s, r)
        if self.onglet == "niveau":
            i, nom, mn, mx = niveau(P["xp"])
            lignes = [("1", P["pseudo"] or "Toi", fmt(P["xp"]) + " XP", nom)]
            note = "Ton niveau d'expérience"
        else:
            parties = [h for h in P["historique"] if h["mode"] == self.onglet]
            if self.onglet == "jour":
                parties = [h for h in parties if h.get("date") == aujourdhui()]
            lignes = [(str(k + 1), h.get("date", ""), fmt(h["score"]), "") for k, h in enumerate(parties[:10])]
            note = "Tes 10 meilleures parties dans ce mode" + (" (aujourd'hui)" if self.onglet == "jour" else "")
        self.texte(s, note, self.p_petit, DOUX, (W / 2, 160))
        for k, (a, b, c, d) in enumerate(lignes):
            y = 196 + k * 32
            couleur = [OR, (212, 219, 239), (227, 161, 115)][k] if k < 3 else BLANC
            self.texte(s, a, self.p_normal, couleur, (r.x + 30, y))
            self.texte(s, b, self.p_normal, BLANC, (r.x + 70, y), gauche=True)
            rr = self.p_normal.render(c, True, BLANC)
            s.blit(rr, rr.get_rect(midright=(r.right - 120 if d else r.right - 30, y)))
            if d:
                rr = self.p_petit.render(d, True, OR)
                s.blit(rr, rr.get_rect(midright=(r.right - 20, y)))
        if not lignes:
            self.texte(s, "Aucune partie ici pour l'instant. Joue !", self.p_normal, DOUX, r.center)

    def dessiner_profil(self, s):
        P = self.P
        i, nom, mn, mx = niveau(P["xp"])
        self.texte(s, nom, self.p_moyen, OR, (W / 2 - 220, 92), gauche=True)
        t = "Niveau %d · %s / %s XP" % (i + 1, fmt(P["xp"]), fmt(mx)) if mx else "Niveau max · %s XP" % fmt(P["xp"])
        rr = self.p_petit.render(t, True, DOUX)
        s.blit(rr, rr.get_rect(midright=(W / 2 + 220, 92)))
        pygame.draw.rect(s, (40, 36, 60), (W / 2 - 220, 108, 440, 8), border_radius=4)
        k = min(1, (P["xp"] - mn) / (mx - mn)) if mx else 1
        pygame.draw.rect(s, OR, (W / 2 - 220, 108, 440 * k, 8), border_radius=4)
        r = pygame.Rect(W / 2 - 220, 150, 330, 42)
        pygame.draw.rect(s, (8, 6, 20), r, border_radius=10)
        pygame.draw.rect(s, CYAN, r, 2, border_radius=10)
        curseur = "|" if (self.temps // 30) % 2 else ""
        self.texte(s, (self.saisie or "") + curseur if self.saisie or curseur else "Tape ton pseudo", self.p_moyen, BLANC if self.saisie else DOUX, r.center)
        self.texte(s, "Tape ton pseudo au clavier, puis Entrée ou « Enregistrer ». Un seul profil par ordinateur.", self.p_petit, DOUX, (W / 2, 210))
        if self.message:
            self.texte(s, self.message, self.p_normal, OR, (W / 2, 236))
        st = P["stats"]
        cases = [("Parties", fmt(st["parties"])), ("Meilleur score", fmt(meilleur_record(P))), ("Zone max", str(st["zoneMax"])), ("Combo max", "x%d" % st["comboMax"]),
                 ("Étoiles", fmt(st["etoiles"])), ("Boss vaincus", fmt(st["boss"])), ("Missions", fmt(st["missions"])), ("Temps de vol", "%d min" % (st["temps"] // 3600))]
        for j, (n, v) in enumerate(cases):
            rr = pygame.Rect(W / 2 - 300 + (j % 4) * 152, 262 + (j // 4) * 96, 144, 84)
            self.panneau(s, rr)
            self.texte(s, v, self.p_moyen, BLANC, (rr.centerx, rr.y + 32))
            self.texte(s, n, self.p_petit, DOUX, (rr.centerx, rr.y + 60))

    def dessiner_succes(self, s):
        P = self.P
        self.texte(s, "%d sur %d · ils débloquent vaisseaux, traînées et titres" % (len(P["succes"]), len(SUCCES)), self.p_petit, DOUX, (W / 2, 78))
        for j, (sid, nom, desc, test, secret) in enumerate(SUCCES):
            ok = sid in P["succes"]
            cache = secret and not ok
            r = pygame.Rect(18 + (j % 3) * 292, 94 + (j // 3) * 45, 284, 41)
            pygame.draw.rect(s, PANNEAU, r, border_radius=8)
            pygame.draw.rect(s, OR if ok else TRAIT, r, 1, border_radius=8)
            k = 1.0 if ok else 0.55
            pts = [(r.x + 13 + math.cos(-math.pi / 2 + i * math.pi / 5) * (3 if i % 2 else 7), r.y + 14 + math.sin(-math.pi / 2 + i * math.pi / 5) * (3 if i % 2 else 7)) for i in range(10)]
            pygame.draw.polygon(s, OR if ok else TRAIT, pts, 0 if ok else 1)
            self.texte(s, "???" if cache else nom, self.p_petit, OR if ok else BLANC, (r.x + 26, r.y + 13), gauche=True, alpha=k)
            self.texte(s, "Succès secret" if cache else desc, self.p_petit, DOUX, (r.x + 26, r.y + 30), gauche=True, alpha=k)

    def pages_aide(self):
        t = self.P["touches"]
        return [
            ("COMMANDES ET POINTS", [
                "Bouger : %s %s %s %s ou les flèches." % (t["haut"].upper(), t["gauche"].upper(), t["bas"].upper(), t["droite"].upper()),
                "Ruée : %s. Invincible un instant, puis elle se recharge." % t["ruee"].upper().replace("SPACE", "ESPACE"),
                "P ou Échap : pause (tu peux y terminer la partie). M : couper le son.",
                "Étoiles : enchaîne-les pour monter le combo. 1 étoile = 1 poussière.",
                "Frôlés : passer tout près d'un obstacle rapporte des points.",
                "Toutes les 30 s, un boss arrive : survis jusqu'à ce que sa barre se vide.",
                "Le boss de la zone 5 est le boss final, en 3 phases.",
            ]),
            ("MODES", ["%s : %s." % (M["nom"].capitalize(), M["desc"]) for M in MODES.values()]),
            ("ENNEMIS ET ÉVÉNEMENTS", [
                "Mines : elles s'activent quand tu approches et explosent 1 s après.",
                "Chasseurs : petits vaisseaux rouges qui te suivent.",
                "Trous noirs : ils t'attirent vers leur cœur.",
                "Comètes : une alerte rouge prévient avant leur passage.",
                "Murs de débris : trouve le passage.",
                "Événements (dès la zone 2) : pluie d'étoiles, tempête, zone sombre.",
                "Le laser détruit roches, mines et chasseurs.",
            ]),
            ("BONUS", ["%s : %s" % (b["nom"].capitalize(), b["desc"]) for b in BONUS.values()]),
            ("PROGRESSION", [
                "Missions du jour : 3 par jour, 100 XP et 50 poussières chacune.",
                "Hangar : dépense ta poussière d'étoile en améliorations.",
                "Niveaux : ils débloquent couleurs et cadres.",
                "Succès : ils débloquent vaisseaux, traînées et titres.",
                "Certains succès sont secrets !",
            ]),
        ]

    def dessiner_aide(self, s):
        pages = self.pages_aide()
        self.page_aide %= len(pages)
        titre, lignes = pages[self.page_aide]
        self.texte(s, "%s  (%d/%d)" % (titre, self.page_aide + 1, len(pages)), self.p_moyen, OR, (W / 2, 100))
        for i, l in enumerate(lignes):
            self.texte(s, l, self.p_normal, BLANC, (W / 2 - 360, 150 + i * 38), gauche=True)

    # ================= ACTIONS =================
    def aller(self, vue):
        if vue == "jouer" and not self.P["pseudo"]:
            vue = "profil"
            self.message = "Choisis d'abord un pseudo."
        else:
            self.message = ""
        self.vue, self.focus, self.attente_touche = vue, 0, None
        self.saisie = self.P["pseudo"]

    def valider_pseudo(self):
        p = " ".join(self.saisie.split())
        if len(p) < 2:
            self.message = "Ton pseudo doit faire au moins 2 caractères."
            return
        if not all(c.isalnum() or c in " _.-" for c in p):
            self.message = "Seulement des lettres, des chiffres, des espaces, - _ ou ."
            return
        ancien = self.P["pseudo"]
        self.P["pseudo"] = p
        self.saisie = p
        self.sauver()
        self.message = "Pseudo modifié ! Tes scores sont gardés." if ancien and ancien != p else "Profil enregistré ! Tu peux jouer."

    def action(self, a):
        P = self.P
        if a.startswith("vue:"):
            self.aller(a[4:])
        elif a == "quitter":
            pygame.quit()
            sys.exit()
        elif a.startswith("mode:"):
            self.mode_choisi = a[5:]
        elif a.startswith("boss:"):
            self.boss_choisi = int(a[5:])
        elif a.startswith("vaisseau:"):
            P["vaisseau"] = a[9:]
            self.sauver()
        elif a == "lancer":
            self.nouvelle_partie()
        elif a.startswith("onglet:"):
            self.onglet = a[7:]
        elif a == "pseudo":
            self.valider_pseudo()
        elif a.startswith("perso:"):
            _, cle, ident = a.split(":")
            P[cle] = ident
            self.sauver()
            self.son.jouer("bonus")
        elif a.startswith("acheter:"):
            ident = a[8:]
            n = P["amelio"][ident]
            if n < 3 and P["poussiere"] >= COUTS[n]:
                P["poussiere"] -= COUTS[n]
                P["amelio"][ident] = n + 1
                self.son.jouer("achat")
                nom = next(x["nom"] for x in AMELIO if x["id"] == ident).capitalize()
                self.message = "%s amélioré au niveau %d !" % (nom, n + 1)
                if n + 1 >= 3 and "mecano" not in P["succes"]:
                    P["succes"].append("mecano")
                    self.message += " Succès : Mécanicien !"
                self.sauver()
        elif a.startswith("touche:"):
            self.attente_touche = a[7:]
            self.message = "Appuie sur la nouvelle touche (Échap pour annuler)."
        elif a.startswith("vol:"):
            _, i, sens = a.split(":")
            i = int(i)
            P["volumes"][i] = max(0, min(100, P["volumes"][i] + (10 if sens == "+" else -10)))
            self.son.regler_volumes(*P["volumes"])
            self.son.jouer("etoile3")
            self.sauver()
        elif a == "defaut":
            P["touches"] = dict(haut="z", bas="s", gauche="q", droite="d", ruee="space")
            self.message = "Touches remises par défaut."
            self.sauver()
        elif a.startswith("aide:"):
            self.page_aide += 1 if a.endswith("+") else -1
        elif a == "reprendre":
            self.etat = "jeu"
            self.son.musique(True, self.M.get("zen", False))
        elif a == "terminer":
            self.etat = "jeu"
            self.fin_partie()
        elif a == "quitter_partie":
            self.etat, self.zone, self.decor_prec = "menu", 0, -1
            self.son.musique(False)
            self.aller("accueil")
        elif a == "menu_fin":
            self.etat, self.zone, self.decor_prec = "menu", 0, -1
            self.aller("accueil")

    def touche_menu(self, e):
        if self.attente_touche:
            nom = pygame.key.name(e.key)
            if e.key == pygame.K_ESCAPE:
                self.attente_touche, self.message = None, ""
            elif nom in ("p", "m", "return", "tab", "escape"):
                self.message = "Cette touche sert déjà. Choisis-en une autre."
                self.attente_touche = None
            else:
                t = self.P["touches"]
                autre = next((k for k, v in t.items() if v == nom and k != self.attente_touche), None)
                if autre:
                    t[autre] = t[self.attente_touche]
                t[self.attente_touche] = nom
                self.message = "Touches échangées." if autre else "Touche enregistrée."
                self.attente_touche = None
                self.sauver()
            return
        if self.etat == "menu" and self.vue == "profil":
            if e.key == pygame.K_BACKSPACE:
                self.saisie = self.saisie[:-1]
                return
            if e.key in (pygame.K_RETURN, pygame.K_KP_ENTER) and self.focus == 0:
                self.valider_pseudo()
                return
            if e.unicode and e.unicode.isprintable() and len(self.saisie) < 16 and e.key not in (pygame.K_UP, pygame.K_DOWN, pygame.K_LEFT, pygame.K_RIGHT):
                self.saisie += e.unicode
                return
        if e.key in (pygame.K_UP, pygame.K_LEFT):
            self.focus = (self.focus - 1) % max(1, len(self.boutons))
        elif e.key in (pygame.K_DOWN, pygame.K_RIGHT, pygame.K_TAB):
            self.focus = (self.focus + 1) % max(1, len(self.boutons))
        elif e.key in (pygame.K_RETURN, pygame.K_KP_ENTER, pygame.K_SPACE):
            if self.boutons and self.boutons[self.focus].actif:
                self.action(self.boutons[self.focus].action)
        elif e.key == pygame.K_ESCAPE:
            if self.etat == "pause":
                self.action("reprendre")
            elif self.etat == "fin":
                self.action("menu_fin")
            elif self.vue in ("succes", "perso"):
                self.aller("profil")
            elif self.vue != "accueil":
                self.aller("accueil")
        elif e.key == pygame.K_m and self.vue != "profil":
            self.son.basculer(False)
            self.P["son"] = self.son.actif
            self.sauver()

    def evenements(self):
        for e in pygame.event.get():
            if e.type == pygame.QUIT:
                pygame.quit()
                sys.exit()
            if self.etat == "jeu":
                if e.type == pygame.KEYDOWN:
                    if e.key in (pygame.K_p, pygame.K_ESCAPE):
                        self.etat = "pause"
                        self.focus = 0
                        self.son.musique(False)
                    elif e.key == pygame.K_m:
                        self.son.basculer(True, self.M.get("zen", False))
                        self.P["son"] = self.son.actif
                    elif pygame.key.name(e.key) == self.P["touches"]["ruee"]:
                        self.ruee()
                elif e.type == pygame.WINDOWFOCUSLOST:
                    self.etat = "pause"
                    self.son.musique(False)
                continue
            if self.etat == "fin" and self.fin_delai > 0:
                continue
            if e.type == pygame.KEYDOWN:
                self.construire_boutons()
                self.touche_menu(e)
            elif e.type == pygame.MOUSEMOTION:
                for i, b in enumerate(self.boutons):
                    if b.rect.collidepoint(e.pos):
                        self.focus = i
            elif e.type == pygame.MOUSEBUTTONDOWN and e.button == 1:
                for i, b in enumerate(self.boutons):
                    if b.rect.collidepoint(e.pos) and b.actif:
                        self.focus = i
                        self.action(b.action)
                        break

    def lancer(self):
        while True:
            self.evenements()
            self.maj()
            self.dessiner()
            self.horloge.tick(FPS)


if __name__ == "__main__":
    Jeu().lancer()
