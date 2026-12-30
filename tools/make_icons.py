#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate PWA icons (son-red seal with the character 面) for the Dien Chan app."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)

FONTS = [r"C:\Windows\Fonts\msyhbd.ttc", r"C:\Windows\Fonts\simhei.ttf", r"C:\Windows\Fonts\msyh.ttc",
         r"C:\Windows\Fonts\YuGothB.ttc", r"C:\Windows\Fonts\simsun.ttc"]


def font(size):
    for f in FONTS:
        if os.path.exists(f):
            try:
                return ImageFont.truetype(f, size)
            except Exception:
                pass
    return None


def make(size):
    S = size * 4
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # vertical gradient son-red background on rounded square
    grad = Image.new("RGB", (S, S))
    gd = ImageDraw.Draw(grad)
    top = (210, 58, 42); bot = (150, 30, 22)
    for y in range(S):
        t = y / (S - 1)
        gd.line([(0, y), (S, y)], fill=(int(top[0] + (bot[0] - top[0]) * t), int(top[1] + (bot[1] - top[1]) * t), int(top[2] + (bot[2] - top[2]) * t)))
    mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(mask)
    r = int(S * 0.225)
    md.rounded_rectangle([0, 0, S - 1, S - 1], radius=r, fill=255)
    img.paste(grad, (0, 0), mask)
    # inner cream ring (seal frame)
    inset = int(S * 0.075)
    d.rounded_rectangle([inset, inset, S - inset, S - inset], radius=int(r * 0.8), outline=(246, 233, 214, 150), width=max(2, int(S * 0.012)))
    # character 面
    f = font(int(S * 0.52))
    ch = "面"
    if f:
        bb = d.textbbox((0, 0), ch, font=f)
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        d.text(((S - w) / 2 - bb[0], (S - h) / 2 - bb[1] - S * 0.01), ch, font=f, fill=(255, 248, 240, 255))
    else:
        # fallback: simple face glyph (circle, eyes, smile)
        cx, cy, rr = S / 2, S / 2, S * 0.2
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=(255, 255, 255, 255), width=int(S * 0.03))
    return img.resize((size, size), Image.LANCZOS)


for name, size in [("apple-touch-icon.png", 180), ("icon-192.png", 192), ("icon-512.png", 512), ("icon-1024.png", 1024)]:
    make(size).save(os.path.join(OUT, name))
    print("wrote", name)
