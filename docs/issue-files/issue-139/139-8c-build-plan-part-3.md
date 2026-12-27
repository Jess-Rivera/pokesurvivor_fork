# #139 8c build plan, part 3: friendship hearts, the fatigue bar and the exhausted arrow (draft 2026-11-30)

Mockup: assets/excalidraw/team-menu-v2.excalidraw (the detail panel's notes; diff in team-menu-semantic-comparison.txt).
Opening: 139 - 8c Friendship Slice Opening.md (F9, D8). Rules: G.Friendship (js/systems/friendship.js).

## Built 2026-11-30 (differences from the plan)
- G.Friendship gained copyIsExhausted(copy) beside isExhausted(save, uid), as G.Evolution.copyIsReady: the grid, the
  Upgrade popup and the TMs shop's chosen face already hold the read copy, so they skip a second lookup.
- The arrow is ink with a thin white edge: a plain black arrow vanished on the portrait's own ink background.
- The hearts are small SVG hearts, not the ♥ and ♡ glyphs (the HUD font has no heart glyph to rely on).
- All in-run arrow checks live in tools/smoke-pause-menu.js (its run already has a saved copy); smoke-hud-overlay is
  unchanged.
- Checks: friendship-harness F9, friendship-mutate 50/50, smoke-evolve and smoke-pause-menu all passed, check.js clean.

## Answered (Jess, 2026-11-30)
- The friendship tooltip shows the value only, as drawn ("Friendship", then "NNN"). The threshold stays in the greyed
  Evolve tooltip, which already names the points missing.
- Hearts use the Unified red.
- The fatigue bar uses color.statusSleep (the library's chip colour: fill grey.mid, shade grey.slate), not in the
  game's tokens yet.
- The Items Bag as a 4 x 5 well grid is its own follow-up: #179. Pinning stays with #158.

## F9, revised (replaces the opening's row)

| # | Check | Relation |
|---|---|---|
| F9 | Display | the detail panel's 8 hearts are friendship's 8 binary digits, highest on the left (filled = 1), and the hover tooltip shows the same whole number; the fatigue bar's fill = fatigue (0 to 1), with the exhausted tick at 80%, and its tooltip reads the fatigue rounded down to a whole percent, then "/100%"; the down arrow shows exactly when fatigue is 80% or more (7999 units no, 8000 yes), on every portrait of that copy (D8) |

## What the player sees

```mermaid
flowchart TB
  subgraph Top["Top bar (type colour)"]
    N["Name, gender"] --- M["Favorite, Lock (top right)"]
    L["Lv. and EXP bar"] --- LU["Level Up"] --- T["Type chips"] --- H["8 hearts (binary friendship)"]
  end
  subgraph Body["Body (unchanged)"]
    S["Stats or Hex, Nature, Ability, Height, Weight, Starting Move"]
  end
  subgraph Bottom["Bottom bar (type colour)"]
    B["Bags"] --- MV["Moves"] --- E["Evolve"] --- F["Fatigue bar, red tick at 80%"]
  end
  Top --> Body --> Bottom
  H -. hover .-> HT["Friendship / 127"]
  F -. hover .-> FT["Fatigue / 64%/100%"]
```

- Hearts: on the level row, right of the type chips, under the favorite and lock marks. Filled heart and empty heart
  glyphs, both red.base.
- Fatigue bar: in the bottom bar's band right of Evolve to the panel's right edge, placed like the EXP bar in the top
  bar. Fill top statusSleep.fill, bottom statusSleep.shade; the empty part is transparent; a thin red.base tick at 80%.
- Down arrow: a small grey.ink down arrow at the bottom left of the portrait, on every portrait of a copy at 80% or more.
- The Bag button reads "Bags".

## What changes, file by file

| File | Change |
|---|---|
| js/systems/friendship.js | New isExhausted(save, uid): true when that copy's fatigue is at TUNE.exhaustedFrom or more; a missing copy is false. The one owner of the 80% line for every screen. About +6 lines (105 now). |
| js/ui/lib/tokens/tokens.js | New color.statusSleep.{fill, shade} as references to grey.mid and grey.slate (the library's colours-canon entry; no new colours). |
| js/ui/lib/primitives/portrait/portrait.js | RoundPortrait gains an `exhausted` prop that draws the down arrow at the face's bottom left (props only, as the primitive is). About +10 lines (80 now). Style in portrait.css. |
| tools/library (portrait.story.js) | One exhausted example on the Portraits board. |
| js/ui/menu-team-detail.js | The hearts (8 spans) with their tooltip on the level row; the fatigue bar right of Evolve with its tick and tooltip; both owned copies only. About +45 lines (474 now). |
| js/ui/menu-team-slots.js, menu-team-grid.js, menu-team.js (the drag ghost), menu-upgrades.js, shop-tms.js | Pass `exhausted` to their copy portraits. About +1 to 3 lines each (menu-team.js 971 now, stays under 1000). |
| js/ui/pause-pokemon.js, hud-player-panel.js (active slot), hud-kit-hp-bars.js (roster) | Pass `exhausted` from the Player's copyUid. Fatigue does not change during a run, so it reads the saved value. |
| js/ui/menu-team.js | The Bag button's label "Bag" becomes "Bags" (and its header comment). |
| css (team menu, portrait) | Hearts row, fatigue bar and tick, the arrow. |
| js/data/changelog.js | One line: friendship hearts, the fatigue bar and the exhausted arrow. |

Not given the arrow (no saved copy, or one that cannot be tired): the catch screen and keep-or-sell (new catches start at
0), the boss panel (leaders), the Evolve branch popup (it shows the species it becomes).

## Plan check

| Part | Reuses | New, and why | Where it lives |
|---|---|---|---|
| Exhausted rule | TUNE.exhaustedFrom, G.Copies.get | isExhausted: eight screens need the same 80% line; one owner, no copies of 0.8 | G.Friendship (the rules) |
| Fatigue colours | grey.mid, grey.slate | color.statusSleep tokens: the mockup names them; the library already defines them | tokens.js |
| Fatigue bar | Lib.Bar.TimerBar (fraction, light over base, transparent track), tooltipHandlers | the tick and its place only | menu-team-detail.js |
| Hearts | tooltipHandlers, the type chips' row | the 8 glyphs from friendship's binary digits | menu-team-detail.js |
| Down arrow | RoundPortrait's children slot pattern, ReadyMark's svg shape (mirrored) | the `exhausted` prop: every portrait site gets it with one attribute | portrait.js (library primitive) |

- Not built: the Items Bag grid (#179); pinning (#158); the run-end screen's changes (F14, now #181); hearts and fatigue on
  the short panel (catch screen, keep-or-sell: new catches are always 0% and base friendship).
- Touched-code cleanups: none planned.
- Size: no file crosses 1000 lines.

## Tests first (written before the build)
- docs/proposals/friendship-harness.js F9: isExhausted at 7999 and 8000 units, a missing copy false. Mutants: the
  boundary flipped to `>`, the TUNE value read as 0.9.
- tools/smoke-evolve.js (the Team menu block, beside F7): friendship 0, 1, 127, 128, 160, 244, 255 give the drawn
  hearts and the tooltip value; fatigue 0.5 gives a half-filled bar and "50%/100%", 0.799 gives "79%/100%"; the tick
  sits at 80% of the bar; the arrow shows on the slot, grid and ghost portraits at 80% and not at 79.99%; the button
  reads "Bags".
- tools/smoke-hud-overlay.js and tools/smoke-pause-menu.js: a team copy set to 80% shows the arrow on the active slot,
  the roster and the pause menu; one at 0% does not.

## Answered at approval (Jess, 2026-11-30)
- The two tooltips use the shared tooltip look (as every other tooltip), not the mockup's #fff000 in Michroma.
- Plan approved: build.
