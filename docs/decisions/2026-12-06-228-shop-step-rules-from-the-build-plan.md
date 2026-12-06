---
title: "#228 the build plan rulings: Esc, TR changes, rerolls, refused cards, empty cards, the buff popup line and the buy feedback (Jess)"
date: 2026-12-06
issues: [228]
area: ui
canonical: "docs/AI Outputs/Issue-228/228 - Run Shops Build Plan.md (the Rulings table) until the build, then js/ui/shop-ui.js"
---
# 2026-12-06: #228 shop step rules from the build plan (Jess)

- [Approved] In step 2 of each shop, Esc MUST return to step 1. In step 1, Esc closes the shop.
- [Approved] In TR Shop step 2, a pick on a dimmed TR MUST change the picked TR.
- [Approved] In TR Shop step 2, a reroll MUST return the shop to step 1.
- [Approved] In the Move Trainer, a fainted Pokemon row MUST dim. A pick on it MUST show the red toast "{Pokemon} has fainted and is unable to learn.".
- [Approved] Each Move Trainer card MUST show its own price from `G.Shops.check`.
- [Approved] A Move Trainer card that has a refusal MUST dim.
- [Approved] An empty card place MUST show an empty dimmed card.
- [Approved] For a third buff, the forget popup line MUST be "{Pokemon} knows two buffs. Pick one to replace with {Move}".
- [Approved] After a buy, the shop MUST play the `confirm` sound and show a toast.
- [Approved] When the TR Shop opens, the rows MUST show no status icon. An icon shows after the cursor or the mouse moves onto a TR.
- Why: the plan check found these gaps between the decisions and the code (decision 2026-12-06-228-shop-steps-and-learn-status).

Canonical: docs/AI Outputs/Issue-228/228 - Run Shops Build Plan.md (the Rulings table) until the build, then js/ui/shop-ui.js.
