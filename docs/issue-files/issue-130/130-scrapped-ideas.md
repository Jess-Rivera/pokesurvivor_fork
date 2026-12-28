# 130: Scrapped ideas

> **History (2026-12-28).** The rules of the map-card system are in `docs/specs/world/map-cards.md`. If this file disagrees with the spec, the spec wins.

A record of the map ideas that Jess dropped. Each section gives the date, the reason, and the facts at that date. This file is history. It changes no rule. The current docs MUST NOT cite it as a source for a rule.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

## Graph grammar (scrapped 2026-12-19)

### Why (Jess)

- On 2026-12-19, Jess dropped the node graph grammar. The method took too much time, and it is more complex than the maps need.
- The Kiberon editor and the Kiberon graph-grammar repo leave the project. Jess MAY keep a copy of the repo on his machine as a reference. The current docs, the code and `tools/` MUST NOT cite the repo.
- Decision 2026-12-19-130-drop-graph-grammar records the drop. It supersedes two lines of decision 2026-12-11-130-room-graph-grammar: the grammar line and the Kiberon line.
- The other rulings of 2026-12-11 stay. N counts Start and Gym. A crossing is only a mark on the minimap. Each map has the switch "Must have 0 crossings".
- The G rules (G1 to G14 in `130-game-direction-and-maps.md`) stay, because they describe the map and not the method.

### Method B (talk 3)

The talk 3 method table had this row:

| Method | How | Trade-off |
|---|---|---|
| B: Graph grammar | Rewrite rules, for example "link to link plus bypass". Each rule is a table entry. | The most flexible method. It also has the most to design. |

### Talk 4: the Kiberon walkthrough (2026-12-11 to 2026-12-12, facts)

Jess built a base map in the Kiberon editor, one rule at a time. On 2026-12-19 the agent deleted the talk 4 file `130 - Talk 4 Kiberon Walkthrough.md` (Jess asked). Git history keeps the file.

| Item | Result |
|---|---|
| Rules | The axiom has a `Start` node, a `Tip` node and a link between them. R0 Extend has Max apps 6 and priority 3. R1 Seal has Max apps 1 and priority 2. Bypass has Max apps 5 and priority 1. The strategy is `priority`. |
| Seed 1 | 18 nodes and 22 links: `Start`, 6 `Path`, 10 `Room` and `Gym`. The map has 2.44 links for each node. G13 asks for 2.6 to 2.7. |
| Problem 1 | An axiom rule that has an empty LHS does nothing. Jess drew the axiom in the Graph workbench. |
| Problem 2 | R0 Extend and R1 Seal both match a `Tip`. Thus the strategy changed to `priority`. |
| Problem 3 | An LHS node that no RHS node maps from is a deleted node. The first Bypass deleted its two `Path` nodes and broke the map. The mapped RHS fixed it. |
| Problem 4 | Seed 1 put 2 bypasses on one link and 0 on another link. Thus G6 failed. The proposed fix was a NAC. Jess did not test the NAC. |
| Open at the drop | What does Max apps 0 mean? Does Prob change a run under `priority`? Jess also planned a ruling on G3: if Seal shares a priority with Extend, N changes for each seed. |

### Graph grammars (talk 3, 2026-12-11)

Jess watched a video on Paul Merrell and a video on the Kiberon graph-grammar engine. Two lines of work use the name "graph grammar":

| Work | Input | Output | Global rules (N, locks, shortest route) |
|---|---|---|---|
| Hand rules (Dormans, the game Unexplored) | Rewrite rules: a pattern to find, and a result to put in its place | Each graph that the rules permit | True when each rule keeps them true |
| Merrell 2023, example-based (from his 2007 model synthesis paper, the source of WFC) | One example graph | New graphs, and each small area of a new graph matches a small area of the example | Not sure. Local match says nothing about the full map. |

