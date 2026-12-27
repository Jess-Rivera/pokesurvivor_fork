# #228 Run Shops: build plan

Issue: #228. Branch: `feature/228-run-shops`. Rules: the #228 body, decisions `2026-12-05-228-shop-refusals-and-key-overlays` and `2026-12-06-228-shop-steps-and-learn-status`. Looks: `tools/library/run-shops-draft.js` (`run.hud.moveMart`, `run.hud.trMart`, `run.hud.forgetMove`), approved by Jess on 2026-12-06. Check: `228 - Run Shops Build Plan Check.md` (version 1 of this plan). This version answers each finding of the check.

This plan holds no code. Each part gives the files, the places, the changes and the risks.

## Rulings (Jess 2026-12-06)

Decision `2026-12-06-228-shop-step-rules-from-the-build-plan` holds these rulings.

| ID | Ruling |
|---|---|
| O1 | In step 2, Esc returns to step 1. In step 1, Esc closes the shop. |
| O2 | In TR Shop step 2, a pick on a dimmed TR changes the picked TR. |
| O3 | In TR Shop step 2, a reroll returns the shop to step 1. |
| O4 | In the Move Trainer, a fainted Pokemon row dims. A pick on it shows the red toast "{Pokemon} has fainted and is unable to learn.". |
| O5 | Each Move Trainer card shows its own price from `G.Shops.check`. |
| O6 | A Move Trainer card that has a refusal dims. |
| O7 | An empty card place shows an empty dimmed card. Thus a Pokemon that has no offers shows 4 empty dimmed cards. |
| O8 | For a third buff, the popup line is "{Pokemon} knows two buffs. Pick one to replace with {Move}". |
| O9 | After a buy, the shop plays the `confirm` sound and shows a toast. |
| O10 | When the TR Shop opens, the rows show no status icon. |

## Assumptions

These rules follow from the decisions. Jess can change each one.

| ID | Assumption |
|---|---|
| A1 | After a buy, the shop stays in step 2. The Move Trainer keeps the chosen Pokemon. The TR Shop keeps the picked TR. |
| A2 | In TR Shop step 1, the icons give the status for the last TR that the cursor or the mouse was on. Before the cursor or the mouse is on a TR, no icon shows (O10). |
| A3 | When the keys pick a TR, the cursor moves to the first Pokemon row that can learn it. If no row can learn it, the cursor moves to the first row. When the keys choose a Pokemon in the Move Trainer, the cursor stays on the row. |
| A4 | In TR Shop step 2, the cards show the price for the last Pokemon row that the cursor or the mouse was on. |
| A5 | "Reroll the offers of each Pokemon" skips a fainted Pokemon, because `G.Shops` gives a fainted Pokemon no offers. |
| A6 | An empty card takes no cursor, and a click on it does nothing. |
| A7 | The buy toast uses the old words: "{Pokemon} learned {Move}!", or "{Pokemon} forgot {Old} and learned {Move}!". The toast is a normal toast in the stack, not red and not anchored. |

## Flow

```mermaid
flowchart TD
  open[Shop opens] --> s1{Step 1}
  s1 -->|Move Trainer: pick a Pokemon| mt2[Step 2: its offers and its price]
  s1 -->|TR Shop: pick a TR| tr2[Step 2: rows that can learn it light up]
  s1 -->|pick a step-2 target| t1[Red toast: Pick a Pokemon first / Pick a TR first]
  mt2 -->|pick a card| buy{Free slot?}
  tr2 -->|pick a row that can learn it| buy
  tr2 -->|pick a row that cannot learn it| t2[Red toast: its status words]
  buy -->|yes| done[Buy at once, no ask]
  buy -->|no| pop[run.hud.forgetMove popup]
  pop -->|pick an allowed slot| ask[Ask: Replace X with Y?]
  ask -->|Replace| done
  ask -->|Go Back, the default| pop
  pop -->|Cancel or Esc| mt2
```

## Part 0: the end-goal test (before the build)

Jess approved the item 6 table of the #228 body. The agent writes these smokes first. Each smoke MUST fail on the current code (R2). The last column gives the assertion that fails today. These are tools files, so they need no approval.

