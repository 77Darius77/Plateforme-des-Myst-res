#!/usr/bin/env python3
"""Génère public/images/og-default.png (1200x630) — équivalent raster du SVG
og-default.svg. Les réseaux sociaux (Facebook, X, LinkedIn, WhatsApp) ne lisent
pas les og:image en SVG : un PNG est nécessaire pour l'aperçu de partage.
"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
img = Image.new("RGB", (W, H))
px = img.load()
# Dégradé radial : #1e1040 centre -> #0a0520 bords
c0 = (0x1e, 0x10, 0x40)
c1 = (0x0a, 0x05, 0x20)
cx, cy = W / 2, H / 2
r_max = 0.70 * max(W, H)
for y in range(H):
    for x in range(W):
        d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
        t = min(1.0, d / r_max)
        px[x, y] = tuple(int(c0[i] + (c1[i] - c0[i]) * t) for i in range(3))

d = ImageDraw.Draw(img, "RGBA")
# Cercles décoratifs (discrets : le texte passe au-dessus)
d.ellipse([cx - 240, cy - 240, cx + 240, cy + 240], outline=(0x7c, 0x3a, 0xed, 70), width=1)
d.ellipse([cx - 205, cy - 205, cx + 205, cy + 205], outline=(0xfb, 0xbf, 0x24, 55), width=1)
# Étoile à 8 branches (4 lignes), discrète
gold = (0xfb, 0xbf, 0x24, 60)
for (x1, y1, x2, y2) in [(0, -150, 0, 150), (-150, 0, 150, 0), (-106, -106, 106, 106), (106, -106, -106, 106)]:
    d.line([cx + x1, cy + y1, cx + x2, cy + y2], fill=gold, width=1)

# Petit astre à 8 branches en tête (remplace les glyphes ☽ ✦ ☾, absents de DejaVu)
import math
sy = 110
d.polygon([(cx + 18 * math.cos(math.pi * k / 4 + math.pi / 8), sy + 18 * math.sin(math.pi * k / 4 + math.pi / 8)) for k in range(8)],
          fill=(0xfb, 0xbf, 0x24, 190))

SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

def text_tracked(y, text, font, fill, spacing=0, anchor="mm"):
    """Dessine un texte centré avec letter-spacing manuel."""
    widths = [d.textlength(ch, font=font) for ch in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x = cx - total / 2
    for ch, w in zip(text, widths):
        d.text((x, y), ch, font=font, fill=fill, anchor="lm")
        x += w + spacing

# Titre
text_tracked(300, "Plateforme", ImageFont.truetype(SERIF_B, 72), (0xfb, 0xbf, 0x24, 255), spacing=2)
text_tracked(385, "des Mystères", ImageFont.truetype(SERIF_B, 72), (0xa7, 0x8b, 0xfa, 255), spacing=4)

# Sous-titre
text_tracked(460, "ÉSOTÉRISME · NUMÉROLOGIE · TAROLOGIE", ImageFont.truetype(SERIF, 28), (0x94, 0xa3, 0xb8, 255), spacing=6)

# Séparateur
line = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(line).line([300, 420, 900, 420], fill=(0xfb, 0xbf, 0x24, 102), width=1)
img = Image.alpha_composite(img.convert("RGBA"), line)
d = ImageDraw.Draw(img, "RGBA")

# URL
text_tracked(560, "plateforme-des-mysteres.com", ImageFont.truetype(MONO, 22), (0x64, 0x74, 0x8b, 255), spacing=2)

out = "public/images/og-default.png"
img.convert("RGB").save(out, "PNG", optimize=True)
import os
print(f"{out} : {os.path.getsize(out) // 1024} Ko, {img.size[0]}x{img.size[1]}")
