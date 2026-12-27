# #222 Build plan: the bond screen

Rulings: `docs/decisions/2026-12-09-222-bond-pick-slice-opening.md`. Goal, done-condition and test: issue #222.

## How the screen works

```mermaid
flowchart TD
  GymWin[Gym win] --> Step1
  BKey[B key in the run] --> Step1
  Well[Pause menu well] --> Step1
  Step1[Step 1: pick a Pokemon] -->|pick| Step2[Step 2: pick the moves]
  Step2 -->|another team row| Step2
  Step2 -->|last move| Ask[Bond move? popup]
  Ask -->|Cancel| Step2
  Ask -->|Bond| Done[One bond spent]
  Step2 -->|Back or Esc| Step1
  Step1 -->|Later or Esc| Leave[The bond stays]
  Done --> Return[Return to the run or the pause menu]
  Leave --> Return
```

## Decisions (Jess, 2026-12-09)

| ID | Ruling |
|---|---|
| D1 | The screen always starts on step 1, also if only one Pokemon can bond. |
| D2 | In a new bond, a second press on the first picked move clears the pick. |

## Parts

| Part | Where | What changes |
|---|---|---|
| 1. Tests | `tools/smokes/bond/` | The five smokes of the issue come first, and they fail. |
| 2. The screen | New file `js/ui/bond-ui.js` | It draws the two steps and reads the mouse and the keys. `dev.html` and the `NEED` list in `js/main.js` get the new file. |
| 3. Shared pieces | `js/ui/run-shop-kit.js` | The popup's move slot and its wide card become pieces that both screens use. A team row gets a second, darker brightness. |
| 4. Run flow | `js/game.js` | The check on each frame stops. A gym win opens the screen one time, when no other screen is open. The well opens it over the pause menu. |
| 5. `B` key | `js/core/input.js`, `js/ui/settings-ui.js` | A new action `bond` on `B`, in both key layouts and in Settings. A key that the player saved keeps its job. |
| 6. Pause well | `js/ui/pause-pokemon.js`, `js/ui/pause-menu.js` | The 40 px well hangs below the sixth face, so the faces do not move. Left goes to the well, Right goes to the buttons, and Enter opens it. Two or more bonds show a count. |
| 7. Toasts | `js/ui/bond-ui.js`, `js/game.js` | The nine refusals. After a shop purchase, a Pokemon that becomes able to bond gets its toast, if the team holds a bond. |
| 8. Icon | `js/ui/icons.js`, `js/ui/hud-player-panel.js`, `js/ui/hud.js` | All places use the PNG. This part waits for the file from Jess. |
| 9. Removal | `js/ui/run-ui.js`, `dev.html`, `css/style.css`, `js/data/lang-en.js` | The old screen, its CSS and its Spanish strings go. |

## Rules the build follows

- A refused row or slot is dark, but the cursor can go to it. If not, the player cannot see the toast. The board let the cursor skip it.
- `B` works only in the run. In the pause menu, the player uses the well.
- If a gym win finds no Pokemon that can bond, the message of today stays: "Bond saved: learn another move to use it".
- The rules for who can bond do not change (`bondOptions` in `js/entities/player.js`).

## Plan check

| Item | Result |
|---|---|
| Reuses | The run shop kit, `G.Lib.Well`, the menu cursor and its refusals, `G.UI.ask`, `G.UI.toast` |
| New | `js/ui/bond-ui.js`, because `run-ui.js` holds the old screens that go away |
| Not built | Co-op. The co-op hold in `js/game.js` still calls `offerBond`. A `deferred` issue records that the frame check is gone. |
| Size | About 300 new lines in `bond-ui.js`. `run-ui.js` loses about 110. |
| Cleanups | The Spanish strings above. The flag `shopJustClosed` gets a name that covers both screens. |

## Risks

| Risk | Guard |
|---|---|
| The Esc that closes the bond screen also closes the pause menu on that frame | The shop has a guard for this case. The bond screen uses it, and the pause well smoke tests it. |
| The pause menu shows old moves after a bond | The menu reads the team again when the screen closes. |
| A gym win at the same time as a level-up loses the screen | The win stays pending until the screen opens. A new run clears it. |

## Built (2026-12-09)

| Item | Change from the plan |
|---|---|
| `js/ui/ui.js` | `G.UI.ask` has a new option, `opensOnCancel`, because a positive dialog opened on its first answer. |
| "can Bond" toast | It is in `js/ui/shop-ui.js`. A run teaches moves only in the shops. |
| Keys | From the feel test: the bond screen has its own arrow steps, the dialog reads A and D, and the pause roster takes the arrows. The other menus are #260. |
| Co-op | The deferred issue is #261. |
