# Pause menu (in-run menu) design

Spec for #82, built on feature/pause-menu-rework. Owner: Jess (design doc pasted 2026-11-11). Mockup:
`assets/ui/In Run Menu Reduced.png`. Grid references (A11-E14 and so on) name cells in the gridded rips under
`assets/ui/BW Pokedex rip/_grid/` (see its README); a bare reference means `b2-lower`. The rips are inspiration;
the game draws its own versions.

Tags follow CLAUDE.md "Requirement tags". Everything Jess wrote is `[Approved]`; questions are `[Open]` until answered.

## 1. Layout and buttons (#233, decisions 2026-12-06-233-pause-menu-mockup-rulings and 2026-12-06-233-feel-test-rulings)
Board page: `mockups/pause`. Every piece is a `G.Lib` piece. The game dims the frozen run behind the menu.

| Column (left to right) | Pieces |
|---|---|
| 1. Roster | Six `portrait.round` faces, and the bond well below them (section 5) |
| 2. Detail panel | The Team menu panel with the pause props (section 4) |
| 3. Middle column | The held item square, the berry pocket, the team items pocket, the Trash pocket, the button panel, `pause.pokemonRunStats` (top to bottom) |
| 4. Run Info | `pause.runInfoDetailed` (section 6) |

- [Approved] The four columns are centered on the screen.
- [Approved] The button panel holds Resume, End Run and Settings as `button.glitch` buttons.
- [Approved] End Run opens `modal.dialog.negative` through `G.UI.ask`: title "End Run?", confirm "End Run", back-out
  "Cancel". Note: "You will lose any EVs earned and Pokemon caught, including the Poke Balls used." The dialog opens
  on Cancel. The pause key does nothing while a dialog is open.
