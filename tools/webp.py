# -*- coding: utf-8 -*-
"""Crée les versions WebP (images/*.webp) et le petit logo.

À relancer après l'ajout ou le remplacement d'une photo : python3 tools/webp.py
Avec des chemins en argument, seules ces images sont traitées.
Les originaux restent en place : build.py utilise la version WebP si elle existe.
"""
import glob, os, sys
from PIL import Image

IMG = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "images")
only = {os.path.basename(a) for a in sys.argv[1:]}
before = after = 0
for src in sorted(glob.glob(IMG + "/*.jpg") + glob.glob(IMG + "/*.png")):
    name = os.path.basename(src)
    if only and name not in only:
        continue
    if name.startswith(("qr_", "logo_coqs")) or os.path.getsize(src) < 20000:
        continue
    out = os.path.splitext(src)[0] + ".webp"
    with Image.open(src) as im:
        im = im.convert("RGBA" if im.mode in ("RGBA", "P", "LA") else "RGB")
        im.save(out, "WEBP", quality=80, method=6)
    a, b = os.path.getsize(src), os.path.getsize(out)
    if b > a * .85:          # gain trop faible : on garde l'original seul
        os.remove(out)
        continue
    before, after = before + a, after + b
if not only or "logo_coqs.png" in only:
    with Image.open(IMG + "/logo_coqs.png") as im:
        im = im.convert("RGBA")
        im.resize((192, round(192 * im.height / im.width)), Image.LANCZOS).save(IMG + "/logo_coqs-192.png", optimize=True)
print("%d Ko -> %d Ko" % (before // 1024, after // 1024))
