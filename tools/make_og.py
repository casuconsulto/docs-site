#!/usr/bin/env python3
"""make_og.py — generate the site's og image and touch icon with PIL.

Glitch style per the standing aesthetic: black ground, halftone dot field,
scanlines, neon green/pink/cyan channel-split title text, a few pixel-sort
smear bars. Outputs assets/og-image.png at exactly 1200x630 and
assets/apple-touch-icon.png at 180x180. Deterministic (seeded) so re-runs
don't churn the repo. Uses PIL's bundled bitmap font scaled up — no font
files, no google fonts, nothing fetched.
"""

import os
import random

from PIL import Image, ImageDraw, ImageFont

GREEN = (57, 255, 106)
PINK = (255, 46, 136)
CYAN = (34, 211, 238)
INK = (238, 242, 247)
BG = (7, 8, 10)
ASSETS = os.path.join(os.path.dirname(__file__), "..", "assets")


def load_font(size):
    """Best available PIL font at ``size``; falls back to the bitmap default.

    DejaVu ships with most PIL installs; if it is missing the default
    bitmap font still renders, just smaller — the image stays valid.
    """
    for candidate in ("DejaVuSansMono-Bold.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            continue
    return ImageFont.load_default()


def halftone(draw, width, height, rng):
    """Draw a halftone dot field whose density swells toward the corners."""
    step = 26
    for y in range(step // 2, height, step):
        for x in range(step // 2, width, step):
            dx = abs(x - width / 2) / (width / 2)
            dy = abs(y - height / 2) / (height / 2)
            r = 1 + 5 * max(dx, dy) ** 2
            color = (26, 33, 44) if rng.random() > 0.06 else rng.choice(
                [(20, 60, 34), (64, 18, 40), (14, 52, 64)])
            draw.ellipse([x - r, y - r, x + r, y + r], fill=color)


def scanlines(img):
    """Darken every third row — the vhs tracking feel, kept subtle."""
    px = img.load()
    w, h = img.size
    for y in range(0, h, 3):
        for x in range(w):
            r, g, b = px[x, y]
            px[x, y] = (r * 3 // 4, g * 3 // 4, b * 3 // 4)
    return img


def smear_bars(draw, width, height, rng):
    """A few horizontal pixel-sort smears in the neon palette."""
    for _ in range(14):
        y = rng.randrange(height)
        x0 = rng.randrange(width // 2)
        length = rng.randrange(80, 520)
        color = rng.choice([GREEN, PINK, CYAN])
        draw.rectangle([x0, y, x0 + length, y + rng.choice([2, 3, 5])],
                       fill=tuple(c // 3 for c in color))


def make_og(path, lines=("docs.casuconsulto", ".click"),
            sub="the operators manual",
            small="an interactive hitchhiker's guide to the ecosystem",
            seed=343):
    """Render a 1200x630 og image: channel-split title over halftone.

    Parameterised for the two faces of the system — docs and wiki each
    get a unique image in the same glitch language (standing og rule:
    unique per subdomain, never a shared placeholder).
    """
    rng = random.Random(seed)
    img = Image.new("RGB", (1200, 630), BG)
    draw = ImageDraw.Draw(img)
    halftone(draw, 1200, 630, rng)
    smear_bars(draw, 1200, 630, rng)
    title_font = load_font(84)
    sub_font = load_font(40)
    small_font = load_font(28)
    y = 150
    for line in lines:
        for dx, color in ((4, PINK), (-4, CYAN), (0, INK)):
            draw.text((90 + dx, y), line, font=title_font, fill=color)
        y += 104
    draw.rectangle([92, y + 6, 92 + 340, y + 14], fill=GREEN)
    draw.text((90, y + 36), sub, font=sub_font, fill=GREEN)
    draw.text((90, y + 96), small, font=small_font, fill=(139, 149, 165))
    img = scanlines(img)
    img.save(path, "PNG")
    print(f"og: {path} {img.size}")


def make_touch_icon(path, mark="d.", seed=34):
    """Render a 180x180 touch icon: a green glitch mark on black."""
    rng = random.Random(seed)
    img = Image.new("RGB", (180, 180), BG)
    draw = ImageDraw.Draw(img)
    halftone(draw, 180, 180, rng)
    font = load_font(96)
    for dx, color in ((3, PINK), (-3, CYAN), (0, GREEN)):
        draw.text((38 + dx, 34), mark, font=font, fill=color)
    img = scanlines(img)
    img.save(path, "PNG")
    print(f"icon: {path} {img.size}")


if __name__ == "__main__":
    os.makedirs(ASSETS, exist_ok=True)
    make_og(os.path.join(ASSETS, "og-image.png"))
    make_touch_icon(os.path.join(ASSETS, "apple-touch-icon.png"))
    make_og(os.path.join(ASSETS, "og-wiki.png"),
            lines=("wiki.casuconsulto", ".click"),
            sub="the living wiki",
            small="personal documentation, vibes division",
            seed=719)
    make_touch_icon(os.path.join(ASSETS, "apple-touch-icon-wiki.png"),
                    mark="w.", seed=71)
