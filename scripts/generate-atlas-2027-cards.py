"""Génère la planche commune de l’Atlas à partir des WebP Rider-Waite du site."""
from pathlib import Path
import json
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
OUT = PUBLIC / 'images' / 'tarot' / 'atlas-2027.webp'
WIDTH, HEIGHT, COLS, ROWS = 140, 236, 6, 4
cards = json.loads((ROOT / 'src/data/atlas-2027.json').read_text(encoding='utf-8'))['cards']
assert sorted(card['num'] for card in cards) == list(range(1, 23))
plate = Image.new('RGB', (WIDTH * COLS, HEIGHT * ROWS), '#22192d')
for card in cards:
    with Image.open(PUBLIC / card['img'].lstrip('/')) as source:
        thumb = ImageOps.contain(source.convert('RGB'), (WIDTH, HEIGHT), Image.Resampling.LANCZOS)
    row, col = divmod(card['num'] - 1, COLS)
    plate.paste(thumb, (WIDTH * col + (WIDTH - thumb.width) // 2, HEIGHT * row + (HEIGHT - thumb.height) // 2))
plate.save(OUT, 'WEBP', quality=77, method=6)
print(f'{OUT.relative_to(ROOT)} : {plate.width} × {plate.height}, {OUT.stat().st_size} octets, {len(cards)} arcanes')
