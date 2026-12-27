# Glossary: ui

The game's own language for this area. The index and the rules of the glossary are in docs/specs/glossary.md.

## Terms

**Morale panel** (`pause.pokemonMorale`):
The Run Review panel that shows the friendship and the fatigue of the shown Pokemon before and after the run. It is only in Run Review, under the run stats. A member that has no saved copy shows "-".

_Avoid_: Bond panel (a bond is a bonded move group)

Rule: docs/specs/ui/pause-menu.md section 7, decision 2026-12-07-236-end-screen-mockup-picks

## UI library pieces

A piece is named by its look (decision 2026-11-18-155-library-pieces-named-by-look). The board, tools/library/index.html, draws every piece. These names came with #239.

**slider.track**:
A number setting as a strip filled teal up to a white handle, with its readout on the right. `G.Lib.Slider`.
_Avoid_: range input

**toggle.button**:
A value that stays picked, one strip of segments with the picked one filled teal (Fullscreen | Windowed). `G.Lib.ToggleButton`. button.glitch stays the action button, and toggle.power stays the on and off switch.
_Avoid_: radio, segmented control

**tab.rail**:
The column of tabs that picks the page of a window (Settings; Missions and Achievements). `G.Lib.Tabs`.
_Avoid_: category list

**field.cycler**:
A setting with more than 2 values: field.text's box with an arrow on each side and the value in the middle. `Cycler` in `G.Lib.Field`.
_Avoid_: spinner, carousel