- [Legacy behavior] The Poke Ball, its open animation and the in-ball questions are gone (#233).

## 2. Entry and exit (decision 2026-12-06-233-feel-test-rulings)
- [Approved] Each of the 9 panels plays the CRT ease-in for 140 ms. The button panel is first. The other panels
  follow in a random order. Each panel starts 40 ms after the panel before it. The entry ends at 460 ms (range 400
  to 500 ms). Each piece of the middle column is a separate panel.
- [Approved] On exit, all panels play the CRT in reverse at the same time (140 ms). The game resumes when the exit
  ends.

## 3. Pockets (middle column, #227)
- [Approved] The berry pocket is above the team items pocket, as on the run screen. Each pocket shows only its bought
  wells.
- [Approved] A hover on a filled well shows the item name (title) and its description (body). For Snowball Badge,
  Brass Knuckles, Sharp Scissors and Pikachu's Tear, the tooltip adds the `G.Items.runHud` tracker text after the
  body, in `color.teal.base`.
- [Approved] The Trash pocket (was the Temporary Pocket), 4 slots, always open. It holds held items taken off a
  Pokemon, and berries and team items set aside to destroy (Jess, 2026-11-12, #90 feel test). Berries and team items
  move by click or drag between their own bought slots and the Trash pocket only, never onto a Pokemon or the other
  pocket. Dropped on a filled slot of the same kind, they swap. A team item set aside stops working for the whole team
  until it goes back. The one Stone at a time rule still holds (a Stone goes back only onto the carried Stone).
- [Approved] Resume (Resume, Esc or P) with items in the Trash pocket opens `modal.dialog.negative`: title "Destroy
  Items?", body "Items in Trash Pocket will be destroyed.", confirm "Destroy Items". The note lists the item names,
  separated by commas. The dialog opens on Cancel. Destroy Items empties the pocket and resumes. Destroyed items can
  still be found again as normal pickups. End Run is not gated (the pocket ends with the run).

## 4. Pokemon detail panel (second column)
The Team menu panel of the game (`G.MenuTeamDetail.PausePanel`, never a copy of the board panel) with the pause
props: the two type bars, the name, the run level in the top deep end, the HP bar, the type chips, the Team menu's
stats box, Cards Taken, Moves, and the Q and E arrows in the bottom deep end. No EXP ring (#233).
- [Approved] Panel size is static (549 x 975 px).
- [Approved] The top bar uses the first type, the bottom bar the second type (or the first again).
- [Approved] The HP bar is 272 px wide, under the name, its numbers right-aligned under it. The type chips end under
  the corner of the top bar, 123 px from the panel's right edge (pause panel only; #234 covers the Team menu).
- [Approved] Stats box (decision 2026-12-06-233-feel-test-rulings): the Team menu's own box (`G.MenuTeamDetail.Stats`),
  the six stat rows, the foot row (No., region, rarity, BST) and the `Hex` toggle. It opens on the rows. The toggle
  choice holds until the page reloads, as in the Team menu. The hex view is the three-band hex below, at the Team
  hex's size, place, grid and label fonts.
- [Approved] Held item: the held item square at the top of the middle column, a square slot only; its name and effect
  are in the hover tooltip (Jess, 2026-11-11, replacing the Remove and Give buttons).
- [Approved] Moving held items (Jess, 2026-11-11): click, or drag and drop, works for every held item in the menu,
  between the held item square, the Trash pocket and the roster faces. Click picks the item up,
  a second click puts it down; no highlight shows where it can go (Jess, 2026-11-11: the player figures it out).
  Putting it anywhere that is not a fitting slot, Esc, or clicking the item again returns it to where it came from. Putting it on a Pokemon that holds one swaps the two (the other item
  goes where this one came from). The held item square onto the Trash pocket takes the item off.
- [Approved] Stat hex (Jess, 2026-11-11, settled after three rounds the same day): drawn in real stat numbers from the
  game's formula (G.Stats, nature included; HP at its mainline size, before the game's HP_SCALAR doubling, so it matches
  the online calculators and the other five's scale, while the HP bar keeps the game's number) with the species'
  base stats and this copy's IVs and EVs. Three bands, each growing out from the one inside it (no overlap), each
  filled 35% as the Team hex (Jess 2026-12-06): the first type's colour = the stats at level 1; white = the growth
  from level 1 to its level now; yellow = what cards and run effects add (the bonus combat uses). The edge (Jess, 2026-11-11, replacing "50, then the next 100 up") is
  300 when the highest drawn stat is 300 or less, 600 up to 600, else 1000; every value is drawn between 10% and 100%
  of the radius, so a level 1 stat is never a dot and a value past 1000 sits on the rim. The edge number sits in a
  break of the outer line between HP and Atk, turned along it, in blue. Each corner shows the stat name over the final
  stat, with the yellow "+X%" when run effects add some: beside the name at HP and Spe, on its own line under the
  number at the four side corners (Jess, 2026-11-11, #98). The final stat is HP as the game has it (after HP_SCALAR, the HP bar's
  number) though the shape draws it at mainline size, the others with nature, level and run effects. Hovering a corner
  shows the copy's make-up: "Base: N, IV: N, EV: N", always on top of the other corners. The widest labels (a 4 digit
  stat with "+100%" under it) stay inside the stats box.
- [Approved] Cards Taken and Moves are `panel.pixel` boxes in the first type's ramp, their titles in the menus' title
  yellow (Jess 2026-12-06). Both scroll, with a scroll bar in the type's colours.
- [Approved] The Q and E arrows in the bottom deep end, and the Q and E keys, show the previous and next Pokemon.
  A and D do not (decision 2026-12-06-233-build-plan-rulings).
- [Approved] Cards Taken lists the cards that apply to this Pokemon (this absorbs #83). Settled (Jess, 2026-11-12,
  docs/decisions/2026-11-12-83-cards-taken-counts-and-move-tooltip-changes.md): the DPS panel's rows, name and pick
  count (Vitamins by the vitamin's name), same order, 26 px rows minimum in the shared scroll box, a long name wraps.
  A move card or type Damage card shows when one of this Pokemon's moves can take it (on the move's own data); Stat
  Climb Speed and Stat Change Duration when one of its moves changes a stat; Bench Regeneration with a team of 2 or
  more; Vitamins always. Those three team-only cards show their real number on hover. Empty: "No cards yet."
- [Approved] The move tooltip's "Cards:" line (Jess, 2026-11-12): each field the team's cards changed on that move,
  the move's own value then the one combat uses ("cd 1.2 s to 0.92 s", "burn 10% to 100% (max)"), "(max)" where a
  cap, floor or pick limit stopped it; a field two cards share is one entry. No line when no card touches the move.
- [Legacy behavior] The fixed 558 px detail tooltip (Jess, 2026-11-12) is gone: every tooltip is placed by the one
  tooltip layer (#102).
- [Approved] Every pause menu tooltip is the topmost layer (Jess, 2026-11-12): all of them (items, held item, stat hex
  corners, moves, Run Stats, Cards Taken) are drawn in one shared tooltip layer, the stage's last child
  (tools/library.html). Leaving the anchor, scrolling its box, picking up an item, another Pokemon, or closing the menu hides it.
- [Approved] Move list rows: today's per-move numbers plus the hit damage against a typical enemy. The move tooltip
  rework is a separate issue.
- [Approved] `pause.pokemonRunStats` (#233: the last panel of the middle column) holds the shown Pokemon's name, a
  divider and its run rows (map docs/AI Outputs/Issue-91/91d - Run Stats Box (detail panel).txt), 26 px each. Super eff. is a share of its HIT damage, burn
  and poison ticks left out (RS1); every row shows at zero ("0", "0:00", "--"), so the box never changes (RS3). Rows: Kills, Field, Damage, Share, Best hit, Super
  eff., Taken, Healed, Faints, Down, Statuses (one total, per kind on hover), DoT dmg. Numbers past 9,999 read
  compact (41.2k, 1.3M).
- [Approved] Kill credit (Jess, 2026-11-12): the Pokemon whose hit finished the enemy gets the kill; a burn or poison
  tick that finishes it credits whoever inflicted it. The team kill count is unchanged.
- [Approved] Damage over time on enemies (Jess, 2026-11-12): burn, poison and toxic ticks are credited to the
  Pokemon that inflicted them and join its Damage and the team's DPS (the DPS panel reads higher for status-heavy
  teams). A status already on keeps one inflicter: a stronger source takes it over, a tie keeps the first.
- [Approved] Taken and Healed (Jess, 2026-11-12, TK1 and H1): Taken is HP lost to hits and damage over time from
  others; self costs (move recoil, Life Orb) do not count. Healed is every HP a Pokemon gets back (heals, berries, Shell
  Bell, Regeneration, the HP Regen card on the bench, springs); a revive is not a heal and neither is a max HP gain.
  A badge's full-HP refill on members still standing rides with the revive package and is not Healed (Jess, 2026-11-12).
- Built in 91-1 (2026-11-12): every move hands burn and poison the same strength today, so in practice the first
  inflicter keeps the credit until the status ends. Shell Bell still ignores burn and poison ticks, as before.

## 5. Roster (first column; #233, decision 2026-12-06-233-feel-test-rulings)
- [Approved] Six `portrait.round` faces (96 px, 4 px rim) in slot order, an empty face for an empty slot. Each rim is
  the Pokemon's types (split for two types). A click shows that Pokemon in the detail panel; each face also takes a
  dropped held item.
- [Approved] The shown Pokemon wears `selected`: a yellow ring outside the type rim, as wide as the rim, no gap, with
  the shimmer. From the inside out: portrait, type rim, ring.
- [Approved] The Pokemon on the field shows the field ball: the open frame of the ball it was caught in (a Poke Ball
  when the copy has none), on the rim at the face's top right, 1x. It shows also when that Pokemon is the shown one.
  The run HUD roster shows the same ball at 0.5x in place of `cursor.ring`.
- [Approved] The bond well (#222, decision 2026-12-09-222-bond-pick-slice-opening): a 40 px `G.Lib.Well` with a bond pink
  ring and the bond icon, below the last face. The faces do not move for it. It shows only while the team holds a
  bond, with a count from two bonds up, and not in the Run Review. It opens the bond screen, which returns here.
- [Approved] Keys (#222): Left goes to this column, to the bond well or else to the shown face. Up and Down go through
  the faces and the well, and a face shows its Pokemon. Right goes back to the buttons. Enter opens the bond well.
- [Legacy behavior] The team panel of six cards (3 x 2) is gone (#233).

## 6. Run Info panel (left)
- [Approved] Same design as the DPS-Upgrades panel, different content. Not affected by that panel's opacity or
  on/off setting.
- [Approved] Scope (Jess, 2026-11-12): everything about the run, or team wide / run wide. Anything about one Pokemon
  goes to the detail panel; a per-Pokemon stat shows here only as its team total.
- [Approved] Layout (Jess, 2026-11-12): sections Progress, Combat, Faints, Statuses Inflicted, Loot, EVs Earned,
  Region Best, as in docs/AI Outputs/Issue-91/91c - Run Info Panel (left).txt. 24 px text, 36 px rows; the panel
  scrolls. Faints shows the team total, Most Faints and time fainted, tracked per Pokemon for the Run Stats box.
  Statuses Inflicted aggregates the per-Pokemon counts per kind, plus damage over time.
- [Approved] Counting rules (Jess, 2026-11-12):
  - A faint is every time a team member reaches 0 HP: on the field, on the bench from DoT, and the final wipe.
    A Focus Sash save is not a faint. Most Faints ties show the lower team slot; with no faints its lines hide.
  - Time fainted is run time from the faint until that member is revived (badge revive, Re-Do) or the run ends.
  - A status counts as inflicted only when it newly lands: a refresh, an immune, a blocked major or a reapply
    window does not count. Only kinds landed this run are listed ("None yet" when empty). Damage over time is
    the status ticks the team deals to enemies (burn, poison, toxic; a trap deals no damage, checked 2026-11-12).
  - The run name and time stay pinned while the rest scrolls; the scroll bar is slate.
  - [Approved] (Jess, 2026-11-12, map 91-2D) DD1: every pause menu scroll bar can be dragged as well as wheeled
    (Run Info, the move list, Cards Taken). DD3: Super effective is a share of the team's HIT damage; burn and poison
    ticks are left out, since a tick can never be super effective.
- [Approved] Region Best (Jess, 2026-11-12): a new save field, per region, absent from old saves (read as "No record
  yet"). Checked when a run ends (faint or End Run). Better = higher loop, then more gyms beaten, then the tie rule:
  same furthest place, two runs that cleared the same gym compare run end (the longer survival wins), two runs that
  died in the same gym's fight compare when that fight began (the sooner wins); an exact tie keeps the old record (DR3,
  Jess 2026-11-12). Distance always beats time: a run that dies one gym short is never a new best however fast.
  Dying inside a gym's fight ranks above clearing the gym before it (DR4). The Best row reads "Loop 3, Gym 3
  cleared, lasted 85:10" or "Died at Loop 3, Gym 4, reached it 82:30" (DR5). Times read mm:ss always,
  minutes past 59 (82:30). Only solo runs set it. End Run pressed during a gym fight counts as dying in that fight
  (RC1). All regions keeps its own record, separate from each region (RC2, Jess 2026-11-12).
  It shows as a pace delta against the record's gym times, growing once the record had already beaten your next gym
  (DR1, Jess 2026-11-12, map 91-2). A run flagged by the debug tools (the flag that keeps it off the ranking) never sets a record. Until the
  loop counter and the Elite Four exist, a real run's record is in practice gyms beaten plus time. Dev verification
  goes through the debug tools in the 91c map (guest saves under ?dev are in memory only).
- [Approved] Contents: total run kills, the best record on this region (two values: run time, and the highest gym or
  Elite Four member beaten on the highest loop). The record is the furthest run (highest loop, then highest gym or
  Elite Four member beaten) and that run's time; ties go to the faster time. A new save field, absent from old saves. loop number, elites killed, items picked
  up, EVs earned this run (per stat), run time, coins, badges this run, biggest single hit, shinies seen.

## 7. End of run (Jess, 2026-11-12, and the library look of #236, decision 2026-12-07-236-end-screen-mockup-picks)
The three screens use the 1920 x 1080 stage of the pause menu. Co-op keeps the old screens (deferred). The board
pages are `mockups/end-run`, `mockups/ev-screen` and `pause.pokemonMorale`.

End Run (js/ui/end-run.js):
- [Approved] End Run screen (#103): the title "EXPEDITION OVER" (a fall or a quit) and two buttons. "Run Review" opens
  the Run Review. The second button reads "Learn from the Loss" when the run has whole EVs to give (it opens the EV
  screen), and "Return Home" when the run has none. The old results card and the Ko-fi ask are gone, because Run
  Info shows the coins, the Silver, the shinies and the rest. No end of run screen shows the Poke Balls and the Master
  Balls that the run earned (the save still gets them).
- [Approved] A quit (End Run in the pause menu) gives no EVs. Thus a quit always shows "Return Home".
- [Approved] The look (#236): full `color.grey.ink` over the run. The title is Michroma 88 px in `color.red.base`,
  centered top to bottom. The buttons are two Neutral `button.glitch`, 320 x 54 px, 60 px apart, 180 px under the
  top of the title.
- [Approved] The intro (#236, `INTRO` in end-run.js):

  | Step | Time |
  |---|---|
  | The dim to black | 1000 ms, linear |
  | The title slam: the flight out of the tube, then the landing on the glass. The title is 112% at the impact. | 210 ms flight, 240 ms landing |
  | The shake at the impact | 240 ms |
  | A beat | 150 ms |
  | The CRT of each button (the pause menu `CRT`) | 140 ms each, 40 ms apart |

  One button, picked at random, MUST fail to start 1 or 2 times before its CRT (130 ms each, 90 ms apart).
- [Approved] During the intro, a key or a click MUST skip to the end of the intro. A held key (a repeat) MUST NOT skip
  the intro. The skip input MUST NOT press a button and MUST NOT move the focus.
- [Approved] Keys: after the intro, no button has the focus. Move_Left focuses Run Review. Move_Right focuses the second
  button. The first Enter focuses Run Review and MUST NOT press a button. Then Move_Left, Move_Right and a hover move
  the focus, and either Enter key presses the focused button. Esc does nothing, thus a stray key cannot skip the EVs.
- [Approved] When the Back of Run Review returns to End Run, the title and the buttons MUST show at once, with no intro.
  Run Review has the focus.

Run Review:
- [Approved] Run Review (#92): the pause menu opens again as read-only. It shows Run Info, the roster and the detail
  panel in their pause menu places, and all hover tooltips. It has no pockets, and nothing accepts an item. The button
  panel holds one button, "Back", to the End Run screen (Enter and Esc too). Q and E step the Pokemon. The old end of
  run team sheet and its Run Cards totals are retired from this path.
- [Approved] The Morale panel (`pause.pokemonMorale`, #236, F14 of #181): a panel under the run stats, only in Run
  Review. The in-run pause menu MUST NOT show it. It shows the friendship and the fatigue of the shown Pokemon before
  and after the run, from the `G.Friendship.settleRun` result. The values MUST be equal to the save before and after
  the run end (a fall, a crash or a quit).

  | Part | Look |
  |---|---|
  | Size | 250 x 150 px, pad 14 px, Michroma for all text |
  | Title | "Morale", 30 px, then a divider |
  | Head | "Before" and "After" in `color.yellow.base` |
  | Rows | "Friendship" (the number) and "Fatigue" (a whole percent, rounded down), 14 px |
  | After friendship | `color.green.base` when it rose, `color.red.base` when it fell, white when it stayed |
  | After fatigue | A gradient: green at 0%, the Fighting type base at 40%, red at 80% (the exhausted line), `color.red.dark` at 100% |
  | No copy | Each value is "-" |

  #237 adds hover tooltips that explain each change.

EV screen (js/ui/ev-screen.js):
- [Approved] EV screen (#104, the Columns look of #236): full `color.grey.ink` at once (no dim, no fade). A label panel
  330 px wide (the stat name white, and the EVs that the run still has for that stat in `color.teal.base`). Then one `panel.clean` column
  for each team slot, 12 px apart, from 140 px down. Each column has the `portrait.round` face (96 px, stroke 4, the
  type rim, split for two types, no ring), "x / 510" and a bar to 510 under it, then one cell for each row. An empty
  slot keeps an empty face. The rows are HP, Attack, Defense, Speed, Special Defense and Special Attack (the clockwise
  order of the hex), all six always.
- [Approved] Each cell is `end.evCell`, the Bar look: "- N +N +" over a bar of 104 x 6 px to 252. The copy's EVs are
  white, and the additions of this screen are a yellow "+N". The + step greys out at 252 in a stat, at 510 for each
  Pokemon, or when the stat has nothing left. The bars use the same colors.
- [Approved] The EV steps (Jess, 2026-11-13, decision `2026-11-13-104-ev-screen-giving-and-old-screen-retired`). A
  click on + or - moves 1 EV, Shift-click moves 10 (cut to what fits), and a hold repeats after 0.35 s at about 12
  a second. "x / 510" counts the additions of this screen. The - step only takes back the additions of this screen
  (to lower old EVs is the parked 5b berries).
- [Approved] EV buttons: `button.glitch`, 240 x 54 px, 60 px apart, at 820 px. "Learn" (Positive) saves what the player
  gave and goes home. If EVs remain, Learn asks first, and the game discards them. "Go Home" (Negative) saves
  nothing and always asks "Discard all EVs and return?" with "Yes" and "Cancel". The EV screen has no way back to End
  Run or Run Review.
- [Approved] Both asks use the shared confirmation dialog (G.UI.ask). Learn has the focus first. Move_Left and
  Move_Right move it, either Enter key presses, and Esc does nothing (the End Run rule). The old allocation screen
  (scr-evs) is retired.
- [Approved] The goodbye of Learn (Jess, 2026-11-13, #104c): after the game saves the EVs, the shared toast says
  "Lessons Learned, Returning Home" for 2 s. The EV screen stays open and takes no input, then the main menu opens. Go
  Home has no toast.

## Scope notes
- [Approved] Co-op pause keeps the old screen (multiplayer is deferred). Touch versions of the hover tooltips wait
  for #72. Keyboard: Esc cancels a held item move first, then closes the menu; Q and E do prev and next; either Enter key (main
  or number pad) presses the green button, and the menu's buttons never take the page's focus (the #88 Enter bug, fixed
  in #89).
- [Approved] The end of run uses the pause menu's look: section 7.

## Open questions
#82 is closed (2026-11-13). A new question gets its own area:ui issue; answers move into the sections above.
