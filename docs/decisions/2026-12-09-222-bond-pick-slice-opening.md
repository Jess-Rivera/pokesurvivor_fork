---
title: "#222 slice opening: the board design in the Move Trainer's two steps, nothing final until Bond, a bond can wait, new refusal reasons (Jess)"
date: 2026-12-09
issues: [222]
area: ui
canonical: "this file; the header of js/ui/bond-ui.js gives the summary."
---
# 2026-12-09: #222 slice opening (Jess)

- [Approved] The bond pick uses the board design (`tools/library/bond-draft.js`) in the two steps of the Move Trainer. Step 1 picks a Pokemon. Step 2 picks the move slots.
- [Approved] A pick on another team row in step 2 MUST change the Pokemon. No pick is final until Bond on the "Bond move?" popup.
- [Approved] Back and Esc go back one step at a time. In a pair bond, the first press clears the first move pick. The second press returns to the team step.
- [Approved] In step 1 the four slots are empty and dimmed (option A on the board tab "Step 1: A or B"). Before the first move pick, the card area is empty.
- [Approved] This rule replaces "no way to leave without bonding" of decision 2026-11-21-155-run-hud-bond-selection-look. The player MAY leave and keep the bond.
- [Approved] The screen always starts on step 1, also if only one Pokemon can bond. In a new bond, a second press on the first picked move clears the pick.
- [Approved] The screen opens by itself only after a gym win. There are two ways back to a held bond: the `B` key (the player can change it in Settings) and a well in the pause menu.
- [Approved] The well: 40 px, a bond pink ring and the 24 px bond icon, below the last roster face of the pause menu. It is hidden when the team holds no bond. A click, or select and Enter, opens the bond screen. The bond screen then returns to the pause menu.
- [Approved] If a Pokemon learns a move and can then bond, a toast shows: `{Pokemon} can Bond its moves!`
- [Approved] Jess draws the icon that replaces the code icon. The file is `assets/icons/bond/bond.png`.
- [Approved] Each refusal reason has its own toast:

| The player picks or presses | Reason | Toast |
|---|---|---|
| A Pokemon | No bond, and fewer than two loose moves | `Needs two unbonded moves. Learn another first.` |
| A Pokemon | A bond of 2 or 3 moves, and no loose move | `No move left to add. Learn another first.` |
| A Pokemon | A full bond, and fewer than two loose moves | `This bond is full. Learn two unbonded moves to start another.` |
| A Pokemon | Fainted | `Fainted Pokémon can't bond. Pick another.` |
| A move slot | A skill | `Skills can't bond. Pick a move.` |
| A move slot | In a bond already | `Already bonded. Pick an unbonded move.` |
| The key or the well | No Pokemon can bond | `No one can bond yet. Learn another move first.` |
| The key or the well | In a gym fight | `You can't bond during a gym fight.` |
| The key only | The team holds no bond | `No bond to use. Beat a Gym Leader to earn one.` |

Canonical: this file. The header of `js/ui/bond-ui.js` gives the summary.