| Smoke | Change | Test | Fails today because |
|---|---|---|---|
| `move-shop/pick-asks-cancel-buys-nothing` | Rewrite | A pick into a free slot buys at once. | The pick opens an ask, and the slots do not change. |
| `move-shop/tr-shop-opens-and-closes` | Rewrite | A TR buy into a free slot buys at once. | The same ask opens. |
| `move-shop/dialog-blocks-shop` | Rewrite | The "Replace X with Y?" dialog blocks other picks. | The smoke reads the ask text "Replace X with Y?". Today the text is "{Pokemon} forgets X and learns Y?". |
| `move-shop/forget-confirm-cancel` | Rewrite | Go Back returns to the popup. | The smoke reads the button labels Replace and Go Back and the opening button Go Back. Today the labels are Buy and Cancel. |
| `move-shop/reroll-key-follows-binding` | New | After a rebind, the new key rerolls in both shops, and R does not. | No `reroll` action exists. |
| `level-up/reroll-key-follows-binding` | New | After a rebind, the new key rerolls the level-up cards, and R does not. | No `reroll` action exists. |
| `move-shop/move-trainer-look` | New, look | The Move Trainer matches its stored image. | No approved image exists (`tools/smokes/lib/looks.js`). |
| `move-shop/tr-shop-look` | New, look | The TR Shop matches its stored image. | The same. |
| `move-shop/forget-move-look` | New, look | The popup matches its stored image. | The same. |

The look smokes run on the home machine only. Jess approves each image after the build.

These smokes and helpers also read the old flow. The agent updates each one in place during the build. The agent adds no new smoke for them.

| File | What changes |
|---|---|
| `tools/smokes/lib/move-shop.js` | `openMoveShop` chooses the Pokemon first in the Move Trainer. `buyOffer` does not wait for an ask. `readOffers` reads the new cards and the Reroll refusal. A new `leaveShop` helper replaces each click on `#mshop-leave`. |
| `move-shop/buy-fills-free-slot`, `forget-replaces-move`, `forget-step-cancel`, `reroll-new-offers` | They follow the new flow. |
| `move-shop/bond-waits-for-leave` | It uses `leaveShop`. |
| `move-shop/leave-resumes-run` | It uses `leaveShop`. It gets two cases in place. Esc closes the shop and opens no pause menu. Space on Leave closes the shop and starts no dodge. |
| `moves/trainer-offer-cards` | It reads the new cards in place of `#mshop-offers .card`. |

## Part 1: the Reroll key

| File | Change |
|---|---|
| `js/core/input.js` | `COMMON` gets `reroll: ['keyr']`. `ACTIONS` gets `reroll` at its end (R8). The header comment says that `reroll` is the one menu key that the player can bind (R9). |
| `js/core/input.js:loadBinds` | No change. Its current rule already gives a new action its default key only if no saved binding uses that key (R12). |
| `js/ui/settings-ui.js` | `ACTION_LABEL` gets `reroll: 'Reroll'`. |
| `js/ui/run-ui.js:levelKeys` | `G.Input.tap('keyr')` changes to `G.Input.action('reroll')`. |
| `js/ui/run-ui.js:renderCards` and `dev.html` `#lvl-reroll` | The fixed `<kbd>R</kbd>` changes to a span. `renderCards` fills the span from `G.Input.keyLabel('reroll')`. If `reroll` has no key, the span is empty and the "·" goes too (R11, R12). |
| `docs/proposals/status-sliceE1-harness.js` | One check in place for R12. The harness loads `input.js` again with a stubbed old save. If R is free, `reroll` gets R. If a saved action uses R, `reroll` gets no key. |

- Reuses: the `G.Input` action layer, `loadBinds`, `keyLabel`.
- New: one action.
- Touched-code cleanups: the Spanish comment "nada" in `input.js:saveBinds` becomes English. In `run-ui.js`, the Spanish comment near `renderCards` becomes English, and the `levelKeys` comment no longer says "R reroll".

## Part 2: the red refusal tone in the shared cursor

Decision `2026-12-06-228-shop-steps-and-learn-status` makes each shop refusal red. The current `CursorButton` and `MenuCursor.onKey` call `refuse` with no tone.

