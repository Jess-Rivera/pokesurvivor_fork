"""tools/make_learn_status_icons.py: bakes the TR Shop's learn status icons (#228) from Jess's black masters.

The masters in assets/icons/toggle/ are black on transparent (Noun Project, credited in CREDITS.md). A CSS mask
tint does not load on file:// (Chrome blocks the mask image by CORS), so the colour is baked into each copy here.
Each copy keeps the master's alpha, takes one colour, and fits a square box, centred. The box is twice the drawn
size (the status draws at 30 px) so it stays sharp on a 2x screen.

To change a colour or a size, change one line in ICONS or BOX_SIZE and run: python tools/make_learn_status_icons.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MASTERS = ROOT / "assets" / "icons" / "toggle"
OUTPUT = ROOT / "assets" / "icons" / "learn-status"
BOX_SIZE = 60  # px: the status draws at 30 px (run-shops-draft.js RUN_SHOP.teamRow.statusSize), baked at 2x

# output name: (master file, colour). The colours are the Unified tones the board's status used before the icons.
ICONS = {
    "able": ("able.png", "#38d030"),  # unified.green base (color.rim.focus.base): can learn it
    "already-knows": ("already-knows.png", "#828282"),  # grey.mid: knows it
    "unable": ("unable.png", "#fb3041"),  # unified.red base (color.hp.low.fill): unable to learn, any reason
}


def hex_to_rgb(colour):
    """'#rrggbb' to an (r, g, b) tuple."""
    return tuple(int(colour[index : index + 2], 16) for index in (1, 3, 5))


def tinted_icon(master_path, colour):
    """The master's alpha in one colour, fitted into a BOX_SIZE square and centred."""
    master = Image.open(master_path).convert("RGBA")
    alpha = master.getchannel("A")
    alpha = alpha.crop(alpha.getbbox())  # trim the empty margin so every icon fills the box the same way
    scale = BOX_SIZE / max(alpha.size)
    fitted_size = (max(1, round(alpha.width * scale)), max(1, round(alpha.height * scale)))
    alpha = alpha.resize(fitted_size, Image.LANCZOS)
    solid = Image.new("RGBA", fitted_size, hex_to_rgb(colour) + (255,))
    solid.putalpha(alpha)
    box = Image.new("RGBA", (BOX_SIZE, BOX_SIZE), (0, 0, 0, 0))
    box.paste(solid, ((BOX_SIZE - fitted_size[0]) // 2, (BOX_SIZE - fitted_size[1]) // 2))
    return box


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, (master_file, colour) in ICONS.items():
        tinted_icon(MASTERS / master_file, colour).save(OUTPUT / f"{name}.png", optimize=True)
    print(f"learn status icons: {len(ICONS)} written to {OUTPUT.relative_to(ROOT).as_posix()}/")


if __name__ == "__main__":
    main()
