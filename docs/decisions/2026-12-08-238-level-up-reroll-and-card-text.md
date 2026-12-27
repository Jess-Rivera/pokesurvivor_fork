---
title: "#238 Level-up reroll weights and card text: shown cards 6x less likely, the moves as a teal note, no Team-wide (Jess)"
date: 2026-12-08
issues: [238]
area: ui
canonical: "js/systems/levelup.js (offer, REROLL_SHOWN_WEIGHT_DIVISOR) and docs/specs/progression/balance.md Upgrades, Level-up reroll."
---
# 2026-12-08: #238 Level-up reroll weights and card text (Jess)

- On a reroll, each card that was on the screen MUST weigh 6 times less than a new card. The weight of a family shrinks by the same share of the weight of its cards.
- A reroll MUST NOT remove a shown card from the pool. Thus a small pool still fills the hand of 3 cards.
- The description of a card MUST NOT end in "Works on:". The card shows the moves that it changes as a note in `color.teal.base`, under the description.
- The card text MUST NOT say "Team-wide". The line of the window already says "Every card works for the whole team."

Canonical: js/systems/levelup.js (offer, REROLL_SHOWN_WEIGHT_DIVISOR) and docs/specs/progression/balance.md Upgrades, Level-up reroll.
