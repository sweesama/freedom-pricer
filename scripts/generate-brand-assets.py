import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
FONTS_DIR = Path(r"C:\Windows\Fonts")

PAPER_BG = (250, 249, 246)      # #FAF9F6
PAPER_CARD = (244, 241, 234)    # #F4F1EA
INK_PRIMARY = (24, 23, 21)      # #181715
INK_SECONDARY = (99, 95, 88)    # #635F58
BORDER_LIGHT = (229, 223, 211)  # #E5DFD3
VERMILION = (200, 67, 43)       # #C8432B
SEAL_TEXT = (250, 249, 246)     # #FAF9F6


def pick_font(candidates, size):
    for name in candidates:
        p = FONTS_DIR / name
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def rotate_point(px, py, cx, cy, deg):
    rad = math.radians(deg)
    c, s = math.cos(rad), math.sin(rad)
    dx, dy = px - cx, py - cy
    return (cx + dx * c - dy * s, cy + dx * s + dy * c)


def draw_rounded_poly(draw, x, y, w, h, r, cx, cy, deg, fill):
    # Approximate rotated rounded rectangle cleanly via polygon corners with small chamfered/circular corners
    pts = []
    corners = [
        (x + r, y + r, 180, 270),
        (x + w - r, y + r, 270, 360),
        (x + w - r, y + h - r, 0, 90),
        (x + r, y + h - r, 90, 180),
    ]
    for arc_x, arc_y, a0, a1 in corners:
        for step in range(9):
            ang = math.radians(a0 + (a1 - a0) * step / 8)
            ux = arc_x + r * math.cos(ang)
            uy = arc_y + r * math.sin(ang)
            pts.append(rotate_point(ux, uy, cx, cy, deg))
    draw.polygon(pts, fill=fill)


def render_brand_mark(size):
    """Render the geometric Obsidian Squircle + Ivory Tag + Vermilion Eyelet at exact target pixel size."""
    S = 2048
    k = S / 64.0
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Subtle vertical gradient for obsidian squircle
    bg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    bg_draw = ImageDraw.Draw(bg)
    top_rgb = (39, 36, 32)
    bot_rgb = (19, 18, 16)
    for row in range(S):
        t = row / max(1, S - 1)
        col = tuple(int(top_rgb[i] + (bot_rgb[i] - top_rgb[i]) * t) for i in range(3)) + (255,)
        bg_draw.line([(0, row), (S, row)], fill=col)

    mask = Image.new("L", (S, S), 0)
    mask_draw = ImageDraw.Draw(mask)
    m = 2.0 * k
    rad = 15.0 * k
    mask_draw.rounded_rectangle([m, m, S - m, S - m], radius=rad, fill=255)
    img = Image.composite(bg, img, mask)
    draw = ImageDraw.Draw(img)

    # Subtle crisp rim inside squircle via alpha_composite (no REPLACE-blending halo)
    rim_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    rim_draw = ImageDraw.Draw(rim_layer)
    rim_m = 3.2 * k
    rim_draw.rounded_rectangle(
        [rim_m, rim_m, S - rim_m, S - rim_m],
        radius=13.8 * k,
        outline=(255, 255, 255, 28),
        width=max(2, int(1.1 * k)),
    )
    img = Image.alpha_composite(img, rim_layer)
    draw = ImageDraw.Draw(img)

    # Geometric chamfered price tag (rotated +42 deg around 32, 32)
    cx = 32.0 * k
    cy = 32.0 * k
    deg = 42.0

    # Local 64-space tag outline with chamfered top and rounded bottom corners
    raw_tag = [
        (23.5, 11.5),
        (40.5, 11.5),
        (47.5, 18.8),
        (47.5, 49.5),
    ]
    for step in range(9):
        ang = math.radians(0 + 90 * step / 8)
        raw_tag.append((43.5 + 4.0 * math.cos(ang), 49.5 + 4.0 * math.sin(ang)))
    raw_tag.append((20.5, 53.5))
    for step in range(9):
        ang = math.radians(90 + 90 * step / 8)
        raw_tag.append((20.5 + 4.0 * math.cos(ang), 49.5 + 4.0 * math.sin(ang)))
    raw_tag.append((16.5, 18.8))

    rot_tag = [rotate_point(px * k, py * k, cx, cy, deg) for px, py in raw_tag]
    draw.polygon(rot_tag, fill=(250, 247, 240, 255))

    # Vermilion seal eyelet + faint warm bevel halo (solid opaque blend on ivory)
    ex, ey = rotate_point(32.0 * k, 20.8 * k, cx, cy, deg)
    halo_r = 4.65 * k
    draw.ellipse([ex - halo_r, ey - halo_r + 0.35 * k, ex + halo_r, ey + halo_r + 0.35 * k], fill=(224, 218, 208, 255))
    seal_r = 4.15 * k
    draw.ellipse([ex - seal_r, ey - seal_r, ex + seal_r, ey + seal_r], fill=(214, 71, 46, 255))

    # Two precision Swiss ledger ticks inside tag body
    draw_rounded_poly(draw, 22.5 * k, 31.5 * k, 19.0 * k, 4.2 * k, 2.1 * k, cx, cy, deg, (24, 23, 21, 255))
    draw_rounded_poly(draw, 22.5 * k, 39.5 * k, 12.5 * k, 3.8 * k, 1.9 * k, cx, cy, deg, (200, 67, 43, 255))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def generate_icons():
    specs = [
        (ASSETS_DIR / "icon-512.png", 512),
        (ASSETS_DIR / "icon-192.png", 192),
        (ASSETS_DIR / "apple-touch-icon.png", 180),
        (ASSETS_DIR / "favicon-48.png", 48),
        (ASSETS_DIR / "favicon-32.png", 32),
    ]
    for path, sz in specs:
        render_brand_mark(sz).save(path, format="PNG", optimize=True)

    # Multi-size favicon.ico (16x16, 32x32, 48x48)
    base_ico = render_brand_mark(48)
    base_ico.save(ROOT / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])


