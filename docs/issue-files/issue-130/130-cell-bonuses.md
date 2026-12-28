# 130: Cell bonuses, first pass (talk 10)

> **History (2026-12-28).** The rules of the map-card system are in `docs/specs/world/map-cards.md`. If this file disagrees with the spec, the spec wins.

Design talk between Jess and the AI agent on 2026-12-27 (Claude Code). This file holds the list of cell bonuses for the room card method. If it disagrees with "Cell bonuses" in `130-board-and-gym-call.md`, this file wins. It is not a spec, and no code uses it.

- **Jess**: the entry comes from Jess.
- **Idea**: the agent proposed the entry. Jess accepted the lists as a first pass.

Each number in this file is a placeholder.

## The two kinds of bonus cell (Jess)

A bonus cell MUST be one of two kinds. It MUST NOT be the two kinds at the same time.

| Kind | What the cell shows | Who gets it |
|---|---|---|
| `onPlace` | Two halves: `byPlayer` and `byLeader` | The side that puts a card on the cell gets its half |
| `onClear` | One curseboon: a boon and a curse together | The player gets the boon and the curse after the clear |

- `onClear` has one pool for the two sides. Only the player clears rooms, so the owner of the card makes no difference.
- This rule replaces the talk 9 rule that each half rolls its own time.
- The other talk 9 rules stay. For example, a bonus fires one time only, and the player sees it from the start of the map.

Effects of the rules (Idea):

- An `onPlace` cell is a race. The side that claims the cell gets its half, and the other side loses its half.
- An `onClear` cell is a gamble for the player.
- A bonus is lost if it cannot work in the room. Thus a side can put a room that has no fight on an `onClear` cell to remove the curseboon.

## `onPlace`

A row does not make a pair.

| `byPlayer` | Source | `byLeader` | Source |
|---|---|---|---|
| Extra small chests | Jess | {type} bonus for the wild Pokemon | Jess |
| 1 more large chest | Jess | 1 more respawn | Jess |
| {type} bonus for the Pokemon of the player | Jess | An environmental hazard | Jess |
| Small heal on the first entry (very rare) | Jess | An elite joins the room | Idea |
| Silver costs are 10% lower | Jess | The adjacency effects of the card are 50% stronger | Idea |
| The card costs half of its energy | Idea | The leader draws 1 extra card in the next card stage | Idea |

## `onClear`

A row does not make a pair.

| Boon | Source | Curse | Source |
|---|---|---|---|
| 20% more PokeCoins | Jess | Silver costs are 10% higher | Idea |
| Small heal | Jess | The leader gets 1 more energy in the next card stage | Jess |
| Large heal | Idea | The leader gets 2 more energy in the next card stage | Jess |
| Large chest | Idea | The next card of the player costs double energy | Idea |
| The player draws 1 extra card in the next card stage | Idea | The leader draws 1 extra card in the next card stage | Idea |
| A copy of the card goes in the hand of the player | Idea | A room next to this room respawns one time | Idea |
| A random card from the discard pile of the leader goes to its Buried pile | Idea | The leader plays a free extra card in the next card stage | Idea |

## Open

- [Open] More entries. Jess wants many more in each list.
- [Open] Do the boon and the curse roll separately, or in tiers of equal strength? Separate rolls give 49 pairs from these lists, but some pairs are not balanced. An example is a small heal with a free extra card for the leader.
