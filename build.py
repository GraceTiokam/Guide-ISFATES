#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Génère le site statique (fr/ et de/) à partir de src/.

Usage : python3 build.py
Dépendances : Python 3.9+, beautifulsoup4, Pillow.
"""
import html
import json
import os
import re
import shutil
import sys
import unicodedata

from bs4 import BeautifulSoup, NavigableString
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, "src"))
import importlib.util

def _load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, "src", name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

CFG = _load("site")
TOOLS = _load("tools")
FICHE = _load("fiches")
BASE_URL = "https://gracetiokam.github.io/Guide-ISFATES/"
LANGS = ("fr", "de")
OTHER = {"fr": "de", "de": "fr"}
ASSET_V = "4"

T = {
    "fr": {
        "skip": "Aller au contenu", "home": "Accueil", "menu": "Menu", "close": "Fermer",
        "search": "Rechercher", "search_ph": "Rechercher dans le guide…",
        "switch": "Deutsch", "switch_lbl": "Diese Seite auf Deutsch",
        "on_page": "Sur cette page", "in_rubric": "Dans cette rubrique",
        "prev": "Page précédente", "next": "Page suivante", "prev_s": "Étape précédente", "next_s": "Étape suivante",
        "back": "Retour au parcours", "pager": "Page précédente et page suivante", "checked": "Dernière vérification", "src_read": "Source officielle relue en", "src_unread": "Source non encore vérifiée : confirme auprès de l’organisme", "reviewed": "Page revue en",
        "disclaimer": "Informations données à titre indicatif : vérifie montants, délais et procédures sur les sites officiels avant chaque démarche.",
        "breadcrumb": "Fil d’Ariane", "mainnav": "Navigation principale",
        "footer_nav": "Plan du site", "tools": "Outils", "top": "Haut de page",
        "where": "Où en es-tu ?", "where_sub": "Sept phases, de la candidature au Master : choisis la tienne.",
        "rubrics": "Toutes les rubriques", "steps": "étapes", "open": "Ouvrir",
        "legend": "Légende des encadrés", "photo": "Photo",
        "start": "Commencer", "see_all": "Voir toute la rubrique",
        "print": "Imprimer",
    },
    "de": {
        "skip": "Zum Inhalt springen", "home": "Startseite", "menu": "Menü", "close": "Schließen",
        "search": "Suchen", "search_ph": "Im Leitfaden suchen …",
        "switch": "Français", "switch_lbl": "Cette page en français",
        "on_page": "Auf dieser Seite", "in_rubric": "In diesem Bereich",
        "prev": "Vorherige Seite", "next": "Nächste Seite", "prev_s": "Vorherige Etappe", "next_s": "Nächste Etappe",
        "back": "Zurück zur Übersicht", "pager": "Vorherige und nächste Seite", "checked": "Zuletzt geprüft", "src_read": "Offizielle Quelle gelesen im", "src_unread": "Quelle noch nicht geprüft: Frag bei der zuständigen Stelle nach", "reviewed": "Seite durchgesehen im",
        "disclaimer": "Angaben ohne Gewähr: Beträge, Fristen und Verfahren vor jedem Schritt auf den offiziellen Websites prüfen.",
        "breadcrumb": "Brotkrumennavigation", "mainnav": "Hauptnavigation",
        "footer_nav": "Seitenübersicht", "tools": "Werkzeuge", "top": "Nach oben",
        "where": "Wo stehst du gerade?", "where_sub": "Sieben Phasen von der Bewerbung bis zum Master: Wähle deine aus.",
        "rubrics": "Alle Bereiche", "steps": "Etappen", "open": "Öffnen",
        "legend": "Legende", "photo": "Foto",
        "start": "Loslegen", "see_all": "Ganzen Bereich ansehen",
        "print": "Drucken",
    },
}

# --------------------------------------------------------------------------
# Chargement
# --------------------------------------------------------------------------
SECTIONS = {}
for fn in sorted(os.listdir(os.path.join(ROOT, "src", "sections"))):
    if fn.endswith(".html"):
        sid = fn[:-5]
        with open(os.path.join(ROOT, "src", "sections", fn), encoding="utf-8") as f:
            SECTIONS[sid] = f.read()

PAGES = CFG.PAGES
BY_KEY = {p["key"]: p for p in PAGES}
RUB = {r[0]: r for r in CFG.RUBRICS}

# id (section ou élément) -> clé de page
ID_PAGE = {}
for p in PAGES:
    for sid in p["sections"]:
        ID_PAGE[sid] = p["key"]
        for m in re.finditer(r'\sid="([^"]+)"', SECTIONS[sid]):
            ID_PAGE.setdefault(m.group(1), p["key"])
for old, key in CFG.LEGACY.items():
    ID_PAGE.setdefault(old, key)

used = {s for p in PAGES for s in p["sections"]} | {"abenteuer"}
missing = set(SECTIONS) - used
if missing:
    sys.exit("Sections non utilisées : %s" % ", ".join(sorted(missing)))

IMG_SIZE = {}
def img_size(src):
    if src not in IMG_SIZE:
        if src.endswith(".svg"):
            m = re.search(r'viewBox="0 0 (\d+) (\d+)"', open(os.path.join(ROOT, src), encoding="utf-8").read(2000))
            IMG_SIZE[src] = (int(m.group(1)), int(m.group(2))) if m else None
            return IMG_SIZE[src]
        try:
            with Image.open(os.path.join(ROOT, src)) as im:
                IMG_SIZE[src] = im.size
        except Exception:
            IMG_SIZE[src] = None
    return IMG_SIZE[src]

with open(os.path.join(ROOT, "src", "icons.svg"), encoding="utf-8") as f:
    SPRITE = {m.group(1): m.group(0) for m in re.finditer(r'<symbol id="([^"]+)".*?</symbol>', f.read(), re.S)}

DECOR = {"team_illu.png", "dokumente_icon.png", "pruefung_illu.png", "apps_illu.jpg", "route_illu.jpg",
         "absolventen_illu.jpg", "faq_illu.svg", "reisekarte.jpg", "laptop_pass.jpg", "haende_pass.jpg",
         "pont_adolphe.jpg", "lemet_busse.jpg", "wohnheim.jpg", "saar_nacht.jpg", "intl_events.jpg",
         "htw_herbst.jpg", "diva_soirees.jpg", "diva_veranstaltungen.jpg", "diva_entdeckungen.jpg",
         "diva_rencontres.jpg", "europa_galerie.jpg", "st_johanner_markt.jpg", "saarbruecker_schloss.jpg",
         "df_park.jpg", "reseau_entreprises.jpg", "htw_tools.jpg"}

# --------------------------------------------------------------------------
# Adresses
# --------------------------------------------------------------------------
def page_path(key, lang):
    if key == "home":
        return "%s/index.html" % lang
    return "%s/%s/index.html" % (lang, BY_KEY[key]["slug"][lang])

def page_url(key, lang, frm):
    """URL relative de la page `key` depuis le fichier `frm`."""
    depth = frm.count("/")
    pre = "../" * depth
    if key == "home":
        return pre + lang + "/"
    return pre + lang + "/" + BY_KEY[key]["slug"][lang] + "/"

def rel_root(frm):
    return "../" * frm.count("/")

def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return s[:60] or "s"

def esc(s):
    return html.escape(s, quote=True)

def icon(name, cls="i"):
    return '<svg class="%s" aria-hidden="true"><use href="#i-%s"/></svg>' % (cls, name)

def flag(code):
    return '<svg class="flag-i" aria-hidden="true"><use href="#f-%s"/></svg>' % code

# --------------------------------------------------------------------------
# Transformation d'un fragment pour une langue
# --------------------------------------------------------------------------
STYLE_FIXES = [
    (re.compile(r"text-transform\s*:\s*uppercase\s*;?", re.I), ""),
    (re.compile(r"letter-spacing\s*:[^;\"]*;?", re.I), ""),
    (re.compile(r"(background(?:-color)?\s*:\s*var\(--(?:yellow|orange|blue|yellow-soft)\)[^\"]*?)color\s*:\s*#fff(?:fff)?\b", re.I),
     r"\1color:var(--ink)"),
    (re.compile(r"(?<![-\w])color\s*:\s*var\(--orange\)", re.I), "color:var(--orange-t)"),
    (re.compile(r"(?<![-\w])color\s*:\s*var\(--blue\)", re.I), "color:var(--blue-t)"),
    (re.compile(r"font-family\s*:\s*var\(--hand\)\s*;?", re.I), ""),
    (re.compile(r"(?<![-\w])color\s*:\s*(#d9a800|#E07A00)", re.I), "color:var(--orange-t)"),
    (re.compile(r"(?<![-\w])color\s*:\s*#0a8cc4", re.I), "color:var(--blue-t)"),
    (re.compile(r"(?<![-\w])color\s*:\s*#E1000F", re.I), "color:#B0000B"),
    (re.compile(r"(?<![-\w])color\s*:\s*(#1e9e44|var\(--green\))", re.I), "color:#22603F"),
    (re.compile(r"^color\s*:\s*#fff$", re.I), "color:var(--ink)"),
    (re.compile(r"^color\s*:\s*var\(--yellow\)", re.I), "color:var(--ink);background:var(--yellow);padding:0 .2em;border-radius:3px"),
    (re.compile(r"(?<![-\w])(max-width|width)\s*:\s*(\d+)px", re.I), r"\1:min(100%,\2px)"),
    (re.compile(r"flex\s*:\s*1 1 (\d+)px", re.I), r"flex:1 1 min(100%,\1px)"),
    (re.compile(r"(?<![-\w])flex\s*:\s*1(?=\s*;|\s*$)", re.I), "flex:1 1 min(100%,220px)"),
]

def fix_style(st):
    for rx, rep in STYLE_FIXES:
        st = rx.sub(rep, st)
    return st.strip().strip(";").strip()

CALLOUT = {"fr": {"must": "Obligatoire", "warn": "Attention", "reco": "Recommandé par l’organisme", "info": "À savoir", "ok": "Conseil"},
           "de": {"must": "Pflicht", "warn": "Achtung", "reco": "Von der Stelle empfohlen", "info": "Gut zu wissen", "ok": "Tipp"}}

def localize(soup, lang):
    other = OTHER[lang]
    for el in soup.select('[lang="%s"]' % other):
        cls = el.get("class") or []
        if other in cls:
            el.decompose()
    for el in soup.select('[lang="%s"]' % lang):
        cls = el.get("class") or []
        if lang in cls:
            # la page entière est dans cette langue : on retire l'enveloppe
            if el.name == "span" and len(el.attrs) == 2:
                el.unwrap()
            else:
                del el["lang"]
                el["class"] = [c for c in cls if c != lang]
                if not el["class"]:
                    del el["class"]

def rewrite(soup, lang, frm, page_key):
    root = rel_root(frm)
    for a in soup.find_all("a", href=True):
        h = a["href"]
        if h.startswith("#") and not h.startswith("#i-") and not h.startswith("#f-"):
            tid = h[1:]
            tk = ID_PAGE.get(tid)
            if tk and tk != page_key:
                a["href"] = page_url(tk, lang, frm) + ("" if tid in CFG.LEGACY else "#" + tid)
        elif h.startswith("http"):
            a["rel"] = "noopener"
            a["target"] = "_blank"
    for el in soup.find_all(style=True):
        st = fix_style(el["style"])
        if st:
            el["style"] = st
        else:
            del el["style"]
    for img in soup.find_all("img"):
        src = img["src"]
        size = img_size(src)
        img["src"] = root + src
        if size and "data-zoom" not in img.attrs:
            img["width"], img["height"] = str(size[0]), str(size[1])
        elif size:
            img["width"], img["height"] = str(size[0]), str(size[1])
        img["loading"] = "lazy"
        img["decoding"] = "async"
        base = os.path.basename(src)
        cls = img.get("class") or []
        if base in DECOR or "illu" in cls or "torn" in cls:
            cls = [c for c in cls if c != "torn"] + ["decor"]
            img["alt"] = ""
        if base.startswith("qr_"):
            cls.append("qr-img")
        if cls:
            img["class"] = cls
    for c in soup.select("[data-count-for]"):
        lst = soup.select_one('.todo[data-key="%s"]' % c["data-count-for"])
        if lst is None:
            sys.exit("Compteur sans liste : %s" % c["data-count-for"])
        c.string = "0 / %d" % len(lst.select("input[type=checkbox]"))
    for co in soup.select(".callout"):
        kind = next((k for k in ("warn", "reco", "info", "ok") if k in co["class"]), "must")
        box = next((c for c in co.find_all(["p", "div"], recursive=False)), None)
        if box is not None:
            lab = soup.new_tag("strong", attrs={"class": "co-l"})
            lab.string = CALLOUT[lang][kind]
            box.insert(0, lab)
    for el in soup.select(".hand"):
        el["class"] = [c for c in el["class"] if c != "hand"] + ["note"]
    for el in soup.select(".torn"):
        el["class"] = [c for c in el["class"] if c != "torn"]
    # tableaux : envelopper pour le défilement horizontal
    for t in soup.find_all("table"):
        if not (t.parent and "tbl-wrap" in (t.parent.get("class") or [])):
            w = soup.new_tag("div", attrs={"class": "tbl-wrap", "tabindex": "0", "role": "region",
                                           "aria-label": "Tableau" if lang == "fr" else "Tabelle"})
            t.wrap(w)
    for w in soup.select(".tbl-wrap"):
        w["tabindex"] = "0"

def heading_ids(soup, taken):
    out = []
    for h in soup.find_all(["h3"]):
        txt = h.get_text(" ", strip=True)
        if not txt:
            continue
        if not h.get("id"):
            base = slugify(txt)
            hid, n = base, 2
            while hid in taken:
                hid = "%s-%d" % (base, n); n += 1
            h["id"] = hid
        taken.add(h["id"])
        out.append((h["id"], txt))
    return out

def parse_section(sid, lang, frm, page_key):
    soup = BeautifulSoup(SECTIONS[sid], "html.parser")
    localize(soup, lang)
    rewrite(soup, lang, frm, page_key)
    sec = soup.section
    get = lambda c: sec.find(class_=c, recursive=False)
    h2 = sec.find("h2", recursive=False)
    kicker = get("kicker")
    lead = get("lead")
    body = get("body")
    return {
        "id": sid,
        "kicker": kicker.decode_contents().strip() if kicker else "",
        "title": h2.decode_contents().strip() if h2 else "",
        "title_txt": h2.get_text(" ", strip=True) if h2 else "",
        "lead": lead.decode_contents().strip() if lead else "",
        "photo": sec.get("data-photo"),
        "pos": sec.get("data-photo-pos") or "center",
        "credit": sec.get("data-photo-credit"),
        "soup": soup, "body": body,
    }

def photo_html(src, pos, root, cls, eager=False, credit=None):
    size = img_size(src) or (921, 300)
    small = size[0] < 700
    cap = '<figcaption class="credit">%s</figcaption>' % esc(credit) if credit else ""
    return ('<figure class="%s%s"><img src="%s%s" alt="" width="%d" height="%d" style="object-position:%s" %s>%s</figure>'
            % (cls, " no-sm" if small else "", root, src, size[0], size[1], esc(pos),
               'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"', cap))

# --------------------------------------------------------------------------
# Gabarit
# --------------------------------------------------------------------------
def rubric_pages(rk):
    return [p for p in PAGES if p["rubric"] == rk and not p.get("extra")]

NAV_GROUPS = [
    ("cursus", None), ("candidature", None), ("visa-france", None),
    ("live", ["metz", "sarrebruck", "luxembourg"]),
    ("argent", None), ("sante", None),
    ("stage-master", None), ("aide", None),
]
NAV_LABEL = {"live": {"fr": "Vivre sur place", "de": "Vor Ort leben"}}

def nav_html(lang, frm, cur_key, drawer=False):
    t = T[lang]
    cur_rub = BY_KEY[cur_key]["rubric"] if cur_key in BY_KEY else None
    out = []
    for gi, (g, members) in enumerate(NAV_GROUPS):
        if members is None:
            rk = g
            r = RUB[rk]
            pages = rubric_pages(rk)
            label = r[2][lang]
            is_cur = cur_rub == rk
            items = "".join('<li><a href="%s"%s>%s</a></li>' % (
                page_url(p["key"], lang, frm), ' aria-current="page"' if p["key"] == cur_key else "", esc(p["nav"][lang]))
                for p in pages)
            heads = []
        else:
            label = NAV_LABEL[g][lang]
            is_cur = cur_rub in members or (cur_key == "changer-pays")
            items = ""
            for rk in members:
                r = RUB[rk]
                pages = rubric_pages(rk)
                fl = {"fr": flag("fr"), "de": flag("de"), "lu": flag("lu")}.get(r[4], icon(r[3]))
                items += '<li class="grp"><span class="grp-h">%s %s</span><ul>%s</ul></li>' % (
                    fl, esc(r[1][lang]), "".join('<li><a href="%s"%s>%s</a></li>' % (
                        page_url(p["key"], lang, frm), ' aria-current="page"' if p["key"] == cur_key else "",
                        esc(p["nav"][lang])) for p in pages))
            if g == "live":
                cp = BY_KEY["changer-pays"]
                items += '<li class="grp"><span class="grp-h">%s %s</span><ul><li><a href="%s"%s>%s</a></li></ul></li>' % (
                    icon("transfer"), esc(cp["nav"][lang]), page_url("changer-pays", lang, frm),
                    ' aria-current="page"' if cur_key == "changer-pays" else "", esc(cp["title"][lang]))
        if members is None and len(pages) == 1:
            out.append('<li class="nav-item%s"><a class="nav-btn nav-direct" href="%s"%s>%s</a></li>' % (
                " current" if is_cur else "", page_url(pages[0]["key"], lang, frm),
                ' aria-current="page"' if pages[0]["key"] == cur_key else "", esc(label)))
            continue
        pid = "%s-%s" % ("d" if drawer else "n", g)
        wide = " wide" if members else ""
        out.append(
            '<li class="nav-item%s%s"><button type="button" class="nav-btn" aria-expanded="false" aria-controls="%s">%s%s</button>'
            '<div class="nav-panel" id="%s"><ul>%s</ul></div></li>'
            % (" current" if is_cur else "", wide, pid, esc(label), icon("down", "i chev"), pid, items))
    return "<ul class=\"nav-list\">%s</ul>" % "".join(out)

def sprite_for(htmltext):
    ids = sorted(set(re.findall(r'href="#((?:i|f)-[a-z0-9-]+)"', htmltext)))
    ids += [i for i in ("i-search", "i-x", "i-right", "i-check", "i-link", "i-refresh", "i-party",
                        "i-chevl", "i-chevr", "i-chevc", "i-arrow", "i-up", "i-down", "i-menu") if i not in ids]
    syms = "".join(SPRITE[i] for i in ids if i in SPRITE)
    return '<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false">%s</svg>' % syms

def footer_html(lang, frm):
    t = T[lang]
    root = rel_root(frm)
    cols = []
    for rk, labels, short, ic, cc in CFG.RUBRICS:
        pages = rubric_pages(rk)
        cols.append('<div><h2 class="f-h">%s</h2><ul>%s</ul></div>' % (
            esc(labels[lang]), "".join('<li><a href="%s">%s</a></li>' % (page_url(p["key"], lang, frm), esc(p["nav"][lang])) for p in pages)))
    return (
        '<footer class="site-footer"><div class="wrap">'
        '<div class="f-top"><a class="f-brand" href="%s"><img src="%simages/logo_coqs-192.png" alt="" width="48" height="38">'
        '<span>%s<small>ISFATES-DFHI · Université de Lorraine · htw saar</small></span></a>'
        '<p class="f-areas">Management <span class="dot o"></span> %s <span class="dot b"></span> %s</p></div>'
        '<nav class="f-nav" aria-label="%s">%s</nav>'
        '<p class="f-note">%s %s</p>'
        '<p class="f-meta"><span>%s%s %s</span> <a href="https://www.dfhi-isfates.eu" rel="noopener" target="_blank">www.dfhi-isfates.eu %s</a> <a class="f-cr" href="%s#credits-photos">%s</a> <a class="f-cr" href="%s#signaler">%s</a></p>'
        '</div></footer>'
    ) % (page_url("home", lang, frm), root, esc(CFG.SITE[lang]["name"]),
         "Ingénierie" if lang == "fr" else "Ingenieurwesen", "Informatique" if lang == "fr" else "Informatik",
         t["footer_nav"], "".join(cols), icon("alert"), esc(t["disclaimer"]),
         t["checked"], " :" if lang == "fr" else ":", CFG.LAST_CHECK[lang], icon("ext"),
         page_url("contacts", lang, frm), "Crédits photos" if lang == "fr" else "Bildnachweise",
         page_url("a-propos", lang, frm), "Signaler une erreur" if lang == "fr" else "Fehler melden")

def layout(lang, frm, key, title, desc, main_html, alt_key=None):
    t = T[lang]
    root = rel_root(frm)
    other = OTHER[lang]
    alt_key = alt_key or key
    alt_url = page_url(alt_key, other, frm)
    abs_url = {l: BASE_URL + page_path(alt_key, l)[:-len("index.html")] for l in LANGS}
    head_title = title + " | " + CFG.SITE[lang]["short"] if key != "home" else CFG.SITE[lang]["name"] + " – " + CFG.SITE[lang]["tag"] + " | ISFATES-DFHI"
    chrome = (
        '<a class="skip" href="#main">%(skip)s</a>'
        '<header class="topbar"><div class="tb-in">'
        '<a class="brand" href="%(home)s"><img src="%(root)simages/logo_coqs-192.png" alt="" width="40" height="31">'
        '<span class="brand-t">%(short)s<small>%(tag)s</small></span></a>'
        '<nav class="mainnav" aria-label="%(mainnav)s">%(nav)s</nav>'
        '<div class="tb-act">'
        '<button type="button" class="tb-btn search-btn" data-search aria-label="%(search)s">%(isearch)s<span class="lbl">%(search)s</span><kbd>/</kbd></button>'
        '<a class="tb-btn lang-btn" href="%(alt)s" hreflang="%(other)s" lang="%(other)s" title="%(switch_lbl)s" data-lang-link="%(other)s">%(OTHER)s<span class="sr-only"> – %(switch_lbl)s</span></a>'
        '<button type="button" class="tb-btn menu-btn" aria-expanded="false" aria-controls="drawer" aria-label="%(menu)s">%(imenu)s<span class="lbl">%(menu)s</span></button>'
        '</div></div></header>'
        '<div class="drawer" id="drawer" hidden><div class="drawer-in">'
        '<div class="drawer-head"><span>%(menu)s</span><button type="button" class="tb-btn drawer-close" aria-label="%(close)s">%(ix)s</button></div>'
        '<nav aria-label="%(mainnav)s"><a class="drawer-home" href="%(home)s">%(ihome)s %(homet)s</a>%(dnav)s</nav>'
        '</div></div>'
    ) % dict(skip=t["skip"], home=page_url("home", lang, frm), root=root,
             short=esc(CFG.SITE[lang]["short"]), tag=esc(CFG.SITE[lang]["tag"]), mainnav=t["mainnav"],
             nav=nav_html(lang, frm, key), dnav=nav_html(lang, frm, key, drawer=True),
             search=t["search"], isearch=icon("search"), alt=alt_url, other=other, OTHER=other.upper(),
             switch_lbl=t["switch_lbl"], imenu=icon("menu"), menu=t["menu"], close=t["close"], ix=icon("x"),
             ihome=icon("home"), homet=t["home"])
    foot = footer_html(lang, frm)
    body = chrome + '<main id="main" tabindex="-1">' + main_html + "</main>" + foot
    page = (
        '<!DOCTYPE html>\n<html lang="%(lang)s" data-root="%(root)s" class="no-js">\n<head>\n'
        '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>%(title)s</title>\n<meta name="description" content="%(desc)s">\n'
        '<meta name="theme-color" content="#FFD320">\n'
        '<link rel="canonical" href="%(url)s">\n'
        '<link rel="alternate" hreflang="fr" href="%(url_fr)s">\n<link rel="alternate" hreflang="de" href="%(url_de)s">\n'
        '<link rel="alternate" hreflang="x-default" href="%(base)s">\n'
        '<meta property="og:type" content="website">\n<meta property="og:title" content="%(title)s">\n'
        '<meta property="og:description" content="%(desc)s">\n<meta property="og:url" content="%(url)s">\n'
        '<meta property="og:image" content="%(base)simages/cover_students.jpg">\n<meta property="og:locale" content="%(loc)s">\n'
        '<link rel="icon" href="%(root)simages/logo_coqs-192.png">\n'
        '<link rel="preload" href="%(root)sfonts/league-spartan-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>\n'
        '<link rel="preload" href="%(root)sfonts/league-spartan-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>\n'
        '<link rel="preload" href="%(root)sfonts/jost-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n'
        '<link rel="stylesheet" href="%(root)sassets/css/site.css?v=%(v)s">\n'
        '<script>document.documentElement.classList.replace("no-js","js")</script>\n'
        '</head>\n<body data-page="%(key)s">\n%(sprite)s\n%(body)s\n'
        '<script src="%(root)sassets/js/site.js?v=%(v)s" defer></script>\n</body>\n</html>\n'
    ) % dict(lang=lang, root=root, title=esc(head_title), desc=esc(desc), other=other, alt=alt_url,
             url=abs_url[lang], url_fr=abs_url["fr"], url_de=abs_url["de"], base=BASE_URL,
             loc="fr_FR" if lang == "fr" else "de_DE", v=ASSET_V, key=key, sprite=sprite_for(body), body=body)
    return page

# --------------------------------------------------------------------------
# Pages de contenu
# --------------------------------------------------------------------------
ORDER = [p for p in PAGES if not p.get("tool")]

def breadcrumb(lang, frm, p):
    t = T[lang]
    items = ['<li><a href="%s">%s</a></li>' % (page_url("home", lang, frm), t["home"])]
    r = RUB[p["rubric"]]
    hub = next((q for q in PAGES if q["rubric"] == p["rubric"] and q.get("hub")), None)
    if hub and hub["key"] != p["key"]:
        items.append('<li><a href="%s">%s</a></li>' % (page_url(hub["key"], lang, frm), esc(r[1][lang])))
    elif not hub:
        items.append('<li><span>%s</span></li>' % esc(r[1][lang]))
    items.append('<li><span aria-current="page">%s</span></li>' % esc(p["nav"][lang] if not p.get("hub") else r[1][lang]))
    return '<nav class="crumbs" aria-label="%s"><ol>%s</ol></nav>' % (t["breadcrumb"], "".join(items))

def pager(lang, frm, p):
    t = T[lang]
    seq = ORDER if not p.get("tool") else [q for q in PAGES if q.get("tool")]
    i = seq.index(p)
    out = []
    if i > 0:
        q = seq[i - 1]
        out.append('<a class="pg prev" href="%s" rel="prev">%s<span><small>%s</small>%s</span></a>' % (
            page_url(q["key"], lang, frm), icon("chevl"), t["prev_s" if q.get("step") and p.get("step") else "prev"], esc(q["title"][lang])))
    else:
        out.append("<span></span>")
    if i < len(seq) - 1:
        q = seq[i + 1]
        out.append('<a class="pg next" href="%s" rel="next"><span><small>%s</small>%s</span>%s</a>' % (
            page_url(q["key"], lang, frm), t["next_s" if q.get("step") else "next"], esc(q["title"][lang]), icon("chevr")))
    if p.get("step"):
        out.append('<a class="pg-back" href="%s">%s %s</a>' % (page_url("candidature", lang, frm), icon("clipboard"), t["back"]))
    return '<nav class="pager" aria-label="%s">%s</nav>' % (t["pager"], "".join(out))

def rubric_cards(lang, frm, rk, exclude=None, cls="cards"):
    out = []
    for q in rubric_pages(rk):
        if q["key"] == exclude:
            continue
        step = '<span class="step-no">%s</span>' % esc(q["step"]) if q.get("step") else ""
        out.append('<li><a class="nav-card" href="%s">%s<span class="nc-t">%s</span><span class="nc-d">%s</span>%s</a></li>' % (
            page_url(q["key"], lang, frm), step, esc(q["nav"][lang]), esc(q["desc"][lang]), icon("chevc", "i nc-go")))
    return '<ul class="%s">%s</ul>' % (cls, "".join(out))

SEARCH = {"fr": [], "de": []}

def audience_html(key, lang):
    aud = FICHE.AUDIENCE.get(key)
    if not aud:
        return ""
    i = 1 if lang == "fr" else 2
    return '<ul class="aud" aria-label="%s">%s</ul>' % (FICHE.LABELS[lang]["aud"], "".join(
        "<li>%s%s</li>" % (flag(a[0]) if a[0] else icon("users"), esc(a[i])) for a in aud))

def search_extra(key, lang):
    f, i = FICHE.FICHES.get(key, {}), 0 if lang == "fr" else 1
    return " ".join([FICHE.KEYWORDS.get(key, "")] + [f[k][i] for k in ("what", "when", "where", "docs", "cost", "result") if k in f]
                    + [a[i + 1] for a in FICHE.AUDIENCE.get(key, [])]).strip()

def checked_line(key, lang):
    """Coche verte seulement quand la source officielle a été relue."""
    f, t = FICHE.FICHES.get(key), T[lang]
    sep = " :" if lang == "fr" else ":"
    if f and f.get("checked") and not f.get("partial"):
        return '<p class="checked ok">%s %s%s %s</p>' % (icon("check"), t["src_read"], sep, f["checked"][lang])
    if f and not f.get("checked"):
        return '<p class="checked">%s %s</p>' % (icon("search"), t["src_unread"])
    return '<p class="checked">%s %s%s %s</p>' % (icon("cal"), t["reviewed"], sep, page_checked(key)[lang])

def page_checked(key):
    f = FICHE.FICHES.get(key, {})
    return CFG.LAST_CHECK if f.get("partial") else f.get("checked", CFG.LAST_CHECK)

def fiche_html(key, lang):
    """Résumé « En bref » des pages de démarche (src/fiches.py)."""
    f = FICHE.FICHES.get(key)
    if not f:
        return ""
    l, i = FICHE.LABELS[lang], 0 if lang == "fr" else 1
    rows = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (l[k], esc(f[k][i]))
                   for k in ("what", "when", "where", "docs", "cost", "result") if k in f)
    links = "".join('<li><a href="%s" target="_blank" rel="noopener">%s%s</a></li>' % (esc(u), esc((fr, de)[i]), icon("ext"))
                    for u, fr, de in f["src"])
    note = "%s %s" % (l["checked"], f["checked"][lang]) if f.get("checked") else l["unchecked"]
    return ('<section class="fiche" aria-labelledby="fiche-t"><h2 id="fiche-t">%s</h2><dl>%s</dl>'
            '<div class="fiche-src"><b>%s</b> <span>(%s)</span><ul>%s</ul></div></section>') % (
        l["title"], rows, l["open"], note, links)

def typo(html, fr):
    """Espaces insécables dans le texte affiché (jamais dans les balises ni les scripts)."""
    parts = re.split(r"(<script.*?</script>|<[^>]+>)", html, flags=re.S)
    for i in range(0, len(parts), 2):
        s = re.sub(r"\b(Étapes?|étapes?|Etappen?) (?=\d)", "\\1\u00a0", parts[i])
        if fr:
            s = re.sub(r"« ", "«\u00a0", s)
            s = re.sub(r" (?=[»:;?!])", "\u00a0", s)
            s = re.sub(r"(?<=[a-zàâçéèêîôû]):(?=\s|$)", "\u00a0:", s)
        parts[i] = s
    return "".join(parts)

def use_webp(html):
    """Remplace src="…/images/x.jpg|png" par la version WebP quand elle existe (tools/webp.py)."""
    def sub(m):
        return m.group(1) + ".webp" if os.path.exists(os.path.join(ROOT, "images", m.group(2) + ".webp")) else m.group(0)
    return re.sub(r'((?<=\ssrc=")(?:\.\./)*images/([\w-]+))\.(?:jpg|png)(?=")', sub, html)

def heading_levels(html, single):
    """Hiérarchie des titres lue par les lecteurs d'écran, sans changer l'apparence :
    pas de saut de niveau, et h3 = niveau 2 sur les pages à section unique."""
    prev = 1
    def sub(m):
        nonlocal prev
        n = int(m.group(1))
        lvl = min(n - 1 if single and n > 2 else n, prev + 1)
        prev = lvl
        return m.group(0) if lvl == n else '<h%d aria-level="%d"' % (n, lvl)
    return re.sub(r"<h([2-6])(?=[\s>])", sub, html)

def shorten(s, n=160):
    if len(s) <= n:
        return s
    return s[:n - 1].rsplit(" ", 1)[0].rstrip(" ,;:–—") + "…"

def text_of(el):
    c = BeautifulSoup(str(el), "html.parser")
    for x in c.select("svg,script,button"):
        x.decompose()
    for x in c.find_all(["p", "li", "h2", "h3", "h4", "td", "th", "div", "summary", "br", "dt", "dd", "figcaption"]):
        x.append(" ")
    return re.sub(r"\s+", " ", c.get_text()).strip()

def render_page(p, lang):
    t = T[lang]
    frm = page_path(p["key"], lang)
    root = rel_root(frm)
    secs = [parse_section(s, lang, frm, p["key"]) for s in p["sections"]]
    multi = len(secs) > 1
    taken = set(p["sections"])
    toc = []
    parts = []
    for i, s in enumerate(secs):
        body = s["body"]
        h3s = heading_ids(body, taken) if body else []
        if multi:
            toc.append((s["id"], s["title_txt"], h3s))
        else:
            toc.extend((h, txt, []) for h, txt in h3s)
        head = ""
        if multi:
            k = '<p class="sec-k">%s</p>' % s["kicker"] if s["kicker"] and i > 0 else ""
            head = '<header class="sec-h">%s<h2 id="%s-t">%s</h2></header>' % (k, s["id"], s["title"])
        photo = ""
        if i > 0 and s["photo"]:
            photo = photo_html(s["photo"], s["pos"], root, "sec-photo", credit=s["credit"])
        lead = '<p class="lead">%s</p>' % s["lead"] if s["lead"] and (i > 0 or not multi and False) else ""
        if i == 0 and s["lead"]:
            lead = ""  # repris dans l'en-tête de page
        inner = body.decode_contents() if body else ""
        attrs = ' aria-labelledby="%s-t"' % s["id"] if multi else ""
        parts.append('<section class="sec" id="%s"%s>%s%s%s<div class="prose">%s</div></section>' % (
            s["id"], attrs, head, photo, lead, inner))
        SEARCH[lang].append({
            "u": page_url(p["key"], lang, "x") .replace("../", "", 1) + "#" + s["id"],
            "t": s["title_txt"] or p["title"][lang], "p": p["title"][lang],
            "x": text_of(body) if body else "", "k": search_extra(p["key"], lang) if i == 0 else "",
        })
    first = secs[0] if secs else None
    lead_txt = (first["lead"] if first and first["lead"] else "") or p.get("intro", {}).get(lang, "")
    hero = ""
    if first and first["photo"]:
        hero = photo_html(first["photo"], first["pos"], root, "page-photo", eager=True, credit=first["credit"])
    if not hero and parts:
        # sans photo d'en-tête, la première image du contenu est souvent le LCP
        parts[0] = re.sub(r'(<img(?![^>]*class="[^"]*(?:decor|qr-img))[^>]*?)loading="lazy"',
                          r'\1fetchpriority="high"', parts[0], count=1)
    kicker = ""
    if p.get("step"):
        kicker = '<p class="page-k">%s %s</p>' % (icon(RUB[p["rubric"]][3]), esc(RUB[p["rubric"]][1][lang]))
    else:
        cc = RUB[p["rubric"]][4]
        kicker = '<p class="page-k">%s %s</p>' % (flag(cc) if cc else icon(RUB[p["rubric"]][3]), esc(RUB[p["rubric"]][1][lang]))
    header = ('<header class="page-h%s"><div class="wrap ph-in"><div class="ph-text">%s%s<h1>%s</h1>%s'
              '%s%s</div>%s</div></header>') % (
        " has-photo" if hero else "", breadcrumb(lang, frm, p), kicker, esc(p["title"][lang]),
        '<p class="page-lead">%s</p>' % lead_txt if lead_txt else "", audience_html(p["key"], lang), checked_line(p["key"], lang), hero)
    # sommaire
    toc_html = ""
    if len(toc) > 1:
        lis = []
        for tid, txt, subs in toc:
            lis.append('<li><a href="#%s">%s</a></li>' % (tid, esc(txt)))
        toc_html = '<ol class="toc-list">%s</ol>' % "".join(lis)
    side = ""
    rp = rubric_pages(p["rubric"])
    if len(rp) > 1 and not p.get("tool"):
        side += '<div class="side-block"><h2 class="side-h">%s</h2><ol class="side-pages">%s</ol></div>' % (
            t["in_rubric"], "".join('<li><a href="%s"%s>%s</a></li>' % (
                page_url(q["key"], lang, frm), ' aria-current="page"' if q["key"] == p["key"] else "", esc(q["nav"][lang])) for q in rp))
    if toc_html:
        side += '<div class="side-block toc"><h2 class="side-h">%s</h2>%s</div>' % (t["on_page"], toc_html)
    mtoc = ('<details class="m-toc"><summary>%s %s</summary>%s</details>' % (icon("menu"), t["on_page"], toc_html)) if toc_html else ""
    extra = ""
    if p.get("hub") and len(rp) > 1 and p["key"] != "candidature":
        extra = '<section class="sec hub-next"><h2>%s</h2>%s</section>' % (
            esc(RUB[p["rubric"]][1][lang]), rubric_cards(lang, frm, p["rubric"], exclude=p["key"]))
    if p.get("special") == "glossary":
        parts.append(TOOLS.glossary(lang, lambda k: page_url(k, lang, frm), esc))
        for term, dfr, dde, _ in TOOLS.GLOSSARY:
            SEARCH[lang].append({"u": "%s/%s/#l-%s" % (lang, p["slug"][lang], term[0].upper()), "t": term,
                                 "p": p["title"][lang], "x": dfr if lang == "fr" else dde})
    if p.get("special") == "calendar":
        parts.append(TOOLS.calendar(lang, lambda k: page_url(k, lang, frm), esc, icon))
        for pfr, pde, entries in TOOLS.CALENDAR:
            SEARCH[lang].append({"u": "%s/%s/" % (lang, p["slug"][lang]), "t": pfr if lang == "fr" else pde,
                                 "p": p["title"][lang], "x": " ".join(e[0 if lang == "fr" else 1] for e in entries)})
    if p["key"] == "visa-france":
        extra = '<section class="sec hub-next">%s</section>' % rubric_cards(lang, frm, "visa-france", exclude=p["key"], cls="cards steps-cards")
    if p["key"] in ("metz", "sarrebruck", "luxembourg"):
        cp = BY_KEY["changer-pays"]
        extra += ('<aside class="cross"><a href="%s">%s<span><b>%s</b>%s</span>%s</a>'
                  '<a href="%s">%s<span><b>%s</b>%s</span>%s</a></aside>') % (
            page_url("changer-pays", lang, frm), icon("transfer"), esc(cp["nav"][lang]), esc(cp["desc"][lang]), icon("chevc", "i go"),
            page_url("contacts", lang, frm), icon("users"), esc(BY_KEY["contacts"]["title"][lang]),
            esc(BY_KEY["contacts"]["desc"][lang]), icon("chevc", "i go"))
    main = header + ('<div class="wrap layout%s"><div class="content">%s%s%s%s</div>%s</div>' % (
        " has-side" if side else "", fiche_html(p["key"], lang) + mtoc, heading_levels("".join(parts), not multi), extra, pager(lang, frm, p),
        '<aside class="side" aria-label="%s">%s</aside>' % (t["on_page"], side) if side else ""))
    desc = (BeautifulSoup(lead_txt, "html.parser").get_text(" ", strip=True) if lead_txt else p["desc"][lang])
    desc = re.sub(r"\s+", " ", desc)
    if len(desc) < 90:
        desc += (" Guide pratique ISFATES-DFHI pour les étudiants hors UE à Metz, Sarrebruck et Luxembourg."
                 if lang == "fr" else " Praktischer ISFATES-DFHI-Leitfaden für Nicht-EU-Studierende in Metz, Saarbrücken und Luxemburg.")
    desc = shorten(desc)
    return layout(lang, frm, p["key"], p["title"][lang], desc, main)

# --------------------------------------------------------------------------
# Accueil
# --------------------------------------------------------------------------
JOURNEYS = [
    ("candidature", "clipboard", {"fr": "Avant le départ", "de": "Vor der Abreise"},
     {"fr": "Je prépare ma candidature", "de": "Ich bereite meine Bewerbung vor"},
     {"fr": "Choisir ton contingent, puis les étapes 1 à 4.", "de": "Kontingent wählen, danach Etappen 1 bis 4."}),
    ("visa-france", "passport", {"fr": "Préparation administrative", "de": "Behördliche Vorbereitung"},
     {"fr": "Je demande mon visa", "de": "Ich beantrage mein Visum"},
     {"fr": "Campus France, entretien, France-Visas : les étapes 5 à 9.", "de": "Campus France, Gespräch, France-Visas: Etappen 5 bis 9."}),
    ("metz", "plane", {"fr": "Arrivée en France", "de": "Ankunft in Frankreich"},
     {"fr": "J’arrive à Metz", "de": "Ich komme in Metz an"},
     {"fr": "Les 9 démarches des premières semaines, dans l’ordre.", "de": "Die 9 Schritte der ersten Wochen, der Reihe nach."}),
    ("metz-demarches", "home", {"fr": "Installation", "de": "Einrichten"},
     {"fr": "Je fais mes démarches", "de": "Ich erledige die Behördengänge"},
     {"fr": "Valider le visa, assurance maladie, CAF.", "de": "Visum validieren, Krankenversicherung, CAF."}),
    ("metz-vie", "users", {"fr": "Vie étudiante", "de": "Studierendenleben"},
     {"fr": "Je découvre la vie à Metz", "de": "Ich entdecke das Leben in Metz"},
     {"fr": "La DIVA, les événements, les bonnes adresses.", "de": "Die DIVA, Veranstaltungen, gute Adressen."}),
    ("changer-pays", "transfer", {"fr": "Mobilité", "de": "Mobilität"},
     {"fr": "Je pars en Allemagne ou au Luxembourg", "de": "Ich gehe nach Deutschland oder Luxemburg"},
     {"fr": "Sarrebruck pour la plupart des filières, Luxembourg pour le génie civil.", "de": "Saarbrücken für die meisten Studiengänge, Luxemburg für Bauingenieurwesen."}),
    ("stage", "briefcase", {"fr": "Poursuite d’études", "de": "Wie es weitergeht"},
     {"fr": "Je prépare mon stage ou mon Master", "de": "Ich plane Praktikum oder Master"},
     {"fr": "Stage du semestre 6, puis les cinq Masters du DFHI.", "de": "Praktikum im 6. Semester, danach die fünf DFHI-Master."}),
]

def render_home(lang):
    t = T[lang]
    frm = page_path("home", lang)
    root = rel_root(frm)
    ab = BeautifulSoup(SECTIONS["abenteuer"], "html.parser")
    localize(ab, lang)
    abody = ab.select_one(".body")
    ab_h = abody.find("h2")
    ab_title = ab_h.get_text(" ", strip=True) if ab_h else ""
    if ab_h:
        ab_h.decompose()
    hero = (
        '<header class="home-hero"><div class="wrap hh-in"><div class="hh-text">'
        '<p class="hh-k">%s ISFATES-DFHI · %s</p><h1>%s</h1><p class="hh-lead">%s</p>'
        '<div class="hh-act"><button type="button" class="btn btn-ink" data-search>%s %s</button>'
        '<a class="btn btn-line" href="%s">%s %s</a></div></div>'
        '<figure class="hh-photo"><img src="%simages/cover_students.jpg" alt="" width="921" height="385" fetchpriority="high" decoding="async"></figure>'
        '</div></header>'
    ) % (flag("fr") + flag("de") + flag("lu"), "Metz · Saarbrücken · Luxembourg",
         esc(CFG.SITE[lang]["name"]),
         ("Le guide pratique pour toi, étudiant·e hors Union européenne : de l’inscription à l’installation."
          if lang == "fr" else "Der praktische Leitfaden für dich als Studierende·r aus einem Nicht-EU-Land: von der Bewerbung bis zum Einleben."),
         icon("search"), t["search_ph"].rstrip("…").rstrip(" …"), page_url("calendrier", lang, frm), icon("cal"),
         esc(BY_KEY["calendrier"]["nav"][lang]), root)
    jr = []
    for i, (k, ic, ph, ttl, d) in enumerate(JOURNEYS):
        jr.append('<li><a class="journey" href="%s"><span class="j-n">%d</span>%s<span class="j-t"><small>%s</small>%s</span><span class="j-d">%s</span>%s</a></li>' % (
            page_url(k, lang, frm), i + 1, icon(ic, "i j-i"), esc(ph[lang]), esc(ttl[lang]), esc(d[lang]), icon("arrow", "i j-go")))
    journeys = ('<section class="home-sec where" aria-labelledby="where-t"><div class="wrap"><h2 id="where-t">%s</h2>'
                '<p class="sub">%s</p><ol class="journeys">%s</ol></div></section>') % (t["where"], t["where_sub"], "".join(jr))
    rb = []
    for rk, labels, short, ic, cc in CFG.RUBRICS:
        if rk == "aide":
            continue
        pages = rubric_pages(rk)
        hub = pages[0]
        badge = flag(cc) if cc else icon(ic)
        lis = "".join('<li><a href="%s">%s</a></li>' % (page_url(q["key"], lang, frm), esc(q["nav"][lang])) for q in pages[1:])
        rb.append('<li class="rub%s"><h3><a href="%s"><span class="rub-i">%s</span>%s</a></h3><p>%s</p>%s</li>' % (
            " c-" + cc if cc else "", page_url(hub["key"], lang, frm), badge, esc(labels[lang]), esc(hub["desc"][lang]),
            '<ul>%s</ul>' % lis if lis else ""))
    rubrics = ('<section class="home-sec" aria-labelledby="rub-t"><div class="wrap"><h2 id="rub-t">%s</h2>'
               '<ul class="rubrics">%s</ul></div></section>') % (t["rubrics"], "".join(rb))
    tl = []
    for k, ic in (("calendrier", "cal"), ("contacts", "users"), ("faq", "help"), ("glossaire", "book")):
        q = BY_KEY[k]
        tl.append('<li><a class="tool" href="%s">%s<span><b>%s</b>%s</span>%s</a></li>' % (
            page_url(k, lang, frm), icon(ic), esc(q["nav"][lang]), esc(q["desc"][lang]), icon("arrow", "i go")))
    tools = ('<section class="home-sec tools-sec" aria-labelledby="tools-t"><div class="wrap"><h2 id="tools-t">%s</h2>'
             '<ul class="tools">%s</ul></div></section>') % (t["tools"], "".join(tl))
    legend = TOOLS.legend(lang, icon)
    welcome = ('<section class="home-sec welcome" aria-labelledby="ab-t"><div class="wrap wl-in">'
               '<img src="%simages/studierende_maskottchen.jpg" alt="" width="921" height="474" loading="lazy" decoding="async">'
               '<div><h2 id="ab-t">%s</h2>%s</div></div></section>') % (root, esc(ab_title), abody.decode_contents())
    scope = ('<div class="wrap home-scope"><div class="callout info"><span class="ic">%s</span><p><strong class="co-l">%s</strong>%s</p></div></div>' % (
        icon("globe"), CALLOUT[lang]["info"],
        ('Le visa français est détaillé pour le <b>Cameroun</b>. Tu viens d’un autre pays ? <a href="%s#autre-pays">Voici par où commencer</a>.'
         if lang == "fr" else
         'Das französische Visum wird für <b>Kamerun</b> im Detail beschrieben. Du kommst aus einem anderen Land? <a href="%s#autre-pays">Hier fängst du an</a>.')
        % page_url("visa-france", lang, frm)))
    main = hero + scope + journeys + rubrics + tools + legend + welcome
    SEARCH[lang].append({"u": lang + "/", "t": CFG.SITE[lang]["name"], "p": T[lang]["home"],
                         "x": text_of(abody)})
    return layout(lang, frm, "home", CFG.SITE[lang]["name"],
                  "Guide pratique de l’ISFATES-DFHI pour les étudiant·e·s hors UE : candidature, visa, installation à Metz, Sarrebruck et Luxembourg."
                  if lang == "fr" else
                  "Praktischer Leitfaden des ISFATES-DFHI für Studierende aus Nicht-EU-Ländern: Bewerbung, Visum, Ankommen in Metz, Saarbrücken und Luxemburg.",
                  main)

# --------------------------------------------------------------------------
# Redirection racine (anciennes ancres)
# --------------------------------------------------------------------------
def render_root():
    m = {}
    for sid, key in ID_PAGE.items():
        if key == "home":
            m[sid] = {"fr": "fr/", "de": "de/"}
        else:
            frag = "" if sid in CFG.LEGACY else "#" + sid
            m[sid] = {l: "%s/%s/%s" % (l, BY_KEY[key]["slug"][l], frag) for l in LANGS}
    js = (
        "(function(){var m=%s;var l=null;try{l=localStorage.getItem('isf-lang')}catch(e){}"
        "var q=new URLSearchParams(location.search).get('lang');if(q)l=q;"
        "if(l!=='fr'&&l!=='de'){var n=(navigator.language||'').slice(0,2).toLowerCase();l=n==='fr'||n==='de'?n:null}"
        "var h=decodeURIComponent(location.hash.slice(1));function u(x){return m[h]?m[h][x]:x+'/'}"
        "if(l){location.replace(u(l));return}"
        "document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('a[hreflang]').forEach(function(a){a.href=u(a.hreflang)})})})();"
    ) % json.dumps(m, separators=(",", ":"), ensure_ascii=False)
    return (
        '<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>Guide de l’Isfatessien·ne · Leitfaden | ISFATES-DFHI</title>\n'
        '<meta name="description" content="Guide pratique ISFATES-DFHI pour les étudiant·e·s hors UE · Praktischer Leitfaden für Studierende aus Nicht-EU-Ländern.">\n'
        '<link rel="canonical" href="' + BASE_URL + '">\n'
        '<link rel="alternate" hreflang="fr" href="' + BASE_URL + 'fr/">\n<link rel="alternate" hreflang="de" href="' + BASE_URL + 'de/">\n'
        '<link rel="alternate" hreflang="x-default" href="' + BASE_URL + '">\n'
        '<link rel="icon" href="images/logo_coqs-192.png">\n'
        '<style>body{font:18px/1.5 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#FFD320;color:#131313}'
        'main{text-align:center;padding:24px}a{display:inline-block;margin:8px;padding:14px 22px;border-radius:12px;background:#131313;color:#fff;text-decoration:none;font-weight:700}</style>\n'
        '<script>%s</script>\n</head>\n<body><main><h1>Guide ISFATES-DFHI</h1>'
        '<p><a href="fr/" hreflang="fr" lang="fr">Français</a><a href="de/" hreflang="de" lang="de">Deutsch</a></p></main></body>\n</html>\n'
    ) % js

def render_404():
    # servie par GitHub Pages pour toute adresse inconnue : chemins absolus obligatoires
    p = "/" + BASE_URL.split("/", 3)[3]
    return (
        '<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">\n'
        '<title>Page introuvable · Seite nicht gefunden | Guide ISFATES-DFHI</title>\n'
        '<link rel="icon" href="%(p)simages/logo_coqs-192.png">\n<link rel="stylesheet" href="%(p)sassets/css/site.css?v=%(v)s">\n</head>\n'
        '<body><main class="p404"><img src="%(p)simages/logo_coqs-192.png" alt="" width="96" height="75">'
        '<h1>Page introuvable<span lang="de">Seite nicht gefunden</span></h1>'
        '<p>L’adresse a changé ou n’existe pas. Repars de l’accueil : la recherche et toutes les rubriques y sont.</p>'
        '<p lang="de">Diese Adresse gibt es nicht (mehr). Auf der Startseite findest du die Suche und alle Bereiche.</p>'
        '<p><a class="linkbtn" href="%(p)sfr/" hreflang="fr">Accueil en français</a>'
        '<a class="linkbtn" href="%(p)sde/" hreflang="de" lang="de">Deutsche Startseite</a></p></main></body>\n</html>\n'
    ) % {"p": p, "v": ASSET_V}

def render_sitemap():
    out = []
    for key in ["home"] + [p["key"] for p in PAGES]:
        u = {l: BASE_URL + page_path(key, l)[:-len("index.html")] for l in LANGS}
        alts = "".join('<xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (l, u[l]) for l in LANGS)
        out += ["<url><loc>%s</loc>%s</url>" % (u[l], alts) for l in LANGS]
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n%s\n</urlset>\n') % "\n".join(out)

# --------------------------------------------------------------------------
def write(path, text):
    if path.endswith(".html"):
        text = typo(use_webp(text), path.startswith("fr/"))
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(text)

def main():
    for lang in LANGS:
        d = os.path.join(ROOT, lang)
        if os.path.isdir(d):
            shutil.rmtree(d)
    n = 0
    for lang in LANGS:
        write(page_path("home", lang), render_home(lang)); n += 1
        for p in PAGES:
            write(page_path(p["key"], lang), render_page(p, lang)); n += 1
        write("assets/search-%s.json" % lang, json.dumps(SEARCH[lang], ensure_ascii=False, separators=(",", ":")))
    write("index.html", render_root())
    write("404.html", render_404())
    write("sitemap.xml", render_sitemap())
    write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n" % BASE_URL)
    print("%d pages générées" % n)

if __name__ == "__main__":
    main()
