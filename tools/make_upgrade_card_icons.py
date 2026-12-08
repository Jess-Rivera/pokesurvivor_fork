"""tools/make_upgrade_card_icons.py: builds the level-up card icons (#238) from Jess's primitives.

The primitives in assets/icons/upgrade-card-icons/primitives/ are drawings on transparent, one per card, plus one
upgrade arrow (the badge). Jess 2026-12-08: the badge is its own file, so every drawing sits centred and the screen
places the badge at one spot for every card:
- each drawing fits a centred box, so its middle is the icon's middle;
- the badge is upgrade-badge.png, cropped to the arrow; the screen draws it over the card's well.
The three heart cards cut a sign (plus, minus, Poke Ball) out of the heart's centre.
Work happens at WORK_SIZE and is scaled down to ICON_SIZE at the end. The output is white on transparent at 64 px,
like the type icons in assets/icons/types/.

To change a size, change one constant and run: python tools/make_upgrade_card_icons.py
"""

from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "assets" / "icons" / "upgrade-card-icons"
PRIMITIVES = OUTPUT / "primitives"

ICON_SIZE = 64  # px, the size of the type icons; the badge's height too
WORK_SIZE = 512  # px, composed at 8x and scaled down once
PADDING = 0.04  # of the icon's side: the empty border round the centred drawing
HEART_SIGN_DROP = 0.05  # of the heart's height: the sign sits this much below the heart's widest point
# optical nudges (Jess 2026-12-08), of the icon's side, rightward: a drawing whose main shape is off its box's middle
# reads off-centre though its box is centred. Pierce: the two rings read as the icon and sit left of the arrow's box.
# A nudge never pushes the drawing past the canvas edge (Pierce: its padding, about 3 px in the 104 px well)
OPTICAL_NUDGE_RIGHT = {"base-pierce-attempt-4": 0.04}

# output name: primitive
PLAIN_ICONS = {
    "ailment-up": "base-ailment-chance",
    "damage-up": "base-attack-damage",
    "chain-up": "base-chain-hop",
    "cooldown-rate-up": "base-cooldown-rate",
    "impact-speed-up": "base-impact-speed",
    "knockback-up": "base-knockback",
    "lifetime-up": "base-lifetime-duration",
    "pierce-up": "base-pierce-attempt-4",
    "projectile-count-up": "base-projectile-count",
    "projectile-speed-up": "base-projectile-speed",
    "range-up": "base-range-up",
    "shield-up": "base-shield",
    "size-up": "base-size",
    "stat-climb-up": "base-stat-climb",
    "stat-duration-up": "base-stat-duration",
    "vitamin": "base-vitamin",  # opens the stat choice: the screen draws no badge on it
    "width-up": "base-width-up",
}
# output name: (sign primitive, sign width as a fraction of the heart's width)
HEART_ICONS = {
    "heal-up": ("base-plus", 0.42),
    "recoil-reduction-up": ("base-negative-2", 0.40),
    "bench-regen-up": ("base-pokeball", 0.50),
}
BADGE = ("upgrade-badge", "upgrade-arrow")


def load_mask(primitive):
    """The primitive's alpha channel, cropped to the drawing."""
    alpha = Image.open(PRIMITIVES / f"{primitive}.png").convert("RGBA").getchannel("A")
    return alpha.crop(alpha.getbbox())


def fit(mask, box_width, box_height):
    """The mask scaled to fit the box, keeping its proportions."""
    ratio = min(box_width / mask.width, box_height / mask.height)
    size = (max(1, round(mask.width * ratio)), max(1, round(mask.height * ratio)))
    return mask.resize(size, Image.LANCZOS)


def place_drawing(mask, nudge_right=0.0):
    """The drawing on a work canvas, as big as the padding allows, centred, then nudged right (height unchanged)."""
    canvas = Image.new("L", (WORK_SIZE, WORK_SIZE), 0)
    box = WORK_SIZE - 2 * round(WORK_SIZE * PADDING)
    drawing = fit(mask, box, box)
    left = (WORK_SIZE - drawing.width) // 2 + round(WORK_SIZE * nudge_right)
    if left + drawing.width > WORK_SIZE:
        raise ValueError("the nudge pushes the drawing past the canvas edge")
    canvas.paste(drawing, (left, (WORK_SIZE - drawing.height) // 2))
    return canvas


def widest_point(mask):
    """Centre of the shape's largest inner circle, found by eroding until the shape is almost gone."""
    last_box = mask.getbbox()
    while True:
        mask = mask.filter(ImageFilter.MinFilter(9))
        box = mask.getbbox()
        if not box:
            break
        last_box = box
    return ((last_box[0] + last_box[2]) / 2, (last_box[1] + last_box[3]) / 2)


def heart_icon(sign_primitive, sign_width):
    """The sign cut out of the whole heart at its centre."""
    heart = place_drawing(load_mask("base-heart"))
    left, top, right, bottom = heart.getbbox()
    centre_x = (left + right) / 2  # the heart is symmetric: its middle lines up with the tip
    _, centre_y = widest_point(heart)
    centre_y += (bottom - top) * HEART_SIGN_DROP
    sign_size = round((right - left) * sign_width)
    sign = fit(load_mask(sign_primitive), sign_size, sign_size)
    sign_layer = Image.new("L", heart.size, 0)
    sign_layer.paste(sign, (round(centre_x - sign.width / 2), round(centre_y - sign.height / 2)))
    return ImageChops.subtract(heart, sign_layer)


def save_white(name, alpha):
    """An alpha mask saved white on transparent."""
    image = Image.new("RGBA", alpha.size, (255, 255, 255, 0))
    image.putalpha(alpha)
    image.save(OUTPUT / f"{name}.png")


def main():
    for name, primitive in PLAIN_ICONS.items():
        drawing = place_drawing(load_mask(primitive), OPTICAL_NUDGE_RIGHT.get(primitive, 0.0))
        save_white(name, drawing.resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS))
    for name, (sign_primitive, sign_width) in HEART_ICONS.items():
        save_white(name, heart_icon(sign_primitive, sign_width).resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS))
    badge = load_mask(BADGE[1])
    save_white(BADGE[0], badge.resize((round(badge.width * ICON_SIZE / badge.height), ICON_SIZE), Image.LANCZOS))
    count = len(PLAIN_ICONS) + len(HEART_ICONS)
    print(f"wrote {count} icons and {BADGE[0]}.png to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
