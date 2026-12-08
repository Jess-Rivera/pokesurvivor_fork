"""tools/make_upgrade_card_icons.py: builds the level-up card icons (#238) from Jess's primitives.

The primitives in assets/icons/upgrade-card-icons/primitives/ are drawings on transparent, one per card, plus one
upgrade arrow (the badge). Each icon is composed the same way, so the set stays consistent:
- the drawing fits a box anchored bottom-left;
- the badge sits at one size in the top-right corner;
- a thin gap is cut out of the drawing around the badge.
The three heart cards cut a sign (plus, minus, Poke Ball) out of the heart's centre before the badge is applied.
Pierce takes the biggest size that stays clear of the badge, so its arrow tip is never cut.
Work happens at WORK_SIZE and is scaled down to ICON_SIZE at the end. The output is white on transparent at 64 px,
like the type icons in assets/icons/types/.

To change a size or the gap, change one constant and run: python tools/make_upgrade_card_icons.py
"""

from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "assets" / "icons" / "upgrade-card-icons"
PRIMITIVES = OUTPUT / "primitives"

ICON_SIZE = 64  # px, the size of the type icons
WORK_SIZE = 512  # px, composed at 8x and scaled down once
# The fractions below are of the icon's side.
PADDING = 0.04  # the empty border
DRAWING_BOX = 0.84  # the drawing's box, anchored bottom-left inside the padding
BADGE_HEIGHT = 0.56  # the badge's height; it sits in the top-right corner
BADGE_GAP = 0.035  # the gap cut out of the drawing around the badge
HEART_SIGN_DROP = 0.05  # of the heart's height: the sign sits this much below the heart's widest point

# output name: primitive. Each is a drawing plus the badge.
PLAIN_ICONS = {
    "ailment-up": "base-ailment-chance",
    "damage-up": "base-attack-damage",
    "chain-up": "base-chain-hop",
    "cooldown-rate-up": "base-cooldown-rate",
    "impact-speed-up": "base-impact-speed",
    "knockback-up": "base-knockback",
    "lifetime-up": "base-lifetime-duration",
    "projectile-count-up": "base-projectile-count",
    "projectile-speed-up": "base-projectile-speed",
    "range-up": "base-range-up",
    "shield-up": "base-shield",
    "size-up": "base-size",
    "stat-climb-up": "base-stat-climb",
    "stat-duration-up": "base-stat-duration",
    "width-up": "base-width-up",
}
# output name: (sign primitive, sign width as a fraction of the heart's width)
HEART_ICONS = {
    "heal-up": ("base-plus", 0.42),
    "recoil-reduction-up": ("base-negative-2", 0.40),
    "bench-regen-up": ("base-pokeball", 0.50),
}
PIERCE = ("pierce-up", "base-pierce-attempt-4")
VITAMIN = ("vitamin", "base-vitamin")  # opens the stat choice: no badge
BADGE = "upgrade-arrow"


def load_mask(primitive):
    """The primitive's alpha channel, cropped to the drawing."""
    alpha = Image.open(PRIMITIVES / f"{primitive}.png").convert("RGBA").getchannel("A")
    return alpha.crop(alpha.getbbox())


def fit(mask, box_width, box_height):
    """The mask scaled to fit the box, keeping its proportions."""
    ratio = min(box_width / mask.width, box_height / mask.height)
    size = (max(1, round(mask.width * ratio)), max(1, round(mask.height * ratio)))
    return mask.resize(size, Image.LANCZOS)


def fraction(value):
    """A fraction of the icon's side, in work pixels."""
    return round(WORK_SIZE * value)


def place_drawing(mask):
    """The drawing on a work canvas, centred in its box, the box anchored bottom-left."""
    canvas = Image.new("L", (WORK_SIZE, WORK_SIZE), 0)
    padding = fraction(PADDING)
    box = round((WORK_SIZE - 2 * padding) * DRAWING_BOX)
    drawing = fit(mask, box, box)
    left = padding + (box - drawing.width) // 2
    top = WORK_SIZE - padding - box + (box - drawing.height) // 2
    canvas.paste(drawing, (left, top))
    return canvas