| File | Change |
|---|---|
| `js/ui/menu-window-kit.js:CursorButton` | A new prop `refusalTone`. The prop goes to `refuse` on a click, and onto the box as `data-refusal-tone`. |
| `js/ui/lib/behavior/menu-cursor.js:onKey` | Enter and Space read `data-refusal-tone` from the refused element and give it to `refuse`. |

- Reuses: `refuse(refusal, anchor, time, tone)`, which already takes a tone.
- New: one prop and one data attribute.
- Not built: no other screen changes its tone.

R5 says that each shop refusal uses the `refusal` option of `CursorButton`. Only Reroll and Leave are buttons. The team rows, the cards and the popup slots are not buttons. Thus each of them carries the same contract as `CursorButton`: `data-refusal` and `data-refusal-tone` on its element, and a click that calls `refuse` by that element. The plan reads R5 as "the same refusal contract", not "the same component".

## Part 3: `shops.js:reroll` (the one rule change)

| File | Change |
|---|---|
| `js/systems/shops.js:reroll` | The function gets a third argument, `team`. In a Move Trainer, if `f` is null, the function rerolls the offers of each Pokemon in `team` that is not fainted, for one reroll (A5). If no such Pokemon exists, it returns false and spends nothing. The TR Shop path does not change. `shop-ui.js` gives `G.Game.roster` as `team`, so the function stays pure and the harness can hand-derive the result. |
| `docs/proposals/shop-screens-harness.js` | The reroll block gets hand-derived checks in place. A reroll with no Pokemon changes the offers of each living Pokemon and spends 1. It skips a fainted Pokemon. |
| `docs/proposals/shop-screens-mutate.js` | One mutation: the reroll changes only the first Pokemon. The harness MUST fail on it. |

- Reuses: the current one-Pokemon reroll body, called for each Pokemon.
- Not built: no change to the prices or to `check` and `buy` (Out of scope).
- Touched-code cleanup: the doc comment of `reroll` gives the new team case.

## Part 4: the library pieces (`js/ui/run-shop-kit.js`, new)

R3 makes the shop team row and the popup library pieces under their board names. The pieces take props only and never read game state.

| Piece | Board source | Built from |
|---|---|---|
| `RunShopTeamRow` | `runShopTeamRow` | `G.Lib.Panel.PixelPanel` (the first type, `rimRight` for two types), `G.Lib.Portrait.RoundPortrait` (state `selected`), `G.Lib.Chip.TypeChip`, `G.Lib.Cursor.CursorRing`, the key overlay, the status icon from `assets/icons/learn-status/` |
| `RunShopCards` | `runShopCards` | `G.Lib.Panel.VerticalCard` on `panel.shopCard`, a `G.Lib.Well` that holds the type glyph (Move Trainer) or the TR disc (TR Shop), the Silver price in the button place, the key overlay |
| `ForgetMovePopup` (`run.hud.forgetMove`) | `forgetMovePopup` | `G.Lib.Panel.CleanPanel`, 4 `G.Lib.Panel.SlantedPanel` slots, `G.Lib.Well`, `CursorRing`, a wide `panel.shopCard`, a Cancel `CursorButton` |
| `RunShopWindow` | `runShopWindow` | `CleanPanel`, the title, the line under it, the Silver counter, a divider, Reroll and Leave as `CursorButton` (glitch look) |

- Key overlays: the text uses the classes `hud-face hud-face-silver` at Silver 20, as the key on a HUD move slot does (`hud-player-panel.js:Slot`). The key is `G.Input.keyLabel` of the action. If the label is empty, the overlay does not show.
- Popup slots: the kit draws its own slot. It does not reuse `hud-player-panel.js:Slot`, because that slot reads the cooldown wipe and the cast flash of the active Pokemon. Also, the popup slot is 6 art rows taller. The kit also gets a small slot reader for one Pokemon, because `readSlots` reads only the active Pokemon and keeps a cache. This is the second copy of the slot look. The coding rule extracts a shared piece at the third copy. Issue draft (not filed until Jess agrees): "Move slot look and slot reader: one piece for the HUD slot and the forget popup slot".
- Numbers: each size and place comes from `RUN_SHOP` on the board and goes into one frozen table at the top of the file.
- New file: one `dev.html` script line before `shop-ui.js`, one rebuild. `main.js` NEED gets `RunShopKit`.
- Style: a new `css/bw-run-shops.css`, one `dev.html` link. `css/style.css` loses its `mshop` rules (lines 3252 to 3310, item 2).
- Size: about 300 lines.