Source: Merrell, "Technical Companion to Example-Based Procedural Modeling Using Graph Grammars" (https://arxiv.org/abs/2309.00275).

Idea: the hand layouts of Jess can be the examples for the method of Merrell. The agent did not read the paper closely, thus the fit to room graphs is not known.

The G rules as rewrite rules (Idea):

| Rule | Rewrite | What it keeps |
|---|---|---|
| G6 bypass | Link a to b gets a second route a, x, y, b | No route gets shorter. N and planarity stay. |
| G10 wrong turn | Room a gets a chain a, x, y | The same |
| G11 loop back | The end of a wrong turn links to a room near its start | Planar only when the target is on the same face. The project must define "near". |
| G8 shortcut | Two path rooms get a direct link with a lock | Only this rule can make a route shorter than N |

A rule matches a local pattern. Thus a rule cannot check "N is the shortest route". That rule stays true when no rule except the shortcut rule can make a route shorter.

### The Kiberon graph-grammar engine (talk 3, facts)

Source: https://github.com/Kiberon-Labs/graph-grammar (npm package `graph-grammar` 1.1.0).

| Item | Fact |
|---|---|
| Engine | A graph rewriting engine in TypeScript. A rule has a pattern to find and a result. VF2++ finds the matches. It has NACs (patterns that stop a rule), property expressions, and strategies (`random`, `priority`, `sequential`, `maximal`). |
| Other parts | A visual React editor (live at https://gg.kiberonlabs.com), a Rust port, and a package for quest generation |
| Dependency | `zod` only |
| Format | ES modules only. The build keeps `zod` external. The game loads classic `<script>` files, and the lab opens from `file://`. Thus the engine needs a bundle into one classic script. |
| Seed | A `seed` in the grammar config controls each random choice. The same grammar and seed give the same result. |
| Maturity | Published by GitHub Actions with provenance, with a test suite. 5 stars, 0 forks, last push July 2026. |
| Dungeon example | Phases by priority: the spine (7 rooms or fewer), side rooms (chance 0.6, 8 or fewer), a boss room, treasure in dead ends, 3 locks and keys or fewer, monsters. A side room is always a leaf, thus the dungeon has no loops. |
| Limit | A rule cannot call our code. Thus a check such as "N is the shortest route" runs after the engine, or between calls to `engine.step()`. |
| Limit | In `engine.ts`, a NAC stops a rule when its pattern is anywhere in the graph. The agent read only `engine.ts`, thus the matcher can also have a local form. |

License:

- `package.json` and the two READMEs say MIT. The root README says "MIT © Kiberon Labs".
- The repo root and the JS package have no LICENSE file. Thus GitHub shows no license.
- `packages/graph-grammar-native/LICENSE` (the Rust port) has the standard MIT text with the line "Copyright (c) 2026 Kiberon Labs".
- MIT requires the notice in each copy. A vendored bundle MUST have these notices, in the pattern of `tools/vendor/cytoscape.LICENSE`:

| File | Source |
|---|---|
| `tools/vendor/graph-grammar.LICENSE` | A copy of `packages/graph-grammar-native/LICENSE` |
| `tools/vendor/zod.LICENSE` | The `zod` package, only when the bundle holds `zod` |

- Our own engine from the same ideas needs no notice, if it copies no code.

Options for the engine (Idea):

| Option | What it needs | Trade-off |
|---|---|---|
| A: Vendor a bundle | npm and a bundler in `tools/`, one classic script in `tools/vendor/`, and the two notices | The visual editor helps to design rules. It adds a build step and a young dependency. |
| B: Write our own engine | Our rules match 1 to 3 rooms. A few hundred lines in the style of `tools/map-graph.js`. | No dependency, and it can move into the game. No visual editor. |
| C: Design in the Kiberon editor, build our own engine | Rules go from the editor into option B | The editor helps, and nothing new goes into the repo. The project writes each rule two times. |
| D: Ask Kiberon for a LICENSE file in the JS package | An issue on their repo | It settles the notice for option A. It does not change the format. |