def badge_layer():
    """The badge on a work canvas, in the top-right corner."""
    badge = load_mask(BADGE)
    height = fraction(BADGE_HEIGHT)
    badge = badge.resize((round(badge.width * height / badge.height), height), Image.LANCZOS)
    canvas = Image.new("L", (WORK_SIZE, WORK_SIZE), 0)
    corner_padding = fraction(PADDING / 2)
    canvas.paste(badge, (WORK_SIZE - badge.width - corner_padding, corner_padding))
    return canvas


def solid_silhouette(mask):
    """Each column filled between its top and bottom pixel: closes the badge's stripes into one shape."""
    source = mask.load()
    solid = Image.new("L", mask.size, 0)
    target = solid.load()
    for column in range(mask.width):
        rows = [row for row in range(mask.height) if source[column, row] > 128]
        for row in range(rows[0], rows[-1] + 1) if rows else ():
            target[column, row] = 255
    return solid


def badge_keep_out():
    """The area the drawing may not use: the badge's silhouette grown by the gap."""
    gap_filter_size = fraction(BADGE_GAP) * 2 + 1
    return solid_silhouette(badge_layer()).filter(ImageFilter.MaxFilter(gap_filter_size))


def add_badge(drawing_canvas):
    """The gap cut out of the drawing, then the badge drawn on top."""
    return ImageChops.lighter(ImageChops.subtract(drawing_canvas, badge_keep_out()), badge_layer())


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
    """The sign cut out of the whole heart at its centre, then the badge."""
    heart = place_drawing(load_mask("base-heart"))
    left, top, right, bottom = heart.getbbox()
    centre_x = (left + right) / 2  # the heart is symmetric: its middle lines up with the tip
    _, centre_y = widest_point(heart)
    centre_y += (bottom - top) * HEART_SIGN_DROP
    sign_size = round((right - left) * sign_width)
    sign = fit(load_mask(sign_primitive), sign_size, sign_size)
    sign_layer = Image.new("L", heart.size, 0)
    sign_layer.paste(sign, (round(centre_x - sign.width / 2), round(centre_y - sign.height / 2)))
    return add_badge(ImageChops.subtract(heart, sign_layer))


def clear_of_badge_icon(primitive):
    """The biggest size, bottom-left anchored, that does not touch the badge or its gap."""
    mask = load_mask(primitive)
    padding = fraction(PADDING)
    keep_out = badge_keep_out()
    for width in range(WORK_SIZE - 2 * padding, 0, -4):
        drawing = mask.resize((width, max(1, round(mask.height * width / mask.width))), Image.LANCZOS)
        canvas = Image.new("L", (WORK_SIZE, WORK_SIZE), 0)
        canvas.paste(drawing, (padding, WORK_SIZE - padding - drawing.height))
        if not ImageChops.multiply(canvas, keep_out).getbbox():
            return add_badge(canvas)
    raise ValueError(f"{primitive} does not fit beside the badge")


def save_icon(name, work_canvas):
    """The work canvas scaled to ICON_SIZE, saved white on transparent."""
    alpha = work_canvas.resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS)
    icon = Image.new("RGBA", (ICON_SIZE, ICON_SIZE), (255, 255, 255, 0))
    icon.putalpha(alpha)
    icon.save(OUTPUT / f"{name}.png")


def main():
    for name, primitive in PLAIN_ICONS.items():
        save_icon(name, add_badge(place_drawing(load_mask(primitive))))
    for name, (sign_primitive, sign_width) in HEART_ICONS.items():
        save_icon(name, heart_icon(sign_primitive, sign_width))
    save_icon(PIERCE[0], clear_of_badge_icon(PIERCE[1]))
    save_icon(VITAMIN[0], place_drawing(load_mask(VITAMIN[1])))
    count = len(PLAIN_ICONS) + len(HEART_ICONS) + 2
    print(f"wrote {count} icons to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