## Part 5: the screen (`js/ui/shop-ui.js`, rewritten)

`G.ShopUI` keeps these public names, because `game.js` and the smokes call them: `open`, `leave`, `keys`, `pickMember`, `pickOffer`, `pickSlot`, `reroll`, `isOpen`, `asking`, `forgetting`. The name `back` goes, because no caller outside the file uses it. `G.ShopUI` gets `ready`. It returns `{ ready: false }` without its library pieces, as `G.CatchUI` does.

The screen draws on the 1920 x 1080 stage as `catch-ui.js` does (a Preact host in `#scr-shop`, `fitToStage`).

| Topic | Behavior |
|---|---|
| State | `shop`, `step` (1 or 2), `chosen` (a Pokemon index or null), `pickedTr` (a TR index or null), `statusTr` (A2), `priceRow` (A4), `forget` (the popup or null), `asking`. |
| Move Trainer step 1 | No Pokemon is chosen. The 4 cards are empty and dimmed. A pick on a card shows "Pick a Pokemon first". |
| Move Trainer step 2 | The chosen row has the selected look. The cards show its offers, each one at its own price (O5). A card that has a refusal dims, and a pick on it shows its words (O6). An empty card place shows an empty dimmed card (O7, A6). A fainted row dims, and a pick on it shows its words (O4). |
| TR Shop step 1 | No TR is picked. Each row is dimmed. It shows its status icon for `statusTr`, or no icon if `statusTr` is null (O10). The cards show no price. A pick on a row shows "Pick a TR first". |
| TR Shop step 2 | The other TRs dim. A pick on a dimmed TR changes the picked TR (O2). Each row that can learn the TR is lit. The cards show the price for `priceRow`. A pick on a lit row buys. A pick on a dimmed row shows its status words. |
| Buy | A free slot buys at once, no ask. Full slots or a third buff open `ForgetMovePopup`. After a buy, the `confirm` sound plays and a toast shows (O9, A7). |
| Popup | The slots in `check().allowed` are lit and take the cursor. The other slots are dimmed, and a bond is darker. The line under the popup title is "{Pokemon} knows four moves. Pick one to replace with {Move}." for full slots, and "{Pokemon} knows two buffs. Pick one to replace with {Move}" for a third buff (O8). A pick on an allowed slot opens `G.UI.ask` "Replace X with Y?" with `ok: 'Replace'`, `cancel: 'Go Back'` and `intent: 'negative'`, which opens on Go Back. Go Back returns to the popup. Cancel or Esc closes the popup. |
| Reroll | It works in each step. In TR Shop step 2, a reroll returns the shop to step 1 (O3). At 0 rerolls, Reroll keeps the cursor and shows "No rerolls left". |
| Esc | In step 2, Esc returns to step 1. In step 1, Esc closes the shop. When the popup is open, Esc closes the popup (O1). |
| Refusals | Each refusal is a red anchored toast. The element carries `data-refusal` and `data-refusal-tone` (Part 2). The shop shows no tooltip. |
| Key overlays | The rows show `swap_1` to `swap_6`, the cards and popup slots show `attack_1` to `attack_4`, Reroll shows `reroll`. Leave shows none. The line under each title names no key. |
| Cursor | One `createMenuCursor` over the rows, the cards, Reroll and Leave. When the popup is open, the cursor covers only the allowed slots and Cancel. `cursor.onKey` reads the arrows, WASD, Enter, Space and Esc on keydown while the shop is open. `shop-ui.js:keys` reads the action keys (`swap_1` to `swap_6`, `attack_1` to `attack_4`, `reroll`) each frame, and no longer reads Esc. |

The status words come from one frozen table in `shop-ui.js`. The table maps each `G.Shops.check` reason that the shop can show to its decision words. The reason `Not sold here` cannot occur on this screen, so the table has no row for it.

