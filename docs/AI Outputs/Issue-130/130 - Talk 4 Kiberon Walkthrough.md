# 130: Talk 4, the Kiberon walkthrough (2026-12-11)

Design talk between Jess and the PokeSurvivor agent in Amazon Quick. The label **Jess** marks a statement or a ruling of Jess. The label **Idea** marks a suggestion of the agent. Talks 1 to 3 are in `130 - Game Direction and Maps.md`.

## Method (Jess)

- Jess stopped the grill of the grammar rule set. The topic is new to Jess, thus the grill asked questions that Jess cannot answer yet.
- Jess learns the Kiberon editor (https://gg.kiberonlabs.com). He builds a base map in the editor, one rule at a time.
- The grill of the rule set comes after the walkthrough.
- Decision 2026-12-11-130-room-graph-grammar stays true. The engine is our own engine, and no Kiberon code goes into the repo. The editor is only for rule sketches.

## Rule sets for each gym (Jess)

- Jess asked if each gym map can have its own grammar rules. The answer is yes, because a grammar is a list of rules, and each rule has a weight.
- Jess leans to a shared base rule set, plus 1 or more signature rules for each gym map. This lean is not a ruling.
- The clues near the gym (talk 1, "Clues") stay a separate topic. A signature rule is not a clue.
- Jess tests the signature idea in the Kiberon editor.

## Kiberon terms (facts)

Source: the Kiberon docs (https://gg.kiberonlabs.com, "Core concepts" and "Application strategies").

| Term | Meaning for the room graph |
|---|---|
| Host graph | The graph that the rules change. The start graph is the axiom. Jess draws the axiom in the Graph workbench, not as a rule. |
| Node label | The room type. A rule matches on the label. |
| LHS | The pattern to find |
| RHS | The result. An RHS node with `mapFrom` keeps its LHS node. An RHS node without `mapFrom` is a new node. |
| Deleted node | An LHS node that no RHS node maps from. The engine deletes the node and its links. |
| NAC | A pattern that stops a rule when the pattern is present |
| Strategy | How the engine selects the next rule: `random` (the default), `priority`, `sequential` or `maximal` |

| Rule field | Meaning | Strategy that uses it |
|---|---|---|
| Weight | The chance to select the rule, relative to the other rules that match at that step | `random` |
| Prob | The chance that a selected match fires | `random` |
| Priority | The engine tries the rules from the highest priority down. The first rule that matches fires. Thus each phase ends before the next phase starts. | `priority` |
| Max apps | The maximum number of times that the rule fires in one run | All |

The docs do not say what Max apps 0 means.

## The base map so far (Jess)

Jess built these items in the editor. The labels are `Start`, `Tip`, `Path`, `Room` and `Gym`. Each link is undirected. The strategy is `priority`.

| Item | LHS | RHS | Max apps | Priority |
|---|---|---|---|---|
| Axiom (Graph workbench) | None | `Start` linked to `Tip` | None | None |
| R0 Extend | 1 `Tip` | The `Tip` (mapped) gets the label `Path`. A new `Tip` links to it. | 6 | 3 |
| R1 Seal | 1 `Tip` | The `Tip` (mapped) gets the label `Gym` | 1 | 2 |
| Bypass | `Path` a linked to `Path` b | a and b (mapped) and their link stay. New `Room` x and `Room` y. Links a to x, x to y, y to b. | 5 | 1 |

Facts from the labels:

- Bypass matches only `Path` to `Path`. Thus the Start link and the Gym link never get a bypass. G6 asks for this result.
- Max apps of R0 Extend sets N. N is Max apps plus 2 (Start and Gym). Thus N is the same for each seed, and G3 stays true.
- After the Seal fix (see below), the spine gave `Start`, 6 `Path` nodes and `Gym`. That is N 8.

## Problems found (facts)

| Problem | Cause | Fix |
|---|---|---|
| Play did nothing. | The axiom was a rule that had an empty LHS. An empty pattern has nothing to match. | Draw the start graph in the Graph workbench. |
| The `Tip` became `Gym` at once, and the map had no `Path` nodes. | R0 Extend and R1 Seal both match a `Tip`. The engine selected Seal first. | Set the strategy to `priority`, with Extend at 3 and Seal at 2. |
| Bypass broke the map into separate parts. Start and Gym had no links. | The Bypass RHS did not map the two `Path` nodes. The engine deleted each matched `Path` node and its links, and then added new nodes. | Map the two `Path` nodes in the Bypass RHS. The fix works (test of 2026-12-12). |
| Seed 1 put two bypasses on the link from `Path` 2 to `Path` 3. The link from `Path` 5 to `Path` 6 got no bypass. Thus G6 fails. | No rule stops a second Bypass match on a link that has a bypass. | [Proposed] Add a NAC to Bypass. The NAC pattern is a, `Room`, `Room`, b. Jess did not test the NAC yet. |

## Test of 2026-12-12 (facts)

- Seed 1 gave 18 nodes, 22 links and 12 steps. The nodes are `Start`, 6 `Path`, 10 `Room` and `Gym`.
- The counts agree with the rules: 6 Extend, 1 Seal and 5 Bypass. Each bypass adds 2 rooms and 3 links.
- The seed changes the map. Seeds 2 and 3 gave other maps. Thus the engine uses the seed when one rule has more than one match.
- The map has 2.44 links for each node (44 link ends, 18 nodes). G13 asks for 2.6 to 2.7. A dead end has 1 link, thus wrong turns lower the value. Loop backs (G11) raise the value.
- The Bypass card shows the number 10. The number may be the count of live matches (5 links, 2 directions).
- The Bypass card shows p=0.6. The docs give Prob only for `random`. Thus Prob may do nothing under `priority`.

## Stopped at

1. Add the NAC to Bypass. Run seeds 1 to 8. Make sure that each link from `Path` to `Path` has one bypass.
2. Next rule: the wrong turn (G10). Then the loop back (G11), the shortcut (G8) and the lock (G5).

## Open

- [Open] What is a signature rule for a gym map?
- [Open] What does Max apps 0 mean in Kiberon?
- [Open] Does Prob change a run under the `priority` strategy?
- [Open] G3 (2026-12-12): Jess plans a new ruling on N. In the editor, Seal can share a priority with Extend, and the weights then set the spine length. Thus N can change for each seed. That result breaks G3 ("each gym has a constant N"), and G4 then needs new text too. Jess did not rule yet.
- The other Open items of #130 stay in the Open list of `130 - Game Direction and Maps.md`.
