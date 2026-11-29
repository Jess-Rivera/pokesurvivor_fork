---
title: "#139 8b Evolve rulings: item lines in, greyed button with tooltip, ready mark and toast, evolve sequence, branch popup, Wurmple by uid, Nincada waits, regional-form lines left out (Jess)"
date: 2026-11-29
issues: [139, 142]
area: ui
canonical: "docs/AI Outputs/Issue-128/Acquisition v2 - Spec.txt section 6"
---
# 2026-11-29: #139 8b Evolve rulings (Jess)

- [Approved] D1: 8b covers plain level, gender, Atk vs Def, nature, random, and every #140 item line (Box Link trades, trade plus held item, hold item, newer use-items).
- [Approved] D2: a copy that cannot evolve yet shows a greyed Evolve button; its tooltip names the next evolution and what is missing.
- [Approved] D3: a ready copy gets a mark on its slot and portrait, and a toast when an action makes it ready. The mark is an up arrow (↑) at the top right of the portrait.
- [Approved] D4: a confirm, then a short evolve sequence (the two sprites flash as silhouettes, then the new species). The save is written before the sequence.
- [Approved] D5: one Evolve button; with two or more open branches it opens a popup with one portrait per branch.
- [Approved] D6: Wurmple's branch is fixed per copy from its uid.
- [Approved] D7: Nincada cannot evolve until #142.
- [Approved] D8: all ten regional-form evolutions have no route for now (spec section 1 list grows to ten).
- [Approved] Build plan 1a: Applin into Dipplin (a growth rate change) keeps its candy XP; the OOR level may read lower.
- [Approved] Build plan 2b: where either of two items leads to the same species (Pots, Teacups, Scrolls), each item is its own choice in the branch popup.
- [Approved] D9: abilities on evolve match mainline: the copy keeps its saved ability slot through any stage; a stage with nothing in that slot reads its slot 1 ability (not marked hidden), and a later stage that has the slot reads it again (hidden Caterpie: Shed Skin as Metapod, Tinted Lens as Butterfree). Copies already evolved on this branch are not repaired (nobody plays it). Built 2026-11-29 (G.Copies shownAbilitySlot; evolve-harness D9).
Options and cases: docs/AI Outputs/Issue-139/139 - 8b Evolve Slice Opening.md. Canonical: docs/AI Outputs/Issue-128/Acquisition v2 - Spec.txt section 6