| `check` reason | Icon | Words |
|---|---|---|
| ok | `able` | none |
| `Knows it` | `already-knows` | "{Pokemon} already knows {TR}" |
| `Can't learn` | `unable` | "{Pokemon} is unable to learn {TR}" |
| `Every slot is bonded` | `unable` | "{Pokemon} already has all slots Bonded." |
| `Fainted` | `unable` | "{Pokemon} has fainted and is unable to learn." |
| `2 buffs already` | `unable` | "{Pokemon} already knows two buffs in Bonded slots." |
| `Can't afford` | `unable` | "Not enough Silver." |

- `dev.html` `#scr-shop` loses its old markup and keeps only the empty section.
- Size: about 450 lines, up from 386. The file stays under 1000 lines.
- Touched-code cleanups: the header comment gives the new flow. The one-letter names (`f`, `c`, `r`, `i`) go, because the file is rewritten.

## Part 6: the keys that close the shop (`js/game.js`)

The check found this problem. `G.Input` records each keydown before `cursor.onKey` runs. Thus an Esc or a Space that closes the shop at keydown is still in the pressed keys of the next frame. In that frame, the state is `playing` again. Then `handleKeys` reads Esc as `pause` and opens the pause menu, and `update` reads Space as `dodge`.

| File | Change |
|---|---|
| `js/game.js:openShop` | The close callback does not set the state to `playing` at once. It sets a one-frame flag. `openShop` also returns false if `G.ShopUI.ready` is false, as `openCatch` does for the catch screen. |
| `js/game.js:handleKeys` | While the flag is set, the function returns before it reads a key. The pattern is the same as `settingsWasOpen`. |
| `js/game.js:frame` | After `G.Input.endFrame`, if the flag is set, the frame clears it and sets the state to `playing`. Thus the frame that holds the closing key does not run `update`, and the next frame has no pressed keys. |

- Reuses: the `settingsWasOpen` pattern.
- Test: the two new cases in `leave-resumes-run` (Part 0).
- Risk: the run resumes one frame later after a close by the mouse. One frame is 17 ms at 60 fps.

## Part 7: the docs (item 7)

| File | Change |
|---|---|
| The 4 decision files of R6 | The `canonical:` line names its board page in `run-shops-draft.js`. |
| `docs/HUD-STYLE.md` lines 397 and 821 | "TM Mart" changes to `TR Shop` (R7). |
| `2026-11-21-155-run-hud-forget-move-look` | R10 is already done: line 15 points at `2026-12-05-228-shop-refusals-and-key-overlays`. Only its `canonical:` line changes (R6). |
| `ONBOARDING.md` | The module list gets `run-shop-kit.js` and `bw-run-shops.css`. |

## Order and checks

| Step | Work | Check |
|---|---|---|
| 1 | Part 0 smokes | Each one fails on the current code. |
| 2 | Parts 1 to 3 | `node tools/check.js`, the shop screens harness and its mutations, the E1 harness |
| 3 | Parts 4 to 6 | The Part 0 smokes and the updated smokes pass. Jess approves the 3 look images. |
| 4 | Part 7, `npm run format`, `node tools/check.js` | "check: all passed" |
| 5 | Jess feel-tests on dev.html after a hard reload (item 8). | |

## Risks

| Risk | Effect | Answer |
|---|---|---|
| A closing key reaches the run | Esc opens the pause menu, or Space starts a dodge. | Part 6, and the two cases in `leave-resumes-run`. |
| A player binds `reroll` to WASD | The key moves the cursor and also rerolls. | A rebind removes the key from the other actions, but `MenuCursor` reads WASD through the `move_*` bindings. If WASD is bound to `reroll`, it is no longer a `move_*` key, and the cursor does not move on it. The arrows are fixed in `MenuCursor` and stay cursor keys. Thus `reroll` on an arrow both moves the cursor and rerolls. No guard: this is a player choice. |
| The board uses board-only helpers (`teamBoxSvg`, `shopText`) | The game pieces can differ by a few pixels. | The look smokes and Jess's image approval catch the difference. |
| Smokes read `mshop` ids | They fail after the build. | Part 0 lists each one, and the build updates it in place. |
| Nothing tests the dim look of step 1, the toast words, or a missing key overlay | A regression in these looks shows only in the look smokes or in the feel test. | The look smokes cover the default looks. Jess's feel test covers the rest. |