def generate_og_cover():
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER_BG)
    draw = ImageDraw.Draw(img)

    # Outer & inner editorial double border
    draw.rectangle([34, 34, W - 34, H - 34], outline=BORDER_LIGHT, width=2)
    draw.rectangle([48, 48, W - 48, H - 48], outline=BORDER_LIGHT, width=1)

    # Subtle warm card panel on right for seal & quick stats
    draw.rounded_rectangle([830, 88, W - 88, H - 150], radius=16, fill=PAPER_CARD, outline=BORDER_LIGHT, width=2)

    font_kicker = pick_font(["msyhbd.ttc", "msyh.ttc"], 20)
    font_title = pick_font(["STZHONGS.TTF", "STSONG.TTF", "simsun.ttc", "msyhbd.ttc"], 92)
    font_sub = pick_font(["msyhbd.ttc", "msyh.ttc"], 30)
    font_body = pick_font(["msyh.ttc", "Deng.ttf"], 22)
    font_metric = pick_font(["msyhbd.ttc", "msyh.ttc"], 24)

    draw.text((92, 98), "THE FREEDOM PRICER  ·  2026 EDITION", font=font_kicker, fill=INK_SECONDARY)
    draw.text((88, 152), "自由标价器", font=font_title, fill=INK_PRIMARY)

    draw.rounded_rectangle([92, 286, 99, 368], radius=3, fill=VERMILION)
    draw.text((118, 286), "财富自由需要多少钱", font=font_sub, fill=INK_PRIMARY)
    draw.text((118, 330), "现有存款能躺平多少年", font=font_sub, fill=VERMILION)

    draw.text((92, 412), "支持自定义长租月数、子女教育婚嫁与任意预期寿命", font=font_body, fill=INK_SECONDARY)
    draw.text((92, 448), "打开即算 · 全参数实时联动 · 不收集任何个人财务隐私", font=font_body, fill=INK_SECONDARY)

    # Embed crisp 128x128 brand mark on right panel
    mark = render_brand_mark(128)
    img.paste(mark, (924, 124), mark)

    right_lines = [
        ("双核测算", INK_PRIMARY),
        ("480倍永续 / 存款寿命线", INK_SECONDARY),
        ("三套专业海报 · 扫码分享", INK_SECONDARY),
    ]
    ry = 282
    for text, color in right_lines:
        f = font_metric if color == INK_PRIMARY else font_body
        rb = draw.textbbox((0, 0), text, font=f)
        tw = rb[2] - rb[0]
        rx = 988 - tw / 2 - rb[0]
        draw.text((rx, ry), text, font=f, fill=color)
        ry += 40 if color == INK_PRIMARY else 34

    draw.line([(92, H - 104), (W - 92, H - 104)], fill=BORDER_LIGHT, width=2)
    draw.text((92, H - 84), "参考数据源自国家统计局及全球各地 2025–2026 统计公报与世界银行 CPI", font=font_body, fill=INK_SECONDARY)

    out_path = ASSETS_DIR / "og-cover.png"
    img.save(out_path, format="PNG", optimize=True)


if __name__ == "__main__":
    generate_icons()
    generate_og_cover()
    print("Generated brand icons (SVG/ICO/512/192/180/48/32) and og-cover.png successfully.")
