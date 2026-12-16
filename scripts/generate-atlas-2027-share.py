"""Génère l’aperçu de partage de l’Atlas (Pillow et polices DejaVu)."""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parents[1] / 'public/images/atlas-2027-partage.png'
W, H = 1200, 630
FONTS = Path('/usr/share/fonts/truetype/dejavu')

def font(name, size):
    return ImageFont.truetype(str(FONTS / f'DejaVu{name}.ttf'), size)

base = Image.new('RGB', (W, H))
pixels = base.load()
assert pixels is not None
for y in range(H):
    for x in range(W):
        light = math.exp(-(((x-940)/424)**2 + ((y-305)/380)**2))
        pixels[x, y] = (int(13 + 31*light), int(10 + 12*light), int(25 + 47*light))

d = ImageDraw.Draw(base)
d.rounded_rectangle((22, 22, W-23, H-23), radius=26, outline='#443058', width=2)
d.rounded_rectangle((32, 32, W-33, H-33), radius=21, outline='#322442', width=1)
cx, cy = 914, 316
rng = random.Random(2027)
for _ in range(108):
    x, y = rng.randint(652, 1141), rng.randint(67, 565)
    s = rng.choice([1, 1, 1, 2]); d.ellipse((x-s, y-s, x+s, y+s), fill=rng.choice(('#674b88','#9b84b4','#cdafda')))
for r in (176, 187, 208, 220):
    d.ellipse((cx-r, cy-r, cx+r, cy+r), outline='#80629a' if r==187 else '#49365f')
for i in range(120):
    a = i*math.tau/120
    inner = 175 if i%10==0 else 182
    d.line(tuple((cx + math.cos(a)*r, cy + math.sin(a)*r) for r in (inner,187)), fill='#b48ac8' if i%10==0 else '#73588e')
for offset in (0, math.pi):
    tri = [(cx + 186*math.cos(offset + i*math.tau/3-math.pi/2), cy + 186*math.sin(offset+i*math.tau/3-math.pi/2)) for i in range(3)]
    d.line(tri + tri[:1], fill='#654b81', width=1)
flare = Image.new('RGBA', base.size)
f = ImageDraw.Draw(flare)
r = 112
f.ellipse((cx-r, cy-r, cx+r, cy+r), outline='#c06bfa', width=20)
f.ellipse((985,383,1001,399), fill='#ffe3aa')
base = Image.alpha_composite(base.convert('RGBA'), flare.filter(ImageFilter.GaussianBlur(15)))
d = ImageDraw.Draw(base)
d.ellipse((cx-r, cy-r, cx+r, cy+r), fill='#120e26', outline='#c77fd8', width=3)
d.arc((cx-r, cy-r, cx+r, cy+r), 10, 66, fill='#ffe4ad', width=5)
d.polygon([(994,365),(998,389),(1020,393),(998,397),(994,420),(990,397),(967,393),(990,389)], fill='#fff0bd')
d.text((cx,cy), 'MMXXVII', anchor='mm', fill='#f2e3ff', font=font('Serif',36))
d.text((cx,560), 'ÉCLIPSE SOLAIRE · 2 AOÛT 2027', anchor='mm', fill='#dfc6eb', font=font('SansMono',17))
d.text((70,92), 'PLATEFORME DES MYSTÈRES', fill='#ffe4ad', font=font('SansMono-Bold',21))
d.text((58,103), '2027', fill='#f9c2db', font=font('Serif',158))
d.text((68,302), 'L’année de la', fill='#fff2ff', font=font('Serif',56))
d.text((68,370), 'transformation', fill='#edbcf2', font=font('Serif',56))
d.line((72,476,577,476), fill='#785c8d', width=1)
d.text((72,502), 'Votre almanach gratuit, mois par mois', fill='#e8d9f5', font=font('Sans',24))
base.convert('RGB').save(OUT, optimize=True)
print(f'{OUT.name} : {W} × {H}, {OUT.stat().st_size} octets')
