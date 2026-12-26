#!/usr/bin/env python3
"""Gera o ícone do HospedaPet: a pata do header (LuPawPrint, Lucide)
em creme sobre o coral da marca, como no Logo.

Saídas: adaptive icon (foreground transparente + fundo coral em
values/ic_launcher_background.xml), ícones legados quadrado/redondo
em todas as densidades e favicon/PWA em public/icons/.
Requer Pillow. Rode da raiz do repo: python3 scripts/gerar-icone.py
"""
import math
import os

from PIL import Image, ImageDraw

CORAL = (201, 71, 47, 255)      # --color-coral #c9472f
CREAM = (251, 247, 240, 255)    # --color-cream #fbf7f0
ROOT = os.path.join(os.path.dirname(__file__), "..")
SS = 4  # supersampling


def arc_points(p1, rx, ry, large, sweep, p2, steps=48):
    """Amostra um arco SVG (endpoint parametrization) em pontos."""
    x1, y1 = p1
    x2, y2 = p2
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    lam = dx * dx / rx**2 + dy * dy / ry**2
    if lam > 1:
        rx *= math.sqrt(lam)
        ry *= math.sqrt(lam)
    num = rx**2 * ry**2 - rx**2 * dy**2 - ry**2 * dx**2
    den = rx**2 * dy**2 + ry**2 * dx**2
    co = math.sqrt(max(0.0, num / den))
    if large == sweep:
        co = -co
    cx = co * rx * dy / ry + (x1 + x2) / 2
    cy = -co * ry * dx / rx + (y1 + y2) / 2
    def angle(ux, uy, vx, vy):
        d = math.hypot(ux, uy) * math.hypot(vx, vy)
        a = math.acos(max(-1, min(1, (ux * vx + uy * vy) / d)))
        return -a if ux * vy - uy * vx < 0 else a
    t1 = angle(1, 0, (x1 - cx) / rx, (y1 - cy) / ry)
    dt = angle((x1 - cx) / rx, (y1 - cy) / ry, (x2 - cx) / rx, (y2 - cy) / ry)
    if not sweep and dt > 0:
        dt -= 2 * math.pi
    if sweep and dt < 0:
        dt += 2 * math.pi
    return [
        (cx + rx * math.cos(t1 + dt * i / steps),
         cy + ry * math.sin(t1 + dt * i / steps))
        for i in range(steps + 1)
    ]


def quad_points(p0, pc, p1, steps=24):
    return [
        ((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * pc[0] + t**2 * p1[0],
         (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * pc[1] + t**2 * p1[1])
        for t in (i / steps for i in range(steps + 1))
    ]


def paw_polygon():
    """Silhueta da almofada do LuPawPrint (viewBox 24x24)."""
    pts = []
    pts += arc_points((9, 10), 5, 5, 0, 1, (14, 15))          # a5 5 0 0 1 5 5
    pts += [(14, 18.5)]                                       # v3.5
    pts += arc_points((14, 18.5), 3.5, 3.5, 0, 1, (7.16, 19.545))
    pts += quad_points((7.16, 19.545), (6.52, 17.48), (4.46, 16.84))
    pts += arc_points((4.46, 16.84), 3.5, 3.5, 0, 1, (5.5, 10))
    return pts


TOES = [(11, 4, 2), (18, 8, 2), (20, 16, 2)]  # círculos do LuPawPrint


def draw_paw(draw, size, coverage):
    """Desenha a pata centrada ocupando `coverage` da largura."""
    # caixa da pata no viewBox: x 2..22, y 2..21.3 aprox.
    scale = size * coverage / 20.0
    ox = size / 2 - 12 * scale
    oy = size / 2 - 11.65 * scale
    poly = [(ox + x * scale, oy + y * scale) for x, y in paw_polygon()]
    draw.polygon(poly, fill=CREAM)
    for cx, cy, r in TOES:
        draw.ellipse(
            [ox + (cx - r) * scale, oy + (cy - r) * scale,
             ox + (cx + r) * scale, oy + (cy + r) * scale],
            fill=CREAM,
        )


def icon(size, shape):
    big = size * SS
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if shape == "square":
        draw.rectangle([0, 0, big, big], fill=CORAL)
        draw_paw(draw, big, 0.72)
    elif shape == "round":
        draw.ellipse([0, 0, big, big], fill=CORAL)
        draw_paw(draw, big, 0.64)
    elif shape == "foreground":
        # zona segura do adaptive icon: pata dentro dos 66% centrais
        draw_paw(draw, big, 0.58)
    elif shape == "maskable":
        draw.rectangle([0, 0, big, big], fill=CORAL)
        draw_paw(draw, big, 0.58)
    return img.resize((size, size), Image.LANCZOS)


def save(img, *parts):
    path = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)
    print("gerado", os.path.relpath(path, ROOT), img.size)


DENSITIES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
for density, px in DENSITIES.items():
    base = ("android", "app", "src", "main", "res", f"mipmap-{density}")
    save(icon(px, "square"), *base, "ic_launcher.png")
    save(icon(px, "round"), *base, "ic_launcher_round.png")
    save(icon(px * 108 // 48, "foreground"), *base, "ic_launcher_foreground.png")

save(icon(512, "maskable"), "public", "icons", "icon-512.png")
save(icon(192, "square"), "public", "icons", "icon-192.png")
save(icon(180, "square"), "public", "icons", "apple-touch-icon.png")
save(icon(32, "square"), "public", "icons", "favicon-32.png")
