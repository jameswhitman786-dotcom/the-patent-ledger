#!/usr/bin/env python3
"""
The Patent Ledger — Viral 1280x720 PNG Thumbnail Generator (< 2 MB)
Warm aged parchment (#F3ECE0), top 2-color serif headline (charcoal #201D19 + burnt-orange #D95A2B),
flanking 19th-century engineers, glowing central forged billet.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
BASE_IMG = ROOT / "public" / "images" / "ep23" / "thumb_base_hammer.jpg"
FONT_BOLD = ROOT / "public" / "fonts" / "LiberationSerif-Bold.ttf"
FONT_ITALIC = ROOT / "public" / "fonts" / "EBGaramond12-Italic.otf"
OUT_PNG = ROOT / "out" / "ep23_thumbnail_1280x720_fr.png"
OUT_PNG.parent.mkdir(parents=True, exist_ok=True)

W, H = 1280, 720
INK = (32, 29, 25, 255)
ACCENT = (217, 90, 43, 255)

img = Image.open(BASE_IMG).convert("RGBA")
img = img.resize((W, H), Image.Resampling.LANCZOS)

# Slight warm parchment strip blend along top 185px so serif headline pops effortlessly
overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(overlay)
for y in range(210):
    alpha = int(215 * max(0.0, 1.0 - max(0, y - 135) / 75.0))
    od.line([(0, y), (W, y)], fill=(243, 236, 224, alpha))
img = Image.alpha_composite(img, overlay)

draw = ImageDraw.Draw(img)

# Double archival plate frame
draw.rectangle([16, 16, W - 16, H - 16], outline=(32, 29, 25, 190), width=3)
draw.rectangle([24, 24, W - 24, H - 24], outline=(32, 29, 25, 95), width=1)

# Top 2-color serif headline: "LE GÉANT" (#201D19) + "DE VAPEUR" (#D95A2B)
f_head = ImageFont.truetype(str(FONT_BOLD), 108)
f_sub = ImageFont.truetype(str(FONT_ITALIC), 32)
f_tag = ImageFont.truetype(str(FONT_BOLD), 22)

part1 = "LE GÉANT "
part2 = "DE VAPEUR"
w1 = draw.textbbox((0, 0), part1, font=f_head)[2]
w2 = draw.textbbox((0, 0), part2, font=f_head)[2]
x0 = (W - (w1 + w2)) // 2
y0 = 40

draw.text((x0, y0), part1, font=f_head, fill=INK)
draw.text((x0 + w1, y0), part2, font=f_head, fill=ACCENT)

sub = "Nasmyth & Bourdon · 1839 — Forger le fer comme de l’argile"
sw = draw.textbbox((0, 0), sub, font=f_sub)[2]
draw.text(((W - sw) // 2, 152), sub, font=f_sub, fill=INK)

# Tiny bottom-right seal
tag = "PLANCHE XXIII"
tw = draw.textbbox((0, 0), tag, font=f_tag)[2]
draw.rectangle([W - tw - 62, H - 64, W - 34, H - 30], fill=(243, 236, 224, 235), outline=ACCENT, width=2)
draw.text((W - tw - 48, H - 60), tag, font=f_tag, fill=INK)

# Save optimized PNG (< 2 MB)
out_rgb = img.convert("RGB")
out_rgb.save(OUT_PNG, format="PNG", optimize=True)
size_kb = OUT_PNG.stat().st_size / 1024
print(f"[THUMB OK] {OUT_PNG} ({W}x{H}, {size_kb:.1f} KB)")
assert size_kb < 2048, "Thumbnail exceeds 2 MB limit!"
