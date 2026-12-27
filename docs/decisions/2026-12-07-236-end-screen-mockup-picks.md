---
title: "#236 mockup picks: the End Run intro, the EV screen columns and the Morale panel (Jess)"
date: 2026-12-07
issues: [236, 181]
area: ui
canonical: "docs/specs/ui/pause-menu.md"
---
# 2026-12-07: the #236 mockup picks (Jess)

- [Approved] End Run (`mockups/end-run`): the Row layout, the title centered top to bottom, the buttons 180 px below the title top. The intro MUST be: the dim to black in 1000 ms, then the title slam (210 ms flight, 112% at impact, 240 ms landing, a 240 ms shake), then the CRT entry of the buttons. One random button fails 1 or 2 times first. No button has the focus at the start.
- [Approved] EV screen (`mockups/ev-screen`): the Columns layout and the `end.evCell` Bar look. Each column shows the EV total as "N / 510" and a bar to 510. The face has no ring.
- [Approved] The panel name is "Morale" (`pause.pokemonMorale`), not "Bond", because a bond is a bonded move group (docs/specs/moves/glossary.md). All text is `font.michroma`.
- [Approved] The After friendship is `color.green.base` when it rose, `color.red.base` when it fell, and white when it stayed. The After fatigue uses a gradient: green at 0%, the Fighting type orange at 40%, red at 80%, `color.red.dark` at 100%.
- [Approved] End Run keys when no button has the focus (Jess, later on 2026-12-07):
  - Move_Left focuses Run Review. Move_Right focuses the second button.
  - On the first press of Enter, the focus goes to Run Review. That Enter MUST NOT press a button.
- [Approved] During the End Run intro, a key or a click MUST skip to the end of the intro. The buttons show and no button has the focus. The input MUST NOT press a button.
- [Approved] When Run Review's Back returns to End Run, the title and the buttons MUST show at once, with no intro. Run Review has the focus.
- [Approved] #236 MUST remove `SlantedButton` (`button.slanted`) from the library, the kit and the board, because no screen uses it after the slice.
- Why: Jess reviewed the board pages and picked these looks in chat. Jess answered the key questions before the red tests.

Canonical: docs/specs/ui/pause-menu.md.
