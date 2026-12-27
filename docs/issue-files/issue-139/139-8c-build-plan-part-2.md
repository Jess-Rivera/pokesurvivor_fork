# #139 8c build plan, part 2: fatigue items, the bag menu and the Items Bag, Shop rows (draft 2026-11-30)

Status: approved and built 2026-11-30; Jess to feel-test.

## Built (differences from the plan)
- G.Copies exports FATIGUE_UNITS so G.FatigueItems works in the saved hundredths without restating them.
- The Shop's evolution item section became a table of counted kinds (evolution, fatigue) in gacha-ui.js, so the two
  share the cards, the owned squares, the cursor ids and one buy (buyCountedItem). Evolution cursor ids and
  data-evo-item are unchanged.
- The Items Bag lists only what is owned (an inventory); an empty one says "Items bought in the Shop land here."
  Evolution items follow the Shop's order (Box Link, Metal Coat, ... Sweets, Pots).
- A toast below 1% says "under 1%" rather than a 0% that is not 0.
- The 0.01% floor is only reachable with a share over 50%, so it has no mutant (rounding keeps today's items above 0).
- Tests: friendship-harness F7; friendship-mutate 48/48 (16 new); smoke-evolve part 2 block (bag list, Items Bag
  rows, drag, refusal, Q5 Onix and Sinistea). check.js passes.
Opening: 139 - 8c Friendship Slice Opening.md (this folder). Part 1: 139 - 8c Build Plan Part 1.md. Rules: decisions
2026-11-29-139-8c-friendship-fatigue-model (items, shares, prices) and 2026-11-29-139-8c-opening-rulings (D4, D7, R7).
Test: F7 (each cuts its share of current fatigue, 20, 30, 50%, spends one, never reaches 0 from above 0).

## What the player sees

```mermaid
flowchart LR
  S["Shop, Team Items tab<br/>Fatigue Items heading<br/>3 cards, counted"] -->|buy| B["save.fatigueItems<br/>(id: count)"]
  T["Team menu<br/>Bag button"] --> M["bag menu<br/>EXP Bag / Items Bag"]
  M --> E["EXP Bag popup<br/>(unchanged)"]
  M --> I["Items Bag popup<br/>one row per item"]
  I -->|drag, Ctrl-click or Enter,<br/>then drop on a copy| U["G.FatigueItems.use<br/>fatigue x (1 - share), one spent"]
  B --> I
  U --> C["G.DB.commit, toast:<br/>fatigue before and after"]
```

## What changes, file by file

| File | Change |
|---|---|
| js/systems/fatigue-items.js (new, G.FatigueItems) | Frozen list of the three items: id (pokeapi name without hyphens: moomoomilk, lavacookie, oldgateau), name, icon (ps:medicine.moomoo-milk, .lava-cookie, .old-gateau, all in the sprite index), share (0.2, 0.3, 0.5), price (1,000, 2,000, 4,000, TUNE until #166). The bag on save.fatigueItems in G.EvoItems' shape (count, buy, spend, owned, clean). use(save, uid, id): refuses unknown id, none held, no such copy, and fatigue already 0; otherwise sets fatigue to current x (1 - share), spends one, and returns fatigue before and after. The caller saves. |
| js/core/db.js | New save field fatigueItems: {} on a new save; the load path calls G.FatigueItems.clean beside G.EvoItems.clean (absent becomes {}). |
| js/ui/menu-team-exp-bag.js renamed js/ui/menu-team-bag.js (G.MenuTeamBag) | The popup's state and input code (in hand, drag, Ctrl-click, keys, the ghost) is shared by two pockets: EXP (the candy rows and Level Up, as today) and Items (an inventory: the fatigue items, then the owned evolution items, Q1). A pocket supplies its rows, icon, name, count, what a drop does, its refusals and its rim (Items: color.rim.pocketItems, Q3). Taking and dropping as candy (1, Shift 10, Q2). The Items popup scrolls when the rows pass its height. New refusals: "That Pokemon is not tired", "You have none of that item". Step 1 is the rename and the pocket split with the EXP pocket only, behavior unchanged (candy-harness and smoke-evolve green), step 2 adds the Items pocket. |
| js/ui/menu-team.js | The EXP Bag button becomes "Bag". Pressing it opens a two-row list (EXP Bag, Items Bag) above the button, drawn with the Filter and Sort lists' DropdownRows; a row opens that pocket's popup. Cursor stops and PRESSES gain the two rows and the Items rows; drops on a slot, a grid portrait or the detail panel go to the open pocket. About +40 lines (960 now, crosses 1000: see Size). |
| js/ui/gacha-ui.js | Team Items tab: a "Fatigue Items" heading and three cards after the Evolution Items, each with its own price on Buy. The owned panel lists owned fatigue items with counts after the evolution items. buyEvoItem becomes one buy for both counted kinds (the ask, the toast "Bought one Moomoo Milk. You have 2."), taking the store. |
| js/ui/menu-team-evolve.js | The Evolve controller gains pressWithItem(uid, item): the press path (Q5) over only the evolutions that spend that item, with the two refusal toasts. No rule changes in js/systems/evolution.js: branches() already lists what each evolution spends, and evolve() already takes the item. About +25 lines (283 now). |
| js/ui/lib/tokens/tokens.js | New ramp color.rim.pocketItems.{light, base, dark} (#d89db7, #c86890, #82445e: the values gacha-ui.js hard-codes today), job "the Items pocket colours: the Shop's Team Items Pocket and the Items Bag". gacha-ui.js reads it instead of TEAM_ITEM_POCKET_RIM. |
| dev.html, js/main.js NEED, build list | Register fatigue-items.js after friendship.js; the bag file under its new name. |
| BALANCE.md | Prices row stays [Proposed] TUNE; the "never 0" floor noted. |
| js/data/changelog.js | One line: fatigue items in the Shop, used from the Team menu's Items Bag. |

## How the numbers are read
- Fatigue is stored in hundredths of a percent (part 1). The new value is current x (1 - share), rounded, and never
  below 1 (0.01%) when it started above 0 (F7 "never reaches 0 from above 0"). At 0 the item is refused and kept.
- Used outside runs only: the Team menu opens only from the Main Menu and the run-end keep-or-sell panel, both after
  the run's settle.
- No ask before using an item (candy has none either); the toast reads "Pikachu's fatigue: 62% to 50%." The bars
  come in part 3.

## Plan check
- Reuses: G.EvoItems' bag shape and the Shop's ItemCard, owned slots and ask; the EXP Bag's whole input code; the
  Filter and Sort DropdownRows; G.Copies.read and setFatigue (part 1); G.DB.commit; pokesprite medicine icons.
- New: G.FatigueItems (no owner for these items today; G.Friendship holds run-end rules only). The bag code is a
  second copy of G.EvoItems' 35 lines: kept apart until a third counted item kind (#165 Mints and Capsules) makes the
  extract real. The pocket split in the bag popup (two real users today, about 150 shared lines).
- Not built: the bars and the down arrow (part 3); the Luxury Ball (#177); using items in a run (ruled out).
- Where it lives: rules in js/systems, drawing in js/ui; the Shop and the Team menu only call G.FatigueItems.
- Size: menu-team.js crosses 1000 (about 1000); if the bag menu's list pushes it further, its rows move into
  menu-team-bag.js. gacha-ui.js about 740. menu-team-bag.js about 330. fatigue-items.js about 80.
- Touched-code cleanups: the bag popup's header names both pockets; the keyItems token's job text says "the EXP Bag"
  and becomes "the bag popups" if Q3 shares it.

## Tests first (written before the build)
- friendship-harness.js gains F7 in place: each item cuts exactly its share (hand-derived from a set fatigue), spends
  one, a copy at 0.01% stays at 0.01% and above 0, refused at 0 and with none held (nothing changes), unknown id
  refused; using 10 stops at the first item that would not lower fatigue and spends only those used; the counts survive a save round trip; a save with no fatigueItems loads as an empty bag.
- friendship-mutate.js gains mutants on each share, each price, the floor and the refusals; all killed.
- evo-items-harness.js unchanged and green (the Shop's shared buy keeps its behavior).
- smoke-evolve.js gains a bag step in place (it already drives the Team menu): Bag opens the two-row list, Items Bag
  shows the three fatigue rows and an owned evolution item with the bought counts, dragging Moomoo Milk onto a tired copy lowers its fatigue by 20% and its
  count by one, and a drop on a copy at 0% is refused with the toast. Q5: a ready Onix (Metal Coat and Box Link
  owned) given the Metal Coat opens the Evolve ask naming both items, Cancel spends nothing; an Onix given a Love
  Sweet is refused naming the item; Sinistea given the Chipped Pot evolves and spends the Chipped Pot, not the
  Cracked Pot.

## Answered (Jess, 2026-11-30)
- Q1. The Items Bag is an inventory as in other games: whatever you buy in the Shop that is used on a Pokemon lands
  in it. So it lists the fatigue items and the evolution items (G.EvoItems.owned), each with its count and tooltip.
  A subslice is fine if this gets confusing: see Q5.
- Q2. Like candy: a press takes 1, Shift takes 10, Ctrl-click gathers. A drop uses them one at a time and stops when
  the next one would not lower fatigue (0, or the 0.01% floor); the rest go back in the bag ("3 went back in the bag.").
  "Not tired" refuses only when not even the first one lowers it.
- Q3. Rim: the Team Items Pocket's ramp. It is hard-coded in gacha-ui.js today (TEAM_ITEM_POCKET_RIM, the
  UI-PALETTES "Items pocket" ramp), so it becomes token color.rim.pocketItems.{light, base, dark} with the same values,
  and both the Shop pocket and the Items Bag read the token (touched-code cleanup in gacha-ui.js and tokens.js).
- Q4. Own heading ("Fatigue Items") in the Team Items tab, after the Evolution Items.

- Q5 (b). Dropping an evolution item on a Pokemon starts that Pokemon's Evolve when the item is one its evolution
  needs and the rest is met (the same ask and sequence as the button); otherwise it is refused with the reason the
  Evolve tooltip gives. How it works:
  - An evolution item is always taken one at a time (Shift and Ctrl still take 1), since one evolution spends one.
  - The Pokemon's evolutions that spend the dropped item are the candidates (the Pokemon Box Link counts on Onix as
    much as the Metal Coat). One ready candidate: the Evolve ask at once. Two or more ready candidates for one item
    (none in today's table, but the Box Link is shared by many routes): the branch popup, limited to those.
  - No candidate is ready: the toast gives the first candidate's missing line ("Needs a Metal Coat" style, as the
    Evolve tooltip). No evolution of that Pokemon uses the item: "Onix does not evolve with a Love Sweet."
  - The item goes back in the bag on Cancel; it is spent only by the evolution itself (G.Evolution.evolve, as now).
