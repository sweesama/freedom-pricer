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


def generate_icon():
    size = 512
    # Render at 2x then downsample for ultra-crisp rounded edges
    scale = 2
    S = size * scale
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    margin = 24 * scale
    radius = 112 * scale
    draw.rounded_rectangle(
        [margin, margin, S - margin, S - margin],
        radius=radius,
        fill=VERMILION,
    )

    # Subtle inner border line for craft seal texture
    inset = 46 * scale
    draw.rounded_rectangle(
        [inset, inset, S - inset, S - inset],
        radius=radius - 22 * scale,
        outline=(250, 249, 246, 55),
        width=4 * scale,
    )

    font = pick_font(["STZHONGS.TTF", "STSONG.TTF", "simsun.ttc", "msyhbd.ttc"], 290 * scale)
    text = "自"
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = (S - tw) / 2 - bbox[0]
    ty = (S - th) / 2 - bbox[1]
    draw.text((tx, ty), text, font=font, fill=SEAL_TEXT)

    out = img.resize((size, size), Image.Resampling.LANCZOS)
    out.save(ASSETS_DIR / "icon-512.png", format="PNG", optimize=True)


def generate_og_cover():
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER_BG)
    draw = ImageDraw.Draw(img)

    # Outer & inner editorial double border
    draw.rectangle([34, 34, W - 34, H - 34], outline=BORDER_LIGHT, width=2)
    draw.rectangle([48, 48, W - 48, H - 48], outline=BORDER_LIGHT, width=1)

    # Subtle warm card panel on right for seal & quick stats
    draw.rounded_rectangle([830, 88, W - 88, H - 150], radius=16, fill=PAPER_CARD, outline=BORDER_LIGHT, width=2)

    # Top-left kicker label
    font_kicker = pick_font(["msyhbd.ttc", "msyh.ttc"], 20)
    font_title = pick_font(["STZHONGS.TTF", "STSONG.TTF", "simsun.ttc", "msyhbd.ttc"], 92)
    font_sub = pick_font(["msyhbd.ttc", "msyh.ttc"], 30)
    font_body = pick_font(["msyh.ttc", "Deng.ttf"], 22)
    font_seal = pick_font(["STZHONGS.TTF", "STSONG.TTF", "simsun.ttc", "msyhbd.ttc"], 56)
    font_metric = pick_font(["msyhbd.ttc", "msyh.ttc"], 24)

    draw.text((92, 98), "THE FREEDOM PRICER  ·  2026 EDITION", font=font_kicker, fill=INK_SECONDARY)

    # Main editorial title
    draw.text((88, 152), "自由标价器", font=font_title, fill=INK_PRIMARY)

    # Vermilion vertical accent rule beside subtitle
    draw.rounded_rectangle([92, 286, 99, 368], radius=3, fill=VERMILION)
    draw.text((118, 286), "财富自由需要多少钱", font=font_sub, fill=INK_PRIMARY)
    draw.text((118, 330), "现有存款能躺平多少年", font=font_sub, fill=VERMILION)

    # Descriptive highlights strictly inside left column (no overlap with right card at x=830)
    draw.text((92, 412), "支持自定义长租月数、子女教育婚嫁与任意预期寿命", font=font_body, fill=INK_SECONDARY)
    draw.text((92, 448), "打开即算 · 全参数实时联动 · 不收集任何个人财务隐私", font=font_body, fill=INK_SECONDARY)

    # Right panel: vermilion dual-character seal "自由" + metadata
    seal_x, seal_y, seal_s = 924, 124, 128
    font_seal = pick_font(["STZHONGS.TTF", "STSONG.TTF", "simsun.ttc", "msyhbd.ttc"], 48)
    draw.rounded_rectangle([seal_x, seal_y, seal_x + seal_s, seal_y + seal_s], radius=14, fill=VERMILION)
    for idx, ch in enumerate(["自", "由"]):
        sb = draw.textbbox((0, 0), ch, font=font_seal)
        cw = sb[2] - sb[0]
        cx = seal_x + (seal_s - cw) / 2 - sb[0]
        cy = (seal_y + 18 - sb[1]) if idx == 0 else (seal_y + 68 - sb[1])
        draw.text((cx, cy), ch, font=font_seal, fill=SEAL_TEXT)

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

    # Bottom footer strip
    draw.line([(88, H - 114), (W - 88, H - 114)], fill=BORDER_LIGHT, width=2)
    draw.text((92, H - 92), "内置全球 86 城 2025–2026 统计公报基准 · 30秒生成专属段位海报", font=font_body, fill=INK_SECONDARY)

    badge_text = "纯前端零上传"
    bb = draw.textbbox((0, 0), badge_text, font=font_kicker)
    bw = (bb[2] - bb[0]) + 34
    bh = (bb[3] - bb[1]) + 18
    bx2 = W - 88
    bx1 = bx2 - bw
    by1 = H - 80 - bh / 2
    by2 = by1 + bh
    draw.rounded_rectangle([bx1, by1, bx2, by2], radius=bh / 2, fill=INK_PRIMARY)
    draw.text((bx1 + (bw - (bb[2] - bb[0])) / 2 - bb[0], by1 + (bh - (bb[3] - bb[1])) / 2 - bb[1]), badge_text, font=font_kicker, fill=PAPER_BG)

    img.save(ASSETS_DIR / "og-cover.png", format="PNG", optimize=True)


if __name__ == "__main__":
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    generate_icon()
    generate_og_cover()
    print("Generated assets/icon-512.png and assets/og-cover.png")
