# #236 slice opening: the End Run screen, the EV screen and the Morale panel

Issue: #236 (includes #181). Branch: `feature/236-run-review-design` (off `feature/126-ui-work-2`).
Rulings: decision 2026-12-06-236-run-review-stays-end-run-screen-review, and Jess's answers of 2026-12-06 (section 2).

## 1. Goal [Approved]

The End Run screen uses the UI library look. Run Review shows the friendship change and the fatigue change of each Pokemon from the run.

## 2. Jess's answers (2026-12-06)

| Question | Answer |
|---|---|
| Goal | Section 1. |
| Board mockup first | Yes. |
| End Run content | The title and the two buttons. No new content. |
| End Run changes | The two buttons change to the library button. Jess decides the rest from the mockup. |
| Morale panel format | Numbers, before and after. |
| Morale panel title | "Morale" (Jess 2026-12-07). "Bond" names a bonded move group (GLOSSARY). |
| EV screen | In this slice. |

## 3. Today [Legacy behavior]

| Piece | Today | Source |
|---|---|---|
| End Run buttons | The kit's `SlantedButton`. | `js/ui/end-run.js` |
| EV screen buttons | The kit's `SlantedButton`. | `js/ui/ev-screen.js` |
| Pause menu buttons (#233) | The library `GlitchButton` in a `panel-clean` panel. | `js/ui/pause-menu.js:ButtonPanel` |
| Run Review middle column | The held item square, the button panel, and `pause.pokemonRunStats`. The three pockets do not show. | `js/ui/pause-menu.js:Columns` |
| Friendship and fatigue data | `G.Friendship.settleRun` returns `friendshipBefore`, `friendshipAfter`, `fatigueBefore` and `fatigueAfter` for each team copy. Only the run trace (`run:payout`) reads the values. | `js/game.js:endRun` |
| Run end reasons | A fall, a crash and a quit. A win does not exist yet. | `js/game.js:endRun` |

## 4. Work order

```mermaid
flowchart LR
  A[Board pages<br/>pause.pokemonMorale, mockups/end-run,<br/>mockups/ev-screen] --> B{Jess approves<br/>the mockups}
  B --> C[End-goal tests<br/>written, red]
  C --> D[Build plan<br/>Jess approves]
  D --> E[Build, harness,<br/>smokes]
  E --> F[Feel test]
```

1. Board: a composite page `pause.pokemonMorale` for the Morale panel (decision 2026-12-06-233-full-screen-mockups-approved-before-code).
2. Board: the full screen mockups `mockups/end-run` and `mockups/ev-screen`. The Run Review place of the Morale panel shows on the `mockups/pause` page in its read-only state, or on a new `mockups/run-review` page.
3. Jess approves the mockups. The game code MUST NOT change before this approval.

Jess approved the mockups on 2026-12-07. Decision 2026-12-07-236-end-screen-mockup-picks gives the picks.
4. The agent writes the end-goal tests (section 6). They are red.
5. The agent writes the build plan. Jess approves it.

## 5. Done-condition (proposed, for Jess to agree)

| ID | Condition |
|---|---|
| D1 | The End Run screen shows "EXPEDITION OVER" and the same two buttons as today. The buttons are the library button. The layout matches the approved `mockups/end-run`. |
| D2 | The EV screen matches the approved `mockups/ev-screen`. Its buttons are the library button. Its rules (PAUSE-MENU section 7) do not change. |
| D3 | Run Review shows the Morale panel below `pause.pokemonRunStats`, as in the approved mockup. |
| D4 | The Morale panel shows the friendship before and after, and the fatigue before and after, for the shown Pokemon. Q, E and a roster click change the panel to the new shown Pokemon. |
| D5 | Check F14: each Morale number is equal to the value in the save after the run end. This applies to a fall, a crash and a quit (Q5). A win MUST get the same check when a win exists. |
| D6 | Run Review keeps the #233 design in all other parts. The pause menu during a run does not show the Morale panel. |
| D7 | The keys do not change: Move_Left, Move_Right, Enter, and Esc (no effect) on the End Run screen and the EV screen. |
| D8 | Jess feel-tests a fall and a quit. |

## 6. End-goal tests (proposed)

Each test changes an existing smoke where one fits (no new harness).

| Test | Change | Done-condition |
|---|---|---|
| `tools/smokes/end-run/quit-screen.js` | Add: each button is the library button. | D1, D7 |
| `tools/smokes/ev-screen/layout.js` | Add: each button is the library button. The mockup adds the other layout facts. | D2 |
| `tools/smokes/run-review/opens-read-only.js` | Add: the Morale panel shows below Run Stats. Its four numbers are equal to the save after the quit. After E, the numbers are the values of the next Pokemon. | D3, D4, D5, D6 |
| A fall case for F14 | Add the Morale check to a smoke that reaches a fall and opens Run Review. If no smoke opens Run Review after a fall, add one in `tools/smokes/run-review/`. | D5 |
| `tools/smokes/pause/pause-menu-look.js` | Add: the pause menu during a run shows no Morale panel. | D6 |

## 7. Answers to the opening questions (Jess, 2026-12-06)

| ID | Question | Answer |
|---|---|---|
| Q1 | Do you agree the done-condition D1 to D8? | [Approved] Yes. |
| Q2 | How does the Morale panel show fatigue? | [Approved] A whole percent, as `menu-team-detail.js:wholePercent` gives it. Friendship shows as its number (0 to 255). |
| Q3 | What does the Morale panel show for a member that has no saved copy? | Jess: this cannot occur. The code agrees: `js/game.js:buildFighter` builds each member from the copy of its team slot. Catches and Lost recruits go to the box only when the run settles. Only a run that the dev tools start can have no copy. Engineering call: the panel then shows a dash for each number. |
| Q4 | Does the EV screen change only its buttons? | [Approved] No. `mockups/ev-screen` MUST try new looks for the portraits, the rows and the "- N +" cells. Jess picks from the mockup. |
| Q5 | Does F14 also check a crash? | [Approved] Yes. D5 covers a fall, a crash and a quit. |

D5 after Q5: each Morale number is equal to the value in the save after the run end. This applies to a fall, a crash and a quit. A win MUST get the same check when a win exists.
