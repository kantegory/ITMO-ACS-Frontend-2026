"""Генератор иллюстрации hero для HW4 (Careerly).

Рисует иллюстрацию «карьера и рост» в двух темах (light/dark) и сохраняет её
в трёх форматах — AVIF, WebP и JPEG — для кроссбраузерного тега <picture>:

    hero.<ext>          — десктопный вариант 720×540 (1x)
    hero@2x.<ext>       — он же в 2x для Retina-экранов
    hero-640.<ext>      — вариант для узких экранов (<= 640 css px), 640×480
    hero-640@2x.<ext>   — он же в 2x

Иллюстрация масштабируется целиком (пропорционально, вместе с шрифтами),
поэтому узкий вариант — это тот же макет, а не обрезанная версия широкого.

Запуск (нужен Pillow с поддержкой AVIF и WebP):
    python scripts/generate_hero_images.py
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageColor, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "img" / "hero"

BASE_W, BASE_H = 720, 540
NARROW_W, NARROW_H = 640, 480
FONTS = Path(r"C:\Windows\Fonts")
LOCAL_FONTS = Path(__file__).resolve().parent / ".fonts"
# Manrope (OFL) — тот же шрифт, что подключён на странице; при отсутствии
# файла используется системный Segoe UI.
MANROPE = LOCAL_FONTS / "Manrope[wght].ttf"
MANROPE_URL = (
    "https://github.com/google/fonts/raw/main/ofl/manrope/Manrope%5Bwght%5D.ttf"
)
FALLBACK_BOLD = FONTS / "segoeuib.ttf"
FALLBACK_SEMI = FONTS / "seguisb.ttf"
FALLBACK_REGULAR = FONTS / "segoeui.ttf"

PALETTES = {
    "light": {
        "bg_top": "#f4f2ff",
        "bg_bottom": "#fbfbff",
        "wash_a": "#dcd7ff",
        "wash_b": "#cfe8ff",
        "orb_top": "#b7b0ff",
        "orb_bottom": "#5a4de0",
        "orb_shadow": (61, 47, 168, 70),
        "card": "#ffffff",
        "card_border": "#e4e3f3",
        "shadow": (40, 32, 92, 40),
        "accent": "#6558f5",
        "accent_soft": "#efeeff",
        "ink": "#1f2140",
        "muted": "#62647a",
        "spark_soft": "#8f86ff",
        "avatar": ["#6558f5", "#2e9e6b", "#ff9f1c"],
        "cloud": "#ffffff",
        "dot": "#d5d2f2",
        "house_wall": "#ffffff",
    },
    "dark": {
        "bg_top": "#1b1d3a",
        "bg_bottom": "#131427",
        "wash_a": "#2e2b6c",
        "wash_b": "#1e3a63",
        "orb_top": "#8f86ff",
        "orb_bottom": "#3f3596",
        "orb_shadow": (0, 0, 0, 150),
        "card": "#232747",
        "card_border": "#353b6a",
        "shadow": (0, 0, 0, 120),
        "accent": "#a49cff",
        "accent_soft": "#2f2d6e",
        "ink": "#eef0ff",
        "muted": "#a7abc9",
        "spark_soft": "#b9b3ff",
        "avatar": ["#8f86ff", "#3fbf88", "#ffb74d"],
        "cloud": "#2a2f58",
        "dot": "#33396b",
        "house_wall": "#eef0ff",
    },
}


def ensure_manrope() -> None:
    """Скачивает Manrope (OFL) в scripts/.fonts при первом запуске.

    Если сети нет, используется системный Segoe UI — картинки всё равно
    получатся, просто на пару пикселей шире по тексту.
    """
    if MANROPE.exists():
        return
    try:
        import urllib.request

        LOCAL_FONTS.mkdir(parents=True, exist_ok=True)
        print("Downloading Manrope font ->", MANROPE)
        urllib.request.urlretrieve(MANROPE_URL, MANROPE)
    except Exception as error:  # noqa: BLE001 — картинки сгенерируются с fallback-шрифтом
        print("Manrope not downloaded (%s), using fallback font" % error)


def font(weight: int, size: float, scale: float) -> ImageFont.FreeTypeFont:
    """Шрифт Manrope нужного начертания (или системный fallback)."""
    if MANROPE.exists():
        f = ImageFont.truetype(str(MANROPE), int(round(size * scale)))
        try:
            f.set_variation_by_axes([weight])
            return f
        except Exception:
            pass
    fallback = FALLBACK_BOLD if weight >= 700 else FALLBACK_SEMI if weight >= 600 else FALLBACK_REGULAR
    return ImageFont.truetype(str(fallback), int(round(size * scale)))


def rgba(color: str, alpha: int = 255) -> tuple[int, int, int, int]:
    r, g, b = ImageColor.getrgb(color)[:3]
    return (r, g, b, alpha)


def soft_blob(size, center, radius, blur, color) -> Image.Image:
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = center
    r = radius
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
    return layer.filter(ImageFilter.GaussianBlur(blur))


def sparkle(d: ImageDraw.ImageDraw, cx: float, cy: float, r: float, color: str) -> None:
    points = []
    for i in range(8):
        angle = math.radians(i * 45 - 90)
        rr = r if i % 2 == 0 else r * 0.3
        points.append((cx + rr * math.cos(angle), cy + rr * math.sin(angle)))
    d.polygon(points, fill=color)


def gradient_orb(size, center, radius, top, bottom) -> Image.Image:
    r = int(radius)
    grad = Image.new("RGBA", (2 * r, 2 * r), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    t0 = ImageColor.getrgb(top)
    b0 = ImageColor.getrgb(bottom)
    for y in range(2 * r):
        t = y / max(1, 2 * r - 1)
        col = tuple(int(t0[i] + (b0[i] - t0[i]) * t) for i in range(3))
        gd.line([(0, y), (2 * r, y)], fill=col + (255,))
    mask = Image.new("L", grad.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
    grad.putalpha(mask)
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    layer.alpha_composite(grad, (int(center[0]) - r, int(center[1]) - r))
    return layer


def render_theme(theme: str, width: int = BASE_W, height: int = BASE_H, scale: float = 1.0) -> Image.Image:
    """Возвращает RGBA-изображение иллюстрации (width*scale) x (height*scale).

    Все координаты заданы в логических единицах макета 720×540 и умножаются
    на единый коэффициент `k`, поэтому при любом размере макет сохраняет
    пропорции, а текст не вылезает из карточек.
    """
    p = PALETTES[theme]
    k = min(width / BASE_W, height / BASE_H) * scale
    px_w, px_h = int(round(width * scale)), int(round(height * scale))
    img = Image.new("RGBA", (px_w, px_h), "#ffffff")

    def S(v: float) -> float:
        return v * k

    def pt(x: float, y: float) -> tuple[float, float]:
        return (S(x), S(y))

    def box(x: float, y: float, bw: float, bh: float) -> tuple[float, float, float, float]:
        return (S(x), S(y), S(x + bw), S(y + bh))

    def stroke(v: float) -> int:
        return max(1, int(round(v * k)))

    # --- Фон: вертикальный градиент ---
    top = ImageColor.getrgb(p["bg_top"])
    bottom = ImageColor.getrgb(p["bg_bottom"])
    grad = Image.new("RGBA", img.size)
    gd = ImageDraw.Draw(grad)
    for y in range(img.height):
        t = y / max(1, img.height - 1)
        row = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        gd.line([(0, y), (img.width, y)], fill=row + (255,))
    img.alpha_composite(grad)

    # Мягкие цветовые пятна на фоне (повторяют градиент hero страницы).
    img.alpha_composite(soft_blob(img.size, pt(470, 150), S(230), S(80), rgba(p["wash_a"], 130)))
    img.alpha_composite(soft_blob(img.size, pt(620, 430), S(180), S(75), rgba(p["wash_b"], 120)))
    img.alpha_composite(soft_blob(img.size, pt(90, 440), S(160), S(60), rgba(p["wash_a"], 90)))

    d = ImageDraw.Draw(img)

    # --- Точечная сетка слева внизу ---
    for gy in range(4):
        for gx in range(6):
            x, y = pt(34 + gx * 22, 452 + gy * 22)
            r = S(2.2)
            d.ellipse((x - r, y - r, x + r, y + r), fill=p["dot"])

    # --- Орб ---
    orb_cx, orb_cy, orb_r = S(452), S(252), S(186)
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).ellipse(
        (orb_cx - orb_r + S(4), orb_cy - orb_r + S(18), orb_cx + orb_r + S(4), orb_cy + orb_r + S(18)),
        fill=p["orb_shadow"],
    )
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(S(26))))
    img.alpha_composite(gradient_orb(img.size, (orb_cx, orb_cy), orb_r, p["orb_top"], p["orb_bottom"]))

    hi = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(hi).ellipse(
        (orb_cx - S(110), orb_cy - S(150), orb_cx + S(80), orb_cy - S(20)),
        fill=(255, 255, 255, 34),
    )
    img.alpha_composite(hi.filter(ImageFilter.GaussianBlur(S(18))))
    d.ellipse(
        (orb_cx - orb_r, orb_cy - orb_r, orb_cx + orb_r, orb_cy + orb_r),
        outline=rgba("#ffffff", 48),
        width=stroke(2.5),
    )

    # --- График роста внутри орба ---
    cx0, base_y = S(342), S(352)
    axis = rgba("#ffffff", 170)
    d.line([(cx0, base_y), (cx0 + S(222), base_y)], fill=axis, width=stroke(4))
    d.line([(cx0, base_y), (cx0, base_y - S(150))], fill=axis, width=stroke(4))
    for i, (sx, rise) in enumerate([(0, 16), (42, 42), (84, 70), (126, 100), (168, 136)]):
        left = cx0 + S(16 + sx)
        height_px = S(rise + 14)
        shade = 255 - i * 13
        d.rounded_rectangle(
            (left, base_y - height_px, left + S(32), base_y),
            radius=stroke(7),
            fill=(shade, shade, shade, 240),
        )
    arrow = [
        (cx0 + S(20), base_y - S(36)),
        (cx0 + S(74), base_y - S(66)),
        (cx0 + S(118), base_y - S(60)),
        (cx0 + S(194), base_y - S(142)),
    ]
    d.line(arrow, fill="#ffffff", width=stroke(7), joint="curve")
    ax, ay = arrow[-1]
    d.polygon(
        [
            (ax + S(16), ay - S(4)),
            (ax - S(16), ay - S(18)),
            (ax + S(2), ay + S(20)),
        ],
        fill="#ffffff",
    )

    # --- Искорки и точки вокруг орба ---
    for (sx, sy, sr, col) in [
        (252, 100, 15, "#ffffff"),
        (640, 150, 11, "#ffffff"),
        (678, 330, 9, p["spark_soft"]),
        (212, 334, 8, p["spark_soft"]),
        (560, 70, 6, p["spark_soft"]),
    ]:
        x, y = pt(sx, sy)
        sparkle(d, x, y, S(sr), col)
    for (sx, sy, sr) in [(608, 396, 5), (282, 58, 4), (462, 30, 4), (690, 470, 5)]:
        x, y = pt(sx, sy)
        r = S(sr)
        d.ellipse((x - r, y - r, x + r, y + r), fill=p["spark_soft"])

    # --- Облака-капсулы ---
    for (ox, oy, ow) in [(40, 250, 74), (642, 250, 60), (238, 474, 66)]:
        d.rounded_rectangle(box(ox, oy, ow, 18), radius=stroke(9), fill=p["cloud"],
                            outline=p["card_border"], width=stroke(1))

    def card(x: float, y: float, cw: float, ch: float, radius: float = 18) -> None:
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle(
            box(x, y + 12, cw, ch),
            radius=stroke(radius),
            fill=p["shadow"],
        )
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(S(18))))
        d.rounded_rectangle(
            box(x, y, cw, ch),
            radius=stroke(radius),
            fill=p["card"],
            outline=p["card_border"],
            width=stroke(1.2),
        )

    a = p["accent"]

    # --- Карточка «2 800+ компаний» (сверху справа) ---
    card(494, 44, 198, 76, radius=16)
    for i, col in enumerate(p["avatar"]):
        ax_ = 510 + i * 23
        d.ellipse(box(ax_, 63, 30, 30), fill=col, outline=p["card"], width=stroke(3))
        tx, ty = pt(ax_ + 9, 69 - 0.5)
        d.text((tx, ty), ["M", "F", "C"][i], font=font(800, 13.5, k), fill="#ffffff")
    tx, ty = pt(589, 62)
    d.text((tx, ty), "2 800+", font=font(800, 16.5, k), fill=p["ink"])
    tx, ty = pt(589, 84)
    d.text((tx, ty), "компаний", font=font(400, 12.5, k), fill=p["muted"])

    # --- Карточка вакансии (слева сверху) ---
    card(26, 128, 288, 104)
    d.rounded_rectangle(box(46, 150, 60, 60), radius=stroke(14), fill=p["accent_soft"])
    bx, by = 64, 170
    d.rounded_rectangle(box(bx + 8, by - 6, 18, 9), radius=stroke(2.5), fill=a)
    d.rounded_rectangle(box(bx - 4, by, 42, 26), radius=stroke(5), fill=a)
    d.rectangle(box(bx - 4, by + 11, 42, 2.6), fill=p["accent_soft"])
    d.rounded_rectangle(box(bx + 14, by + 9, 6, 7), radius=stroke(1.5), fill=p["accent_soft"])
    tx, ty = pt(118, 151)
    d.text((tx, ty), "Frontend-разработчик", font=font(800, 16.5, k), fill=p["ink"])
    tx, ty = pt(118, 179)
    d.text((tx, ty), "Удалённо · от 180 000 ₽", font=font(400, 13.5, k), fill=p["muted"])
    d.rounded_rectangle(box(118, 202, 54, 17), radius=stroke(8), fill=p["accent_soft"])
    tx, ty = pt(125, 203)
    d.text((tx, ty), "Вакансия", font=font(600, 10.5, k), fill=p["accent"])

    # --- Карточка «Ваша карьера растёт» (справа снизу) ---
    card(310, 388, 314, 104)
    d.rounded_rectangle(box(330, 410, 60, 60), radius=stroke(14), fill=p["accent_soft"])
    gx, gy = 344, 424
    d.line([pt(gx, gy), pt(gx, gy + 32), pt(gx + 34, gy + 32)], fill=a, width=stroke(3))
    d.line([pt(gx + 6, gy + 25), pt(gx + 15, gy + 15), pt(gx + 22, gy + 20), pt(gx + 33, gy + 7)],
           fill=a, width=stroke(3.2), joint="curve")
    d.polygon([pt(gx + 25, gy + 6), pt(gx + 35, gy + 6), pt(gx + 35, gy + 16)], fill=a)
    tx, ty = pt(408, 414)
    d.text((tx, ty), "Ваша карьера растёт", font=font(800, 16.5, k), fill=p["ink"])
    tx, ty = pt(408, 442)
    d.text((tx, ty), "Новые возможности каждый день", font=font(400, 13, k), fill=p["muted"])

    # --- Домик-офис внизу слева ---
    hx, hy = 96, 356
    d.polygon([pt(hx, hy), pt(hx + 54, hy - 40), pt(hx + 108, hy)], fill=p["accent"])
    d.rounded_rectangle(box(hx + 10, hy, 88, 62), radius=stroke(8), fill=p["house_wall"],
                        outline=p["card_border"], width=stroke(1.2))
    d.rounded_rectangle(box(hx + 42, hy + 22, 24, 40), radius=stroke(4), fill=p["accent_soft"])
    d.rounded_rectangle(box(hx + 22, hy + 22, 12, 16), radius=stroke(3), fill=p["accent_soft"])
    d.rounded_rectangle(box(hx + 72, hy + 22, 12, 16), radius=stroke(3), fill=p["accent_soft"])

    # При несовпадении пропорций (width/height) центрируем макет по холсту.
    placed = Image.new("RGBA", img.size, ImageColor.getrgb(p["bg_top"]) + (255,))
    off_x = (px_w - int(round(BASE_W * k))) // 2
    off_y = (px_h - int(round(BASE_H * k))) // 2
    placed.alpha_composite(img.crop((0, 0, int(round(BASE_W * k)), int(round(BASE_H * k)))), (off_x, off_y))
    return placed


def save_variants(img: Image.Image, stem: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    bg = img.getpixel((0, 0))[:3]
    flat = Image.new("RGB", img.size, bg)
    flat.paste(img, mask=img.split()[3])
    flat.save(OUT / f"{stem}.jpg", "JPEG", quality=86, optimize=True, progressive=True, subsampling=2)
    flat.save(OUT / f"{stem}.webp", "WEBP", quality=84, method=6)
    flat.save(OUT / f"{stem}.avif", "AVIF", quality=58, speed=4)


def main() -> None:
    ensure_manrope()
    for theme in PALETTES:
        wide_2x = render_theme(theme, BASE_W, BASE_H, scale=2.0)
        save_variants(wide_2x.resize((BASE_W, BASE_H), Image.LANCZOS), f"hero-{theme}")
        save_variants(wide_2x, f"hero-{theme}@2x")
        narrow_2x = render_theme(theme, NARROW_W, NARROW_H, scale=2.0)
        save_variants(narrow_2x.resize((NARROW_W, NARROW_H), Image.LANCZOS), f"hero-{theme}-{NARROW_W}")
        save_variants(narrow_2x, f"hero-{theme}-{NARROW_W}@2x")
    print("Hero images written to", OUT)
    for f in sorted(OUT.iterdir()):
        print(f"  {f.name:28s} {f.stat().st_size / 1024:7.1f} KB")


if __name__ == "__main__":
    main()
