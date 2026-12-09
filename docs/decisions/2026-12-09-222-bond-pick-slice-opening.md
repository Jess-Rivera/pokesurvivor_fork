---
title: "#222 slice opening: the board design in the Move Trainer's two steps, nothing final until Bond, a bond can wait, new refusal reasons (Jess)"
date: 2026-12-09
issues: [222]
area: ui
canonical: "this file until the #222 build plan; then the bond pick screen's header in js/ui."
---
# 2026-12-09: #222 slice opening (Jess)

- [Approved] The bond pick uses the board design (`tools/library/bond-draft.js`) in the two steps of the Move Trainer. Step 1 picks a Pokemon. Step 2 picks the move slots.
- [Approved] A pick on another team row in step 2 MUST change the Pokemon. No pick is final until Bond on the "Bond move?" popup.
- [Approved] Back and Esc go back one step at a time. In a pair bond, the first press clears the first move pick. The second press returns to the team step.
- [Approved] In step 1 the four slots are empty and dimmed (option A on the board tab "Step 1: A or B"). Before the first move pick, the card area is empty.
- [Approved] This rule replaces "no way to leave without bonding" of decision 2026-11-21-155-run-hud-bond-selection-look. The player MAY leave and keep the bond. The way back is a pause menu button, a HUD key, or both. [Open]: which one.
- [Open] The refusal reasons, their count and their text get a rework in #222.

Canonical: this file until the #222 build plan.
